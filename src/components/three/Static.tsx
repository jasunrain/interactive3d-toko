'use client';
/**
 * Static batching. The shop is built from hundreds of small boxes, and every mesh
 * is its own draw call (twice, with the shadow pass). Once everything inside a
 * <Static> group has loaded, meshes that share a material and shadow settings are
 * merged into one geometry, so the GPU draws a few dozen objects instead of
 * several hundred. The original meshes stay in the React tree, hidden, and come
 * back if the group unmounts.
 *
 * Only put things here that never move on their own. Anything animated (or a
 * parent whose visibility is toggled) gets `userData={{ noMerge: true }}`.
 */
import * as THREE from 'three';
import { useEffect, useRef, type ReactNode } from 'react';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useThree } from '@react-three/fiber';
import { useExperience } from '@/lib/store';

const skip = (o: THREE.Object3D, root: THREE.Object3D) => {
  for (let p: THREE.Object3D | null = o; p && p !== root; p = p.parent) {
    if (p.userData.noMerge || !p.visible) return true;
  }
  return false;
};

const signature = (g: THREE.BufferGeometry) =>
  `${g.index ? 'i' : 'n'}|${Object.keys(g.attributes).sort().map((k) => `${k}${g.attributes[k].itemSize}`).join(',')}`;

function mergeStatic(root: THREE.Group) {
  root.updateWorldMatrix(true, true);
  const toLocal = root.matrixWorld.clone().invert();
  const buckets = new Map<string, { material: THREE.Material; cast: boolean; receive: boolean; meshes: THREE.Mesh[] }>();

  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || (mesh as THREE.InstancedMesh).isInstancedMesh || (mesh as THREE.SkinnedMesh).isSkinnedMesh) return;
    if (Array.isArray(mesh.material) || mesh.morphTargetInfluences || skip(mesh, root)) return;
    const material = mesh.material as THREE.Material;
    const key = `${material.uuid}|${mesh.castShadow}|${mesh.receiveShadow}|${mesh.renderOrder}|${signature(mesh.geometry)}`;
    let bucket = buckets.get(key);
    if (!bucket) buckets.set(key, (bucket = { material, cast: mesh.castShadow, receive: mesh.receiveShadow, meshes: [] }));
    bucket.meshes.push(mesh);
  });

  const merged: THREE.Mesh[] = [];
  const hidden: THREE.Mesh[] = [];
  const m = new THREE.Matrix4();
  for (const { material, cast, receive, meshes } of buckets.values()) {
    if (meshes.length < 2) continue;
    const parts = meshes.map((mesh) => mesh.geometry.clone().applyMatrix4(m.multiplyMatrices(toLocal, mesh.matrixWorld)));
    const geometry = mergeGeometries(parts, false);
    parts.forEach((p) => p.dispose());
    if (!geometry) continue;
    geometry.computeBoundingSphere();
    const batch = new THREE.Mesh(geometry, material);
    batch.castShadow = cast;
    batch.receiveShadow = receive;
    batch.matrixAutoUpdate = false;
    batch.name = 'static-batch';
    root.add(batch);
    merged.push(batch);
    for (const mesh of meshes) {
      // Hidden meshes still get their matrices recomputed every frame unless frozen.
      mesh.visible = false;
      mesh.matrixAutoUpdate = false;
      mesh.matrixWorldAutoUpdate = false;
      hidden.push(mesh);
    }
  }

  return () => {
    for (const batch of merged) {
      root.remove(batch);
      batch.geometry.dispose();
    }
    for (const mesh of hidden) {
      mesh.visible = true;
      mesh.matrixAutoUpdate = true;
      mesh.matrixWorldAutoUpdate = true;
    }
  };
}

/** Merges the static meshes inside it once every model has loaded (during the loader's warm-up step). */
export function Static({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const ready = useExperience((s) => s.modelsReady);
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    if (!ready) return;
    let undo: (() => void) | undefined;
    // Wait one frame so models that just finished loading are mounted before merging.
    const raf = requestAnimationFrame(() => {
      if (!ref.current) return;
      undo = mergeStatic(ref.current);
      gl.shadowMap.needsUpdate = true;
      invalidate();
    });
    return () => {
      cancelAnimationFrame(raf);
      undo?.();
    };
  }, [ready, gl, invalidate]);

  return <group ref={ref}>{children}</group>;
}
