'use client';
import * as THREE from 'three';
import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { motion } from '@/lib/store';
import { useKit } from './kit';

const ENV_INTENSITY = 0.55;

/**
 * The procedural environment map gives glass, steel and gold their reflections. Set
 * as scene.environment it is sampled by every material on every pixel, which was a
 * third of the frame cost. Here it is handed only to the materials that visibly
 * reflect (metals and glass); matte walls, floors and timber skip it, and the
 * ambient and hemisphere lights below make up for the soft fill they lose.
 */
function SelectiveEnvironment() {
  const scene = useThree((s) => s.scene);
  const { m } = useKit();
  useFrame(() => {
    const env = scene.environment;
    if (!env) return;
    for (const mat of Object.values(m)) {
      if (mat.metalness >= 0.5 || mat.transparent) {
        mat.envMap = env;
        mat.envMapIntensity = ENV_INTENSITY;
        mat.needsUpdate = true;
      }
    }
    scene.environment = null;
  });
  return null;
}

/**
 * Warm shop lighting. One shadow-casting key light (none on phones), a handful of
 * unshadowed point lights, and a tiny procedural environment for reflections on
 * glass and steel (no HDR download).
 */
export function Lighting({ compact }: { compact: boolean }) {
  const ambient = useRef<THREE.AmbientLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);

  useFrame(() => {
    // when an area is selected the rest of the shop falls back a little
    const dim = 1 - 0.5 * motion.focus;
    if (ambient.current) ambient.current.intensity = 0.6 * dim;
    if (hemi.current) hemi.current.intensity = 0.85 * dim;
    if (key.current) key.current.intensity = 1.5 * (1 - 0.35 * motion.focus);
  });

  return (
    <>
      <ambientLight ref={ambient} color="#ffe6cf" intensity={0.6} />
      <hemisphereLight ref={hemi} args={['#454d68', '#1c130f', 0.85]} />
      <directionalLight
        ref={key}
        position={[-7, 17, 10]}
        intensity={1.5}
        color="#ffe7cf"
        castShadow={!compact}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.04}
      >
        <orthographicCamera attach="shadow-camera" args={[-11.5, 11.5, 10, -10, 1, 45]} />
      </directionalLight>

      <pointLight position={[-3.6, 2.35, 1.5]} color="#ffbe80" intensity={22} distance={11} decay={1.7} />
      <pointLight position={[2.8, 2.35, 1.7]} color="#ffbe80" intensity={22} distance={11} decay={1.7} />
      <pointLight position={[-5.6, 2.3, -3.5]} color="#c9e8ff" intensity={16} distance={6.5} decay={1.6} />
      <pointLight position={[0, 5.4, 11.5]} color="#ffd2a0" intensity={135} distance={28} decay={1.7} />
      {!compact && (
        <>
          <pointLight position={[-0.9, 2.4, -3.3]} color="#fff0dc" intensity={14} distance={7} decay={1.7} />
          <pointLight position={[4.9, 2.3, -3.6]} color="#ffc890" intensity={12} distance={7} decay={1.7} />
        </>
      )}

      <SelectiveEnvironment />
      <Environment resolution={64} frames={1}>
        <color attach="background" args={['#0b0a0a']} />
        <Lightformer form="rect" intensity={3} color="#ffd9a8" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 7, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#ffcf9a" position={[0, 2, 9]} rotation-y={Math.PI} scale={[14, 3, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#9db7d8" position={[-9, 3, 0]} rotation-y={Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={0.6} color="#7a1f2b" position={[9, 3, 0]} rotation-y={-Math.PI / 2} scale={[8, 4, 1]} />
      </Environment>
    </>
  );
}
