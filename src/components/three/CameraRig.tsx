'use client';
/**
 * One camera, three inputs:
 *   1. entry    – `motion.stage` (0 street → 1 open shop), tweened once by enterShop after loading
 *   2. selection – a GSAP tween that parks the camera on the selected area (`motion.focus`)
 *   3. pointer  – a few centimetres of parallax so the scene has depth while idle
 * The three are blended every frame, so they never fight over the camera.
 */
import * as THREE from 'three';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { gsap } from '@/lib/gsap';
import { motion, useExperience } from '@/lib/store';
import { zoneById } from '@/config/zones';

type Key = { at: number; pos: [number, number, number]; tgt: [number, number, number]; fit?: number };

/** Scroll path: street → through the door → up and out to the overview. */
const PATH: Key[] = [
  { at: 0.0, pos: [-2.4, 2.0, 22], tgt: [0, 2.55, 6], fit: 8.9 },
  { at: 0.3, pos: [-0.4, 1.75, 11.5], tgt: [0, 1.9, 2] },
  { at: 0.5, pos: [0, 1.7, 5.4], tgt: [0, 1.3, -1.5] },
  { at: 0.62, pos: [0, 2.7, 4.4], tgt: [0, 1.0, -1.6] },
  { at: 0.74, pos: [0, 9.5, 8.6], tgt: [0, 0.4, -0.8] },
  { at: 0.86, pos: [0, 16.5, 13.2], tgt: [0, 0, -0.5], fit: 13.4 },
];
const FINALE = { pos: new THREE.Vector3(-10.5, 3.6, 20), tgt: new THREE.Vector3(-2.4, 2.1, 4) };

const v = (a: [number, number, number]) => new THREE.Vector3(...a);

export function CameraRig({ compact, reducedMotion }: { compact: boolean; reducedMotion: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const activeZone = useExperience((s) => s.activeZone);
  // During the guided tour there is no side panel; the caption sits at the bottom instead.
  const touring = useExperience((s) => s.tourStep !== null);

  const curves = useMemo(
    () => ({
      pos: new THREE.CatmullRomCurve3(PATH.map((k) => v(k.pos)), false, 'centripetal'),
      tgt: new THREE.CatmullRomCurve3(PATH.map((k) => v(k.tgt)), false, 'centripetal'),
    }),
    [],
  );
  const focus = useRef({ pos: new THREE.Vector3(), tgt: new THREE.Vector3() });
  const tmp = useMemo(() => ({ pos: new THREE.Vector3(), tgt: new THREE.Vector3(), off: new THREE.Vector3(), look: new THREE.Vector3() }), []);
  const pointer = useRef(new THREE.Vector2());

  useEffect(() => {
    camera.fov = compact ? 46 : 36;
    camera.updateProjectionMatrix();
  }, [camera, compact]);

  // Selecting an area: fly to it. Deselecting: fly back to wherever scroll says we are.
  useEffect(() => {
    const duration = reducedMotion ? 0.01 : 1.5;
    if (activeZone) {
      const zone = zoneById[activeZone];
      const pos = v(zone.camera.position);
      const tgt = v(zone.camera.target);
      // Back off until the whole area fits in the part of the screen the panel leaves free.
      const aspect = size.width / size.height;
      const free = compact || touring ? 0.92 : Math.max(0.4, (size.width - 500) / size.width);
      const span = Math.min(9, Math.max(zone.rect.w, zone.rect.d * 0.8)) * 1.12;
      const need = span / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * aspect * free);
      const dist = pos.distanceTo(tgt);
      if (need > dist) pos.sub(tgt).multiplyScalar(need / dist).add(tgt);
      if (motion.focus < 0.05) {
        focus.current.pos.copy(pos);
        focus.current.tgt.copy(tgt);
      } else {
        gsap.to(focus.current.pos, { x: pos.x, y: pos.y, z: pos.z, duration, ease: 'power3.inOut', overwrite: true });
        gsap.to(focus.current.tgt, { x: tgt.x, y: tgt.y, z: tgt.z, duration, ease: 'power3.inOut', overwrite: true });
      }
      gsap.to(motion, { focus: 1, duration, ease: 'power3.inOut', overwrite: 'auto' });
    } else {
      gsap.to(motion, { focus: 0, duration: reducedMotion ? 0.01 : 1.2, ease: 'power3.inOut', overwrite: 'auto' });
    }
  }, [activeZone, touring, reducedMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((state, dt) => {
    const aspect = size.width / size.height;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

    // 1. scroll pose
    const p = Math.min(motion.stage, PATH[PATH.length - 1].at);
    let i = 0;
    while (i < PATH.length - 2 && p > PATH[i + 1].at) i++;
    const a = PATH[i], b = PATH[i + 1];
    const local = THREE.MathUtils.clamp((p - a.at) / (b.at - a.at), 0, 1);
    const u = (i + local) / (PATH.length - 1);
    curves.pos.getPoint(u, tmp.pos);
    curves.tgt.getPoint(u, tmp.tgt);

    // keep the framed width on screen whatever the aspect ratio
    const fitA = a.fit ? Math.min(a.fit, compact && i === 0 ? 5 : a.fit) : 0;
    const fitB = b.fit ? (compact ? Math.min(b.fit, 9.4) : b.fit) : 0;
    const fit = THREE.MathUtils.lerp(fitA, fitB, local);
    if (fit > 0) {
      const dist = tmp.off.copy(tmp.pos).sub(tmp.tgt).length();
      const need = fit / (tanHalf * aspect);
      const weight = (a.fit ? 1 - local : 0) + (b.fit ? local : 0);
      const scale = 1 + (Math.max(1, need / dist) - 1) * Math.min(1, weight);
      tmp.pos.sub(tmp.tgt).multiplyScalar(scale).add(tmp.tgt);
    }

    // 2. final scene: pull back to a three-quarter view of the closed shop
    if (motion.finale > 0.001) {
      const f = THREE.MathUtils.smootherstep(motion.finale, 0, 1);
      const drift = Math.sin(state.clock.elapsedTime * 0.12) * (reducedMotion ? 0 : 1.6);
      tmp.off.copy(FINALE.pos);
      tmp.off.x += drift;
      const need = 9.2 / (tanHalf * aspect);
      const dist = tmp.look.copy(tmp.off).sub(FINALE.tgt).length();
      if (need > dist) tmp.off.sub(FINALE.tgt).multiplyScalar(need / dist).add(FINALE.tgt);
      tmp.pos.lerp(tmp.off, f);
      tmp.tgt.lerp(FINALE.tgt, f);
    }

    // 3. selected area
    if (motion.focus > 0.001) {
      tmp.pos.lerp(focus.current.pos, motion.focus);
      tmp.tgt.lerp(focus.current.tgt, motion.focus);
    }

    // 4. idle parallax (desktop only)
    if (!compact && !reducedMotion) {
      pointer.current.lerp(state.pointer, 1 - Math.exp(-dt * 2.2));
      const amount = 0.35 + 0.5 * THREE.MathUtils.smoothstep(motion.stage, 0.7, 0.9);
      tmp.pos.x += pointer.current.x * amount;
      tmp.pos.y += pointer.current.y * amount * 0.4;
    }

    camera.position.copy(tmp.pos);
    camera.lookAt(tmp.tgt);

    // Shift the picture so the shop sits beside the area list, and a selected
    // area is not hidden behind the information panel.
    const explore = THREE.MathUtils.smoothstep(motion.stage, 0.72, 0.9) * (1 - motion.finale);
    const shiftX = compact ? 0 : THREE.MathUtils.lerp(-Math.min(150, size.width * 0.1) * explore, touring ? 0 : 250, motion.focus);
    // In the hero and the final scene the copy sits low on the screen, so lift the shop above it.
    const street = Math.max(1 - THREE.MathUtils.smoothstep(motion.stage, 0.02, 0.26), THREE.MathUtils.smootherstep(motion.finale, 0, 1));
    const shiftY = size.height * ((compact ? 0.17 : 0.14) * street + (compact || touring ? (compact ? 0.2 : 0.12) * motion.focus : 0));
    if (Math.abs(shiftX) > 0.5 || Math.abs(shiftY) > 0.5) camera.setViewOffset(size.width, size.height, shiftX, shiftY, size.width, size.height);
    else if (camera.view?.enabled) camera.clearViewOffset();
  });

  return null;
}
