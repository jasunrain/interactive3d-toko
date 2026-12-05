'use client';
/**
 * Furniture and props for each area of the shop. Purely visual: what an area
 * *means* (which module it opens) is decided in src/config/zones.ts.
 */
import * as THREE from 'three';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { B, C, useKit, useDrawnTexture, FONT_DISPLAY, FONT_BODY } from './kit';
import { GLBProp } from './GLBProp';
import type { ModelKey } from '@/config/models';

const sphere = new THREE.SphereGeometry(0.5, 16, 12);
const trayOrder: ModelKey[] = ['trayCuts', 'traySausages', 'trayJoints', 'trayCuts', 'trayJoints', 'traySausages', 'trayCuts', 'trayJoints', 'traySausages', 'trayCuts'];

/** Meat display counter: five refrigerated modules with trays under glass. */
export function DisplayCounter() {
  const { m } = useKit();
  const modules = [-5.48, -4.04, -2.6, -1.16, 0.28];
  return (
    <group>
      {modules.map((cx, i) => (
        <group key={cx} position={[cx, 0, 0.75]}>
          <B s={[1.43, 0.56, 0.9]} p={[0, 0.28, 0]} m={m.charcoal} />
          <B s={[1.36, 0.42, 0.03]} p={[0, 0.3, 0.455]} m={m.timber} cast={false} />
          <B s={[1.43, 0.035, 0.03]} p={[0, 0.045, 0.46]} m={m.gold} cast={false} />
          <B s={[1.43, 0.04, 0.92]} p={[0, 0.58, 0]} m={m.steel} />
          <GLBProp model={trayOrder[i * 2]} position={[-0.36, 0.6, 0.08]} rotation={[0.1, 0, 0]} />
          <GLBProp model={trayOrder[i * 2 + 1]} position={[0.36, 0.6, 0.08]} rotation={[0.1, 0, 0]} />
          {[-0.36, 0.36].map((x) => (
            <group key={x} position={[x, 0.6, 0.36]}>
              <B s={[0.004, 0.09, 0.004]} p={[0, 0.045, 0]} m={m.steel} cast={false} />
              <B s={[0.11, 0.07, 0.004]} p={[0, 0.11, 0]} r={[-0.3, 0, 0]} m={m.paper} cast={false} />
            </group>
          ))}
          {/* glass case, back riser and serving shelf */}
          <B s={[1.43, 0.62, 0.02]} p={[0, 0.91, 0.45]} m={m.glass} cast={false} receive={false} />
          <B s={[1.43, 0.02, 0.5]} p={[0, 1.22, 0.2]} m={m.glass} cast={false} receive={false} />
          <B s={[1.43, 0.66, 0.05]} p={[0, 0.91, -0.3]} m={m.charcoal} />
          <B s={[1.43, 0.045, 0.34]} p={[0, 1.26, -0.28]} m={m.timber} />
          <B s={[1.36, 0.02, 0.03]} p={[0, 1.19, 0.4]} m={m.ledWarm} cast={false} receive={false} />
        </group>
      ))}
      <B s={[0.02, 0.64, 0.92]} p={[-6.2, 0.91, 0.75]} m={m.glass} cast={false} receive={false} />
      <B s={[0.02, 0.64, 0.92]} p={[1.0, 0.91, 0.75]} m={m.glass} cast={false} receive={false} />
      <GLBProp model="counterScale" position={[-4.04, 1.283, 0.47]} rotation={[0, Math.PI, 0]} />
      <GLBProp model="counterScale" position={[-1.16, 1.283, 0.47]} rotation={[0, Math.PI, 0]} />
      {/* paper roll and bag stack on the serving shelf */}
      <C s={[0.16, 0.42, 0.16]} p={[-2.6, 1.37, 0.47]} r={[0, 0, Math.PI / 2]} m={m.paper} />
      <B s={[0.3, 0.2, 0.2]} p={[0.28, 1.385, 0.47]} m={m.paper} />
    </group>
  );
}

/** Cashier: till counter with the point-of-sale terminal. */
export function Cashier() {
  const { m } = useKit();
  return (
    <group position={[3.3, 0, 0.75]}>
      <B s={[2.2, 1.0, 0.9]} p={[0, 0.5, 0]} m={m.charcoal} />
      <B s={[2.08, 0.82, 0.03]} p={[0, 0.52, 0.455]} m={m.timber} cast={false} />
      <B s={[2.2, 0.035, 0.03]} p={[0, 0.045, 0.46]} m={m.gold} cast={false} />
      <B s={[2.3, 0.05, 1.0]} p={[0, 1.025, 0]} m={m.timber} />
      <GLBProp model="posTerminal" position={[-0.1, 1.05, -0.05]} rotation={[0, 0.5, 0]} scale={1.25} />
      {/* bag stack, receipt spike and a tip of gold for the bell */}
      <B s={[0.34, 0.3, 0.14]} p={[0.78, 1.2, -0.2]} r={[0, -0.2, 0]} m={m.paper} />
      <B s={[0.34, 0.26, 0.14]} p={[0.8, 1.18, 0.0]} r={[0, -0.12, 0]} m={m.paper} />
      <C s={[0.12, 0.05, 0.12]} p={[-0.85, 1.075, 0.25]} m={m.gold} />
      <mesh geometry={sphere} material={m.gold} position={[-0.85, 1.1, 0.25]} scale={[0.11, 0.08, 0.11]} castShadow />
      <B s={[0.5, 0.012, 0.36]} p={[0.2, 1.056, 0.28]} m={m.rubber} cast={false} />
    </group>
  );
}

/** Customer service area: bench, order table, chalkboard and retail shelves. */
export function CustomerArea() {
  const { m } = useKit();
  const board = useDrawnTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#1b1d1c';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#efe6d4';
    ctx.textAlign = 'center';
    ctx.font = `500 54px ${FONT_DISPLAY}`;
    ctx.fillText('Segar hari ini', w / 2, 76);
    ctx.fillRect(w / 2 - 70, 96, 140, 2);
    ctx.font = `400 26px ${FONT_BODY}`;
    ['Has luar & ribeye', 'Ayam utuh', 'Iga domba', 'Sosis buatan sendiri'].forEach((line, i) => ctx.fillText(line, w / 2, 148 + i * 42));
  });
  return (
    <group>
      {/* bench along the right wall */}
      <B s={[0.5, 0.07, 2.4]} p={[7.5, 0.46, 3.7]} m={m.timber} />
      <B s={[0.46, 0.07, 2.3]} p={[7.5, 0.53, 3.7]} m={m.burgundy} />
      {[2.7, 4.7].map((z) => <B key={z} s={[0.44, 0.44, 0.06]} p={[7.5, 0.22, z]} m={m.darkSteel} />)}
      {/* standing order table */}
      <C s={[0.9, 0.05, 0.9]} p={[5.5, 1.02, 3.6]} m={m.timber} />
      <C s={[0.08, 1.0, 0.08]} p={[5.5, 0.5, 3.6]} m={m.darkSteel} />
      <C s={[0.55, 0.03, 0.55]} p={[5.5, 0.015, 3.6]} m={m.darkSteel} />
      <B s={[0.2, 0.025, 0.28]} p={[5.42, 1.06, 3.62]} r={[0, 0.3, 0]} m={m.paper} />
      <C s={[0.012, 0.16, 0.012]} p={[5.62, 1.055, 3.5]} r={[Math.PI / 2, 0, 0.6]} m={m.gold} />
      {/* chalkboard */}
      <B s={[0.05, 1.12, 1.76]} p={[7.76, 2.25, 3.7]} m={m.timberDark} cast={false} />
      <mesh position={[7.73, 2.25, 3.7]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.6, 1.0]} />
        <meshStandardMaterial map={board} roughness={0.95} />
      </mesh>
      {/* plant */}
      <C s={[0.42, 0.46, 0.42]} p={[7.25, 0.23, 5.35]} m={m.charcoal} />
      <mesh geometry={sphere} material={m.plant} position={[7.25, 0.82, 5.35]} scale={[0.7, 0.8, 0.7]} castShadow />
      <mesh geometry={sphere} material={m.plant} position={[7.05, 1.12, 5.25]} scale={[0.45, 0.55, 0.45]} castShadow />
      {/* retail shelves along the left wall */}
      {[0.55, 1.05, 1.55].map((y, row) => (
        <group key={y}>
          <B s={[0.42, 0.04, 2.6]} p={[-7.57, y, 3.4]} m={m.timber} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <B
              key={i}
              s={[0.2, 0.22 + ((i + row) % 3) * 0.05, 0.22]}
              p={[-7.57, y + 0.13 + ((i + row) % 3) * 0.025, 2.35 + i * 0.35]}
              m={[m.cream, m.burgundy, m.gold, m.charcoalSoft][(i + row) % 4]}
            />
          ))}
        </group>
      ))}
      <B s={[0.06, 1.75, 0.06]} p={[-7.4, 0.875, 2.12]} m={m.darkSteel} />
      <B s={[0.06, 1.75, 0.06]} p={[-7.4, 0.875, 4.68]} m={m.darkSteel} />
    </group>
  );
}

/** Preparation area: block table, stainless bench, sink, knives and a hook rail. */
export function PrepArea() {
  const { m } = useKit();
  return (
    <group>
      {/* butcher's block */}
      <group position={[-0.3, 0, -3.0]}>
        <B s={[1.3, 0.22, 0.8]} p={[0, 0.84, 0]} m={m.timber} />
        {[[-0.56, -0.31], [0.56, -0.31], [-0.56, 0.31], [0.56, 0.31]].map(([x, z]) => (
          <B key={`${x}${z}`} s={[0.09, 0.73, 0.09]} p={[x, 0.365, z]} m={m.timberDark} />
        ))}
        <B s={[1.1, 0.04, 0.6]} p={[0, 0.22, 0]} m={m.timberDark} />
        <mesh geometry={sphere} material={m.beef} position={[-0.2, 1.0, 0.02]} scale={[0.44, 0.13, 0.3]} castShadow />
        <mesh geometry={sphere} material={m.fat} position={[-0.2, 1.0, -0.1]} scale={[0.4, 0.1, 0.1]} />
        <B s={[0.24, 0.12, 0.008]} p={[0.32, 0.96, 0.1]} r={[Math.PI / 2, 0, 0.5]} m={m.steel} />
        <B s={[0.13, 0.03, 0.025]} p={[0.46, 0.965, 0.19]} r={[0, -0.5, 0]} m={m.timberDark} />
      </group>
      {/* stainless bench with mincer and bowl */}
      <group position={[-1.9, 0, -5.38]}>
        <B s={[2.3, 0.05, 0.7]} p={[0, 0.9, 0]} m={m.steel} />
        <B s={[2.2, 0.03, 0.6]} p={[0, 0.3, 0]} m={m.steel} />
        {[[-1.1, -0.3], [1.1, -0.3], [-1.1, 0.3], [1.1, 0.3]].map(([x, z]) => (
          <B key={`${x}${z}`} s={[0.05, 0.9, 0.05]} p={[x, 0.45, z]} m={m.steel} />
        ))}
        <B s={[0.26, 0.3, 0.3]} p={[-0.6, 1.08, 0]} m={m.darkSteel} />
        <C s={[0.22, 0.12, 0.22]} p={[-0.6, 1.3, 0]} m={m.steel} />
        <C s={[0.1, 0.26, 0.1]} p={[-0.6, 1.1, 0.24]} r={[Math.PI / 2, 0, 0]} m={m.steel} />
        <C s={[0.34, 0.12, 0.34]} p={[0.2, 0.985, 0.05]} m={m.steel} />
        <B s={[0.5, 0.05, 0.36]} p={[0.78, 0.95, 0]} m={m.cream} />
      </group>
      {/* sink */}
      <group position={[0.75, 0, -5.4]}>
        <B s={[1.1, 0.9, 0.66]} p={[0, 0.45, 0]} m={m.steel} />
        <B s={[0.8, 0.02, 0.44]} p={[0, 0.905, 0.02]} m={m.darkSteel} cast={false} />
        <C s={[0.04, 0.36, 0.04]} p={[0, 1.08, -0.24]} m={m.steel} />
        <C s={[0.035, 0.24, 0.035]} p={[0, 1.25, -0.13]} r={[Math.PI / 2, 0, 0]} m={m.steel} />
      </group>
      {/* knife rack */}
      <B s={[1.2, 0.06, 0.025]} p={[-1.9, 1.75, -5.77]} m={m.darkSteel} cast={false} />
      {[-0.44, -0.22, 0, 0.22, 0.44].map((dx, i) => (
        <group key={dx} position={[-1.9 + dx, 1.75, -5.75]}>
          <B s={[0.035 + (i % 2) * 0.02, 0.24 + (i % 3) * 0.04, 0.004]} p={[0, -0.1, 0]} m={m.steel} cast={false} />
          <B s={[0.03, 0.12, 0.02]} p={[0, 0.09, 0]} m={m.timberDark} cast={false} />
        </group>
      ))}
      {/* hook rail hung from the beam */}
      <B s={[0.05, 0.05, 2.8]} p={[-2.85, 2.35, -3.5]} m={m.steel} />
      {[-4.7, -2.3].map((z) => <B key={z} s={[0.03, 0.9, 0.03]} p={[-2.85, 2.8, z]} m={m.steel} cast={false} />)}
      {[-4.5, -3.8, -3.1, -2.5].map((z, i) => (
        <GLBProp key={z} model="hangingCut" position={[-2.85, 2.33, z]} rotation={[0, 0.8 + i * 0.9, 0]} scale={1.15} />
      ))}
      <B s={[1.7, 0.016, 1.0]} p={[-0.3, 0.01, -2.2]} m={m.rubber} cast={false} />
    </group>
  );
}

/** Cold storage room: shelving, crates and a hanging rail. */
export function StorageRoom({ lite }: { lite: boolean }) {
  const { m } = useKit();
  return (
    <group>
      {[-4.7, -2.75].map((z) => (
        <group key={z} position={[-7.42, 0, z]}>
          {[0.3, 0.85, 1.4, 1.95].map((y, row) => (
            <group key={y}>
              <B s={[0.52, 0.03, 1.7]} p={[0, y, 0]} m={m.steel} />
              {[-0.55, 0, 0.55].map((dz, i) => (
                <B
                  key={dz}
                  s={[0.38, 0.26 + ((i + row) % 2) * 0.08, 0.44]}
                  p={[0, y + 0.15 + ((i + row) % 2) * 0.04, dz]}
                  m={(i + row) % 3 === 0 ? m.burgundy : (i + row) % 3 === 1 ? m.cream : m.coldPanel}
                />
              ))}
            </group>
          ))}
          {[[-0.24, -0.83], [0.24, -0.83], [-0.24, 0.83], [0.24, 0.83]].map(([x, dz]) => (
            <B key={`${x}${dz}`} s={[0.04, 2.1, 0.04]} p={[x, 1.05, dz]} m={m.steel} />
          ))}
        </group>
      ))}
      <GLBProp model="crateStack" position={[-6.0, 0.014, -5.3]} rotation={[0, 0.06, 0]} />
      <GLBProp model="crateStack" position={[-5.2, 0.014, -5.32]} rotation={[0, -0.05, 0]} />
      <GLBProp model="crateStack" position={[-4.35, 0.014, -5.2]} rotation={[0, 0.3, 0]} scale={[1, 0.67, 1]} />
      {/* hanging rail */}
      <B s={[2.9, 0.05, 0.05]} p={[-5.3, 2.42, -3.5]} m={m.steel} />
      {[-6.7, -3.9].map((x) => <B key={x} s={[0.05, 2.42, 0.05]} p={[x, 1.21, -3.5]} m={m.steel} />)}
      {[-6.2, -5.6, -5.0, -4.4].map((x, i) => (
        <GLBProp key={x} model="hangingCut" position={[x, 2.4, -3.5]} rotation={[0, i * 1.3, 0]} scale={1.55} />
      ))}
      {/* trolley */}
      <group position={[-4.5, 0, -2.2]} rotation={[0, 0.3, 0]}>
        <B s={[0.9, 0.04, 0.55]} p={[0, 0.22, 0]} m={m.steel} />
        <B s={[0.9, 0.04, 0.55]} p={[0, 0.78, 0]} m={m.steel} />
        {[[-0.42, -0.25], [0.42, -0.25], [-0.42, 0.25], [0.42, 0.25]].map(([x, z]) => (
          <B key={`${x}${z}`} s={[0.03, 0.82, 0.03]} p={[x, 0.45, z]} m={m.steel} />
        ))}
        <B s={[0.56, 0.2, 0.38]} p={[0, 0.9, 0]} m={m.cream} />
      </group>
      <B s={[4.0, 0.03, 0.05]} p={[-5.6, 2.62, -5.7]} m={m.ledCool} cast={false} receive={false} />
      <B s={[0.05, 0.03, 4.0]} p={[-7.7, 2.62, -3.55]} m={m.ledCool} cast={false} receive={false} />
      {!lite && <Sparkles count={36} scale={[3.8, 1.6, 3.8]} position={[-5.6, 1.3, -3.6]} size={2.2} speed={0.22} opacity={0.35} color="#d6efff" />}
    </group>
  );
}

/** Management office: desk, monitor, cabinet and a wall shelf. */
export function Office() {
  const { m } = useKit();
  const screen = useDrawnTexture(256, 160, (ctx, w, h) => {
    ctx.fillStyle = '#141211';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#6a1823';
    ctx.fillRect(0, 0, 54, h);
    ctx.fillStyle = '#e3c58a';
    ctx.fillRect(70, 18, 90, 10);
    ctx.fillStyle = 'rgba(234,223,203,0.75)';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(70, 44 + i * 22, 120 - (i % 2) * 26, 6);
      ctx.fillRect(204, 44 + i * 22, 30, 6);
    }
  });
  return (
    <group>
      <B s={[2.3, 0.014, 1.7]} p={[3.2, 0.012, -4.1]} m={m.burgundy} cast={false} />
      <group position={[3.2, 0, -4.75]}>
        <B s={[1.8, 0.05, 0.8]} p={[0, 0.76, 0]} m={m.timber} />
        <B s={[0.46, 0.72, 0.72]} p={[0.62, 0.37, 0]} m={m.charcoal} />
        {[0.2, 0.42, 0.62].map((y) => <B key={y} s={[0.18, 0.02, 0.02]} p={[0.62, y, 0.37]} m={m.gold} cast={false} />)}
        <B s={[0.06, 0.74, 0.7]} p={[-0.84, 0.37, 0]} m={m.charcoal} />
        {/* monitor, keyboard, lamp */}
        <B s={[0.24, 0.02, 0.18]} p={[-0.15, 0.795, -0.2]} m={m.darkSteel} />
        <B s={[0.04, 0.2, 0.03]} p={[-0.15, 0.9, -0.22]} m={m.darkSteel} />
        <B s={[0.66, 0.42, 0.03]} p={[-0.15, 1.16, -0.2]} m={m.charcoal} />
        <mesh position={[-0.15, 1.16, -0.183]}>
          <planeGeometry args={[0.62, 0.38]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
        <B s={[0.42, 0.015, 0.14]} p={[-0.15, 0.795, 0.12]} m={m.charcoalSoft} />
        <C s={[0.14, 0.02, 0.14]} p={[-0.68, 0.795, -0.2]} m={m.gold} />
        <C s={[0.02, 0.4, 0.02]} p={[-0.68, 0.99, -0.2]} r={[0, 0, -0.25]} m={m.gold} />
        <mesh geometry={sphere} material={m.bulb} position={[-0.6, 1.2, -0.18]} scale={0.09} />
        <C s={[0.085, 0.1, 0.085]} p={[0.3, 0.835, 0.15]} m={m.cream} />
      </group>
      {/* chair */}
      <group position={[3.05, 0, -3.85]} rotation={[0, 0.25, 0]}>
        <B s={[0.5, 0.08, 0.5]} p={[0, 0.48, 0]} m={m.burgundy} />
        <B s={[0.5, 0.56, 0.07]} p={[0, 0.82, 0.24]} m={m.burgundy} />
        <C s={[0.06, 0.44, 0.06]} p={[0, 0.24, 0]} m={m.darkSteel} />
        <C s={[0.5, 0.03, 0.5]} p={[0, 0.02, 0]} m={m.darkSteel} />
      </group>
      {/* filing cabinet, safe, shelf with binders */}
      <B s={[0.52, 1.3, 0.6]} p={[2.02, 0.65, -5.45]} m={m.darkSteel} />
      {[0.3, 0.72, 1.12].map((y) => <B key={y} s={[0.2, 0.025, 0.02]} p={[2.02, y, -5.14]} m={m.gold} cast={false} />)}
      <B s={[0.5, 0.5, 0.46]} p={[4.4, 0.25, -5.5]} m={m.charcoal} />
      <C s={[0.14, 0.03, 0.14]} p={[4.4, 0.27, -5.26]} r={[Math.PI / 2, 0, 0]} m={m.gold} />
      <B s={[1.5, 0.04, 0.26]} p={[3.4, 1.95, -5.66]} m={m.timber} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <B key={i} s={[0.07, 0.3, 0.2]} p={[2.86 + i * 0.09, 2.12, -5.66]} m={[m.burgundy, m.cream, m.charcoalSoft, m.gold][i % 4]} />
      ))}
    </group>
  );
}

/** Animated wall screens. Abstract charts only: no figures that could be mistaken for real data. */
function useLiveScreen(kind: 'bars' | 'line' | 'tiles', animate: boolean) {
  const { canvas, tex } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 288;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { canvas, tex };
  }, []);
  const last = useRef(-1);
  const draw = (t: number) => {
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = '#0f1215';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e3c58a';
    ctx.fillRect(28, 26, 120, 8);
    ctx.fillStyle = 'rgba(234,223,203,0.35)';
    ctx.fillRect(28, 44, 70, 5);
    ctx.strokeStyle = 'rgba(234,223,203,0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(28, 90 + i * 52); ctx.lineTo(w - 28, 90 + i * 52); ctx.stroke();
    }
    if (kind === 'bars') {
      for (let i = 0; i < 12; i++) {
        const v = 0.35 + 0.3 * Math.sin(i * 0.9 + t * 0.6) + 0.25 * Math.sin(i * 0.37 + 1 + t * 0.35);
        const bh = Math.max(10, v * 170);
        ctx.fillStyle = i === 8 ? '#b3323f' : '#d8b56d';
        ctx.fillRect(40 + i * 37, 246 - bh, 22, bh);
      }
    } else if (kind === 'line') {
      ctx.strokeStyle = '#d8b56d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const x = 28 + (i / 48) * (w - 56);
        const y = 190 - i * 1.6 - 34 * Math.sin(i * 0.35 + t * 0.5) - 14 * Math.sin(i * 0.9 + t * 0.8);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    } else {
      for (let i = 0; i < 6; i++) {
        const x = 28 + (i % 3) * 156, y = 78 + Math.floor(i / 3) * 96;
        ctx.fillStyle = 'rgba(234,223,203,0.07)';
        ctx.fillRect(x, y, 140, 80);
        ctx.fillStyle = i === Math.floor(t * 0.5) % 6 ? '#b3323f' : '#d8b56d';
        ctx.fillRect(x + 14, y + 16, 40 + ((i * 23) % 50), 10);
        ctx.fillStyle = 'rgba(234,223,203,0.4)';
        ctx.fillRect(x + 14, y + 40, 96, 6);
        ctx.fillRect(x + 14, y + 54, 64, 6);
      }
    }
    tex.needsUpdate = true;
  };
  useEffect(() => {
    draw(0);
    return () => tex.dispose();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useFrame(({ clock }) => {
    if (!animate) return;
    const step = Math.floor(clock.elapsedTime * 4);
    if (step !== last.current) {
      last.current = step;
      draw(clock.elapsedTime);
    }
  });
  return tex;
}

/** Analytics room: a small control room with wall screens and a console. */
export function AnalyticsRoom({ lite }: { lite: boolean }) {
  const { m } = useKit();
  const bars = useLiveScreen('bars', !lite);
  const line = useLiveScreen('line', !lite);
  const tiles = useLiveScreen('tiles', !lite);
  return (
    <group>
      <B s={[2.0, 1.16, 0.06]} p={[6.3, 1.85, -5.74]} m={m.charcoal} cast={false} />
      <mesh position={[6.3, 1.85, -5.705]}>
        <planeGeometry args={[1.9, 1.07]} />
        <meshBasicMaterial map={bars} toneMapped={false} />
      </mesh>
      {[[-4.55, line], [-3.2, tiles]].map(([z, tex], i) => (
        <group key={i} position={[7.74, 1.75, z as number]}>
          <B s={[0.05, 0.72, 1.2]} p={[0, 0, 0]} m={m.charcoal} cast={false} />
          <mesh position={[-0.03, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[1.12, 0.63]} />
            <meshBasicMaterial map={tex as THREE.Texture} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* console */}
      <group position={[6.2, 0, -4.35]}>
        <B s={[2.0, 0.05, 0.75]} p={[0, 0.82, 0]} m={m.charcoalSoft} />
        <B s={[2.0, 0.02, 0.03]} p={[0, 0.82, 0.375]} m={m.gold} cast={false} />
        <B s={[0.06, 0.8, 0.7]} p={[-0.95, 0.4, 0]} m={m.charcoal} />
        <B s={[0.06, 0.8, 0.7]} p={[0.95, 0.4, 0]} m={m.charcoal} />
        {[-0.45, 0.45].map((x) => (
          <group key={x} position={[x, 0.845, -0.12]} rotation={[0, x > 0 ? -0.25 : 0.25, 0]}>
            <B s={[0.06, 0.16, 0.04]} p={[0, 0.08, -0.05]} m={m.darkSteel} />
            <B s={[0.62, 0.38, 0.03]} p={[0, 0.34, -0.03]} r={[-0.12, 0, 0]} m={m.charcoal} />
            <B s={[0.58, 0.34, 0.005]} p={[0, 0.34, -0.012]} r={[-0.12, 0, 0]} m={m.ledCool} cast={false} />
          </group>
        ))}
        <B s={[0.44, 0.015, 0.15]} p={[0, 0.853, 0.18]} m={m.charcoal} />
      </group>
      <C s={[0.4, 0.06, 0.4]} p={[6.2, 0.62, -3.6]} m={m.burgundy} />
      <C s={[0.06, 0.6, 0.06]} p={[6.2, 0.3, -3.6]} m={m.darkSteel} />
      <C s={[0.42, 0.03, 0.42]} p={[6.2, 0.015, -3.6]} m={m.darkSteel} />
    </group>
  );
}
