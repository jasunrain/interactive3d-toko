'use client';
/**
 * The building itself: street, shopfront, walls, floors, partitions, beams and
 * pendant lamps. The shopfront and roof fade away as the camera rises, turning the
 * shop into an open model that can be explored from above.
 */
import * as THREE from 'three';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { B, C, Tiled, useKit, useDrawnTexture, FONT_DISPLAY, palette } from './kit';
import { GLBProp } from './GLBProp';
import { Static } from './Static';
import { motion, useExperience } from '@/lib/store';
import { zoneById } from '@/config/zones';
import { site } from '@/config/site';

const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);
const shadeGeo = new THREE.CylinderGeometry(0.05, 0.24, 0.2, 24, 1, true);
const bulbGeo = new THREE.SphereGeometry(0.055, 12, 10);
const bushGeo = new THREE.SphereGeometry(0.34, 12, 10);

function Street() {
  const { m, tx } = useKit();
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.14, 12]} material={m.asphalt} receiveShadow>
        <planeGeometry args={[140, 70]} />
      </mesh>
      <B s={[70, 0.14, 4.4]} p={[0, -0.07, 8.2]} m={m.charcoalSoft} cast={false} />
      <Tiled size={[70, 4.4]} p={[0, 0.002, 8.2]} map={tx.concrete} tile={1.4} color="#b9b2a8" roughness={0.9} />
      {/* neighbouring buildings, so the shop sits in a street and not in a void */}
      <B s={[10, 7.2, 12]} p={[-13.1, 3.6, 0]} m={m.brick} cast={false} />
      <B s={[10, 5.6, 12]} p={[13.1, 2.8, 0]} m={m.brick} cast={false} />
      {[[-15.2, 5.2], [-11.4, 5.2], [-11.4, 2.4], [11.6, 3.9], [15.4, 1.9]].map(([x, y], i) => (
        <B key={i} s={[1.3, 1.5, 0.05]} p={[x, y, 6.02]} m={m.windowLit} cast={false} receive={false} />
      ))}
      {[-10.4, 10.4].map((x) => (
        <group key={x} position={[x, 0, 9.7]}>
          <C s={[0.14, 4.6, 0.14]} p={[0, 2.3, 0]} m={m.charcoal} />
          <B s={[0.08, 0.08, 0.9]} p={[0, 4.56, -0.4]} m={m.charcoal} />
          <mesh geometry={bulbGeo} material={m.bulb} position={[0, 4.46, -0.8]} scale={2.2} />
        </group>
      ))}
      {[-7.2, 7.2].map((x) => (
        <group key={x} position={[x, 0, 6.75]}>
          <B s={[0.8, 0.5, 0.5]} p={[0, 0.25, 0]} m={m.charcoal} />
          <mesh geometry={bushGeo} material={m.plant} position={[-0.18, 0.66, 0]} castShadow />
          <mesh geometry={bushGeo} material={m.plant} position={[0.2, 0.6, 0.02]} scale={0.85} castShadow />
        </group>
      ))}
    </group>
  );
}

function Pendant({ p, length = 0.85 }: { p: [number, number, number]; length?: number }) {
  const { m } = useKit();
  return (
    <group position={p}>
      <C s={[0.015, length, 0.015]} p={[0, -length / 2, 0]} m={m.charcoal} cast={false} />
      <mesh geometry={shadeGeo} material={m.gold} position={[0, -length - 0.08, 0]} />
      <mesh geometry={bulbGeo} material={m.bulb} position={[0, -length - 0.14, 0]} />
    </group>
  );
}

const BEAM_ROWS: { z: number; lamps: number[]; length?: number }[] = [
  { z: 3.6, lamps: [-4.2, 0, 5.6], length: 0.6 },
  { z: 0.9, lamps: [-5, -2.6, -0.2, 3.3] },
  { z: -3.5, lamps: [-0.9, 3.2], length: 0.7 },
];

function Interior() {
  const { m, tx } = useKit();
  const rows = useRef<(THREE.Group | null)[]>([]);
  // When the camera parks on an area, a ceiling beam right in front of the lens would
  // cut the picture in half, so the nearest rows are hidden for that shot.
  useFrame(({ camera }) => {
    BEAM_ROWS.forEach((row, i) => {
      const g = rows.current[i];
      if (!g) return;
      const near = Math.hypot(camera.position.y - 3.24, camera.position.z - row.z) < 3.2;
      g.visible = !(motion.focus > 0.35 && near);
    });
  });
  return (
    <group>
      {/* floors */}
      <B s={[16, 0.2, 12]} p={[0, -0.1, 0]} m={m.charcoal} cast={false} />
      <Tiled size={[15.6, 7.2]} p={[0, 0.003, 2.3]} map={tx.checker} tile={1} roughness={0.38} />
      <Tiled size={[15.6, 4.5]} p={[0, 0.003, -3.55]} map={tx.concrete} tile={1.5} color="#cfc8be" roughness={0.8} />
      <B s={[4.28, 0.012, 4.5]} p={[-5.66, 0.008, -3.55]} m={m.coldPanel} cast={false} />
      <B s={[2.9, 0.012, 4.42]} p={[6.33, 0.008, -3.55]} m={m.charcoal} cast={false} />

      {/* outer walls: back and sides stay solid, the shopfront is separate */}
      <B s={[16, 3.4, 0.2]} p={[0, 1.7, -5.9]} m={m.burgundyDeep} />
      <B s={[0.2, 3.4, 12]} p={[-7.9, 1.7, 0]} m={m.burgundyDeep} />
      <B s={[0.2, 3.4, 12]} p={[7.9, 1.7, 0]} m={m.burgundyDeep} />
      {/* tiled dado around the shop floor and the prep area */}
      <Tiled size={[7.2, 1.5]} p={[-7.79, 0.75, 2.3]} r={[0, Math.PI / 2, 0]} map={tx.subway} tile={0.6} roughness={0.25} />
      <Tiled size={[7.2, 1.5]} p={[7.79, 0.75, 2.3]} r={[0, -Math.PI / 2, 0]} map={tx.subway} tile={0.6} roughness={0.25} />
      <Tiled size={[4.9, 2.1]} p={[-0.9, 1.05, -5.79]} r={[0, 0, 0]} map={tx.subway} tile={0.6} roughness={0.25} />
      <B s={[0.03, 0.05, 7.2]} p={[-7.78, 1.53, 2.3]} m={m.gold} cast={false} />
      <B s={[0.03, 0.05, 7.2]} p={[7.78, 1.53, 2.3]} m={m.gold} cast={false} />

      {/* cold room: insulated panels, glazed front, strip curtain in the doorway */}
      <B s={[0.12, 2.7, 4.5]} p={[-3.4, 1.35, -3.55]} m={m.coldPanel} />
      <B s={[4.3, 2.7, 0.05]} p={[-5.6, 1.35, -5.77]} m={m.coldPanel} cast={false} />
      <B s={[0.05, 2.7, 4.5]} p={[-7.77, 1.35, -3.55]} m={m.coldPanel} cast={false} />
      <B s={[2.6, 0.9, 0.12]} p={[-6.5, 0.45, -1.3]} m={m.coldPanel} />
      <B s={[2.6, 1.6, 0.04]} p={[-6.5, 1.7, -1.3]} m={m.glassFrost} cast={false} />
      <B s={[0.6, 0.9, 0.12]} p={[-3.7, 0.45, -1.3]} m={m.coldPanel} />
      <B s={[0.6, 1.6, 0.04]} p={[-3.7, 1.7, -1.3]} m={m.glassFrost} cast={false} />
      <B s={[0.1, 2.7, 0.16]} p={[-5.2, 1.35, -1.3]} m={m.steel} />
      <B s={[0.1, 2.7, 0.16]} p={[-4.0, 1.35, -1.3]} m={m.steel} />
      <B s={[4.5, 0.2, 0.16]} p={[-5.6, 2.6, -1.3]} m={m.steel} />
      {[-5.0, -4.8, -4.6, -4.4, -4.2].map((x) => (
        <B key={x} s={[0.17, 2.3, 0.012]} p={[x, 1.3, -1.3]} m={m.glassFrost} cast={false} />
      ))}
      <B s={[0.3, 0.16, 0.04]} p={[-3.7, 2.2, -1.22]} m={m.charcoal} cast={false} />
      <B s={[0.22, 0.08, 0.045]} p={[-3.7, 2.2, -1.22]} m={m.ledCool} cast={false} />

      {/* prep / office partition */}
      <B s={[0.12, 2.7, 4.5]} p={[1.6, 1.35, -3.55]} m={m.charcoalSoft} />
      <Tiled size={[4.5, 2.1]} p={[1.535, 1.05, -3.55]} r={[0, -Math.PI / 2, 0]} map={tx.subway} tile={0.6} roughness={0.25} />

      {/* office and analytics room: half-height walls with glass above */}
      <B s={[0.1, 0.9, 4.5]} p={[4.8, 0.45, -3.55]} m={m.charcoalSoft} />
      <B s={[0.04, 1.7, 4.5]} p={[4.8, 1.75, -3.55]} m={m.glass} cast={false} />
      <B s={[0.4, 0.9, 0.1]} p={[1.86, 0.45, -1.3]} m={m.charcoalSoft} />
      <B s={[3.4, 0.9, 0.1]} p={[4.7, 0.45, -1.3]} m={m.charcoalSoft} />
      <B s={[0.4, 0.9, 0.1]} p={[7.6, 0.45, -1.3]} m={m.charcoalSoft} />
      <B s={[3.4, 1.7, 0.04]} p={[4.7, 1.75, -1.3]} m={m.glass} cast={false} />
      <B s={[6.2, 0.1, 0.12]} p={[4.7, 2.62, -1.3]} m={m.gold} />
      {[2.06, 3.0, 6.4, 7.4].map((x) => (
        <B key={x} s={[0.06, 2.6, 0.1]} p={[x, 1.3, -1.3]} m={m.gold} />
      ))}

      {/* beams and pendant lamps, one row per beam so a row can step aside for the camera */}
      {BEAM_ROWS.map((row, i) => (
        <group key={row.z} ref={(g) => { rows.current[i] = g; }} userData={{ noMerge: true }}>
          <B s={[15.6, 0.07, 0.07]} p={[0, 3.24, row.z]} m={m.charcoal} cast={false} receive={false} />
          {row.lamps.map((x) => <Pendant key={x} p={[x, 3.2, row.z]} length={row.length} />)}
        </group>
      ))}
    </group>
  );
}

function SlidingDoor({ side }: { side: 1 | -1 }) {
  const { m } = useKit();
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    const open = smooth(0.14, 0.32, motion.stage) * (1 - motion.finale);
    ref.current.position.x = side * (0.45 + open * 0.86);
  });
  return (
    <group ref={ref} position={[side * 0.45, 0, 5.86]}>
      <B s={[0.88, 2.42, 0.03]} p={[0, 1.23, 0]} m={m.facadeGlass} cast={false} />
      <B s={[0.9, 0.06, 0.05]} p={[0, 2.45, 0]} m={m.facadeTrim} cast={false} />
      <B s={[0.9, 0.1, 0.05]} p={[0, 0.05, 0]} m={m.facadeTrim} cast={false} />
      <B s={[0.05, 2.45, 0.05]} p={[side * 0.43, 1.225, 0]} m={m.facadeTrim} cast={false} />
      <B s={[0.03, 0.5, 0.07]} p={[-side * 0.36, 1.2, 0]} m={m.facadeTrim} cast={false} />
    </group>
  );
}

function Shopfront() {
  const { m } = useKit();
  const group = useRef<THREE.Group>(null);
  const roof = useRef<THREE.Group>(null);
  const blade = useRef<THREE.Group>(null);
  const activeZone = useExperience((s) => s.activeZone);
  const exterior = useRef(0);

  const signTex = useDrawnTexture(2048, 200, (ctx, w, h) => {
    ctx.fillStyle = '#e3c58a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 118px ${FONT_DISPLAY}`;
    const text = site.brand.toUpperCase();
    try {
      (ctx as unknown as { letterSpacing: string }).letterSpacing = '22px';
    } catch {}
    ctx.fillText(text, w / 2 + 11, h / 2 + 6);
  });
  const openTex = useDrawnTexture(512, 200, (ctx, w, h) => {
    ctx.strokeStyle = '#ffb48a';
    ctx.lineWidth = 7;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = '#ffd9b8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `500 112px ${FONT_DISPLAY}`;
    ctx.fillText('Open', w / 2, h / 2 + 8);
  });
  const bladeTex = useDrawnTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = palette.burgundy;
    ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2 - 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e3c58a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2 - 18, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#e3c58a';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `600 112px ${FONT_DISPLAY}`;
    ctx.fillText(site.brandShort, w / 2, h / 2 + 8);
  });

  const unlit = useMemo(
    () => ({
      sign: new THREE.MeshBasicMaterial({ map: signTex, transparent: true, toneMapped: false }),
      open: new THREE.MeshBasicMaterial({ map: openTex, transparent: true, toneMapped: false, side: THREE.DoubleSide }),
      blade: new THREE.MeshBasicMaterial({ map: bladeTex, transparent: true, side: THREE.DoubleSide }),
    }),
    [signTex, openTex, bladeTex],
  );
  const awningMat = useMemo(() => {
    const mat = m.awning;
    if (mat.map) mat.map.repeat.set(3, 1);
    return mat;
  }, [m]);

  const faded = useMemo(
    () => [
      { mat: m.facade as THREE.Material, base: 1 }, { mat: m.facadeTrim, base: 1 }, { mat: m.facadeGlass, base: 0.14 },
      { mat: awningMat, base: 1 }, { mat: unlit.sign, base: 1 }, { mat: unlit.open, base: 1 }, { mat: unlit.blade, base: 1 },
    ],
    [m, awningMat, unlit],
  );

  useFrame(({ clock }, dt) => {
    const wantExterior = activeZone && zoneById[activeZone].exterior ? 1 : 0;
    exterior.current = THREE.MathUtils.damp(exterior.current, wantExterior, 3.2, dt);
    const closed = Math.max(motion.finale, exterior.current * motion.focus);
    const facadeCut = smooth(0.6, 0.76, motion.stage) * (1 - closed);
    const roofCut = smooth(0.47, 0.6, motion.stage) * (1 - closed);
    const opacity = 1 - facadeCut;
    for (const { mat, base } of faded) {
      mat.opacity = base * opacity;
      const wasTransparent = mat.transparent;
      mat.transparent = base < 1 || opacity < 0.995 || mat === unlit.sign || mat === unlit.open || mat === unlit.blade;
      mat.depthWrite = base === 1 && opacity > 0.6;
      if (wasTransparent !== mat.transparent) mat.needsUpdate = true;
    }
    if (group.current) group.current.visible = opacity > 0.015;
    if (roof.current) {
      const ro = 1 - roofCut;
      m.roof.opacity = ro;
      const was = m.roof.transparent;
      m.roof.transparent = ro < 0.995;
      m.roof.depthWrite = ro > 0.6;
      if (was !== m.roof.transparent) m.roof.needsUpdate = true;
      roof.current.visible = ro > 0.015;
    }
    if (blade.current) blade.current.rotation.x = Math.sin(clock.elapsedTime * 0.9) * 0.07;
  });

  return (
    <>
      <group ref={roof}>
        <B s={[16.4, 0.26, 12.3]} p={[0, 3.56, -0.05]} m={m.roof} cast={false} receive={false} />
      </group>
      {/* low plinth that stays behind when the shopfront fades, so the plan keeps its edge */}
      <B s={[6.2, 0.16, 0.24]} p={[-4.3, 0.08, 5.9]} m={m.charcoal} cast={false} />
      <B s={[6.2, 0.16, 0.24]} p={[4.3, 0.08, 5.9]} m={m.charcoal} cast={false} />

      <group ref={group}>
        {[-4.3, 4.3].map((x) => (
          <group key={x}>
            <B s={[6.2, 0.55, 0.26]} p={[x, 0.275, 5.9]} m={m.facade} cast={false} />
            <B s={[6.0, 0.05, 0.3]} p={[x, 0.56, 5.9]} m={m.facadeTrim} cast={false} />
            <B s={[6.2, 2.12, 0.04]} p={[x, 1.64, 5.9]} m={m.facadeGlass} cast={false} receive={false} />
            {[-1.03, 1.03].map((dx) => (
              <B key={dx} s={[0.06, 2.12, 0.09]} p={[x + dx, 1.64, 5.9]} m={m.facadeTrim} cast={false} />
            ))}
            <B s={[6.5, 0.04, 1.5]} p={[x, 2.66, 6.72]} r={[0.36, 0, 0]} m={awningMat} cast={false} receive={false} />
            <B s={[6.5, 0.2, 0.03]} p={[x, 2.32, 7.42]} m={m.facade} cast={false} receive={false} />
          </group>
        ))}
        {[-7.7, 7.7].map((x) => <B key={x} s={[0.6, 3.0, 0.36]} p={[x, 1.5, 5.9]} m={m.facade} cast={false} />)}
        {[-1.05, 1.05].map((x) => <B key={x} s={[0.3, 3.0, 0.36]} p={[x, 1.5, 5.9]} m={m.facade} cast={false} />)}
        <B s={[1.8, 0.5, 0.26]} p={[0, 2.75, 5.9]} m={m.facade} cast={false} />
        <B s={[16, 0.3, 0.3]} p={[0, 2.85, 5.9]} m={m.facade} cast={false} />
        <B s={[16.4, 1.3, 0.4]} p={[0, 3.67, 5.95]} m={m.facade} cast={false} />
        <B s={[16.4, 0.05, 0.46]} p={[0, 3.04, 5.95]} m={m.facadeTrim} cast={false} />
        <B s={[16.4, 0.05, 0.46]} p={[0, 4.3, 5.95]} m={m.facadeTrim} cast={false} />
        <mesh position={[0, 3.67, 6.16]} material={unlit.sign}>
          <planeGeometry args={[10.4, 1.02]} />
        </mesh>
        {[-3.9, -1.3, 1.3, 3.9].map((x) => (
          <group key={x} position={[x, 4.3, 6.15]}>
            <B s={[0.03, 0.03, 0.5]} p={[0, 0.16, 0.2]} r={[0.5, 0, 0]} m={m.facadeTrim} cast={false} />
            <mesh geometry={bulbGeo} material={m.bulb} position={[0, 0.04, 0.42]} />
          </group>
        ))}
        <mesh position={[2.3, 2.15, 5.8]} material={unlit.open}>
          <planeGeometry args={[0.95, 0.37]} />
        </mesh>
        <SlidingDoor side={-1} />
        <SlidingDoor side={1} />
        {/* blade sign */}
        <group position={[-7.75, 2.75, 6.1]}>
          <B s={[0.04, 0.04, 1.0]} p={[0, 0.5, 0.5]} m={m.facadeTrim} cast={false} />
          <group ref={blade} position={[0, 0.5, 0.62]}>
            <mesh position={[0, -0.48, 0]} rotation={[0, Math.PI / 2 - 0.55, 0]} material={unlit.blade}>
              <circleGeometry args={[0.4, 40]} />
            </mesh>
          </group>
        </group>
      </group>

      {/* window dressing that belongs to the storefront area */}
      <B s={[4.6, 0.04, 0.04]} p={[-4.4, 2.45, 5.3]} m={m.steel} cast={false} />
      {[-6.2, -5.3, -4.4, -3.5, -2.6].map((x, i) => (
        <GLBProp key={x} model="hangingCut" position={[x, 2.43, 5.3]} rotation={[0, i * 1.1, 0]} scale={0.95 + (i % 2) * 0.12} />
      ))}
      <B s={[1.7, 0.02, 0.9]} p={[0, 0.012, 6.65]} m={m.rubber} cast={false} />
    </>
  );
}

export function Shell() {
  return (
    <>
      <Static>
        <Street />
        <Interior />
      </Static>
      <Shopfront />
    </>
  );
}
