'use client';
/**
 * Everything that makes the shop clickable: an invisible hit volume per area, a
 * gold floor frame that lights up on hover/selection, a price-ticket marker, and
 * one spotlight that follows the highlighted area.
 */
import * as THREE from 'three';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { zones, zoneById, type Zone } from '@/config/zones';
import { useExperience, motion } from '@/lib/store';
import { unitBox } from './kit';

function ZoneNode({ zone, compact }: { zone: Zone; compact: boolean }) {
  const interactive = useExperience((s) => s.phase === 'explore');
  const active = useExperience((s) => s.activeZone === zone.id);
  const anyActive = useExperience((s) => s.activeZone !== null);
  const hovered = useExperience((s) => s.hoverZone === zone.id);
  const selectZone = useExperience((s) => s.selectZone);
  const setHover = useExperience((s) => s.setHover);

  const frame = useRef<THREE.Group>(null);
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#e7c98b', transparent: true, opacity: 0, toneMapped: false, depthWrite: false }),
    [],
  );
  useEffect(() => () => mat.dispose(), [mat]);

  useFrame(({ clock }, dt) => {
    const pulse = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 2.4);
    const goal = active ? 0.75 + 0.25 * pulse : hovered ? 0.7 : interactive && !anyActive ? 0.16 : 0;
    mat.opacity = THREE.MathUtils.damp(mat.opacity, goal, 6, dt);
    if (frame.current) frame.current.visible = mat.opacity > 0.01;
  });

  const { x, z, w, d } = zone.rect;
  const t = 0.05;
  const handlers = interactive
    ? {
        onPointerOver: (e: { stopPropagation: () => void }) => {
          e.stopPropagation();
          setHover(zone.id);
          document.body.style.cursor = 'pointer';
        },
        onPointerOut: () => {
          setHover(null);
          document.body.style.cursor = '';
        },
        onClick: (e: { stopPropagation: () => void }) => {
          e.stopPropagation();
          selectZone(zone.id);
          document.body.style.cursor = '';
        },
      }
    : {};

  const showMarker = interactive && !anyActive;
  return (
    <group>
      <mesh geometry={unitBox} position={[x, zone.height / 2, z]} scale={[w, zone.height, d]} visible={false} {...handlers} />
      <group ref={frame} position={[x, 0.03, z]} visible={false}>
        <mesh geometry={unitBox} material={mat} position={[0, 0, d / 2]} scale={[w + t, 0.02, t]} />
        <mesh geometry={unitBox} material={mat} position={[0, 0, -d / 2]} scale={[w + t, 0.02, t]} />
        <mesh geometry={unitBox} material={mat} position={[w / 2, 0, 0]} scale={[t, 0.02, d + t]} />
        <mesh geometry={unitBox} material={mat} position={[-w / 2, 0, 0]} scale={[t, 0.02, d + t]} />
      </group>
      <Html position={zone.marker} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
        <button
          type="button"
          className={`ticket ${showMarker ? 'ticket-on' : ''} ${hovered ? 'ticket-hover' : ''} ${compact ? 'ticket-compact' : ''}`}
          tabIndex={-1}
          aria-hidden
          onClick={() => selectZone(zone.id)}
          onPointerEnter={() => interactive && setHover(zone.id)}
          onPointerLeave={() => setHover(null)}
        >
          <span className="ticket-pin" />
          <span className="ticket-label">{compact ? zone.short ?? zone.area : zone.area}</span>
        </button>
      </Html>
    </group>
  );
}

function HighlightSpot() {
  const light = useRef<THREE.SpotLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const goal = useMemo(() => ({ pos: new THREE.Vector3(0, 7, 3), tgt: new THREE.Vector3() }), []);
  useEffect(() => {
    if (light.current) light.current.target = target;
  }, [target]);
  useFrame((_, dt) => {
    const { activeZone, hoverZone } = useExperience.getState();
    const id = activeZone ?? hoverZone;
    const l = light.current;
    if (!l) return;
    if (id) {
      const zone = zoneById[id];
      goal.tgt.set(zone.rect.x, zone.exterior ? 2 : 0.7, zone.rect.z - (zone.exterior ? 1.4 : 0));
      goal.pos.set(zone.rect.x * 0.8, zone.exterior ? 6 : 6.6, zone.rect.z + (zone.exterior ? 6 : 2.6));
      l.angle = THREE.MathUtils.damp(l.angle, Math.min(1.0, 0.3 + Math.max(zone.rect.w, zone.rect.d) * 0.055), 5, dt);
    }
    const k = 1 - Math.exp(-dt * 5);
    l.position.lerp(goal.pos, k);
    target.position.lerp(goal.tgt, k);
    const want = activeZone ? 240 * Math.max(0.35, motion.focus) : hoverZone ? 110 : 0;
    l.intensity = THREE.MathUtils.damp(l.intensity, want, 5, dt);
  });
  return (
    <>
      <spotLight ref={light} color="#ffe4bd" intensity={0} distance={20} decay={1.5} penumbra={0.75} angle={0.5} position={[0, 7, 3]} />
      <primitive object={target} />
    </>
  );
}

export function ZoneLayer({ compact }: { compact: boolean }) {
  return (
    <>
      {zones.map((zone) => (
        <ZoneNode key={zone.id} zone={zone} compact={compact} />
      ))}
      <HighlightSpot />
    </>
  );
}
