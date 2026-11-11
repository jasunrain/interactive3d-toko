'use client';
/**
 * Shared building blocks for the 3D shop: one box and one cylinder geometry that
 * every primitive scales, a single material palette, and canvas-drawn textures.
 * Sharing these keeps the scene to a few dozen GPU resources.
 */
import * as THREE from 'three';
import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import type { ThreeElements } from '@react-three/fiber';

export const unitBox = new THREE.BoxGeometry(1, 1, 1);
export const unitCyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 20);
export const unitPlane = new THREE.PlaneGeometry(1, 1);

type V3 = [number, number, number];

export const palette = {
  charcoal: '#1d1a19',
  charcoalSoft: '#2b2725',
  burgundy: '#6a1823',
  burgundyDeep: '#43101a',
  cream: '#eadfcb',
  gold: '#b8975a',
  night: '#0b0a0b',
};

function makeCanvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, repeat = false) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Deterministic speckle so tiles and timber are not perfectly flat. */
function speckle(ctx: CanvasRenderingContext2D, w: number, h: number, alpha: number, count: number) {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${alpha * rnd()})`;
    ctx.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2);
  }
}

function createTextures() {
  const checker = makeCanvasTexture(256, 256, (ctx, w, h) => {
    const s = w / 2;
    for (let y = 0; y < 2; y++)
      for (let x = 0; x < 2; x++) {
        ctx.fillStyle = (x + y) % 2 ? '#e6dac4' : '#2a2523';
        ctx.fillRect(x * s, y * s, s, s);
      }
    speckle(ctx, w, h, 0.07, 900);
    ctx.strokeStyle = 'rgba(20,16,14,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke();
    }
  }, true);

  const subway = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8f877b';
    ctx.fillRect(0, 0, w, h);
    const tw = w / 2, th = h / 4;
    for (let row = 0; row < 4; row++)
      for (let col = -1; col < 3; col++) {
        const x = col * tw + (row % 2 ? tw / 2 : 0);
        const g = ctx.createLinearGradient(0, row * th, 0, row * th + th);
        g.addColorStop(0, '#f1e9da');
        g.addColorStop(1, '#e2d8c5');
        ctx.fillStyle = g;
        ctx.fillRect(x + 2, row * th + 2, tw - 4, th - 4);
      }
    speckle(ctx, w, h, 0.04, 500);
  }, true);

  const timber = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#7b4e2d';
    ctx.fillRect(0, 0, w, h);
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 90; i++) {
      ctx.strokeStyle = `rgba(${rnd() > 0.5 ? '40,20,8' : '190,140,90'},${0.06 + rnd() * 0.12})`;
      ctx.lineWidth = 1 + rnd() * 3;
      const y = rnd() * h;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.3, y + rnd() * 8 - 4, w * 0.6, y + rnd() * 8 - 4, w, y + rnd() * 6 - 3);
      ctx.stroke();
    }
  }, true);

  const stripes = makeCanvasTexture(256, 64, (ctx, w, h) => {
    const n = 8;
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = i % 2 ? '#e6dac4' : '#6a1823';
      ctx.fillRect((i * w) / n, 0, w / n, h);
    }
  }, true);

  const concrete = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#3a3836';
    ctx.fillRect(0, 0, w, h);
    speckle(ctx, w, h, 0.12, 2600);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, w, h);
  }, true);

  return { checker, subway, timber, stripes, concrete };
}

function createMaterials() {
  const tx = createTextures();
  const std = (color: string, roughness = 0.75, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const glow = (color: string, intensity: number) =>
    new THREE.MeshStandardMaterial({ color: '#111', emissive: color, emissiveIntensity: intensity, roughness: 0.4, toneMapped: false });

  const timberTop = tx.timber.clone();
  timberTop.repeat.set(2, 1);
  timberTop.needsUpdate = true;

  const m = {
    charcoal: std(palette.charcoal, 0.82),
    charcoalSoft: std(palette.charcoalSoft, 0.8),
    burgundy: std(palette.burgundy, 0.7),
    burgundyDeep: std(palette.burgundyDeep, 0.8),
    cream: std(palette.cream, 0.85),
    gold: std(palette.gold, 0.34, 0.9),
    steel: std('#c6cacf', 0.3, 0.9),
    darkSteel: std('#3b3e43', 0.42, 0.8),
    timber: std('#ffffff', 0.62, 0, { map: timberTop }),
    timberDark: std('#4c301d', 0.7),
    coldPanel: std('#dfe7ec', 0.55, 0.1),
    rubber: std('#131313', 0.9),
    beef: std('#8a1c28', 0.5),
    fat: std('#efe1cd', 0.55),
    plant: std('#3f5a34', 0.85),
    paper: std('#f2ead9', 0.9),
    asphalt: std('#121112', 0.95),
    brick: std('#191718', 0.92),
    glass: std('#cfe6ee', 0.06, 0.2, { transparent: true, opacity: 0.16, depthWrite: false }),
    glassFrost: std('#d9eef5', 0.25, 0.1, { transparent: true, opacity: 0.22, depthWrite: false }),
    bulb: glow('#ffd49a', 3.2),
    ledWarm: glow('#ffe0b0', 1.6),
    ledCool: glow('#bfe6ff', 1.8),
    windowLit: glow('#f1c27a', 0.22),
    // Shopfront and roof have their own instances so they can fade for the cutaway view.
    facade: std(palette.charcoal, 0.78),
    facadeTrim: std(palette.gold, 0.34, 0.9),
    facadeGlass: std('#cfe6ee', 0.05, 0.25, { transparent: true, opacity: 0.14, depthWrite: false }),
    awning: std('#ffffff', 0.85, 0, { map: tx.stripes, side: THREE.DoubleSide }),
    roof: std('#161413', 0.9),
  };
  return { m, tx };
}

export type Kit = ReturnType<typeof createMaterials>;
const KitContext = createContext<Kit | null>(null);

export function KitProvider({ children }: { children: ReactNode }) {
  const kit = useMemo(createMaterials, []);
  useEffect(
    () => () => {
      // Materials passed as props are not owned by R3F, so release them here.
      Object.values(kit.m).forEach((mat) => mat.dispose());
      Object.values(kit.tx).forEach((t) => t.dispose());
    },
    [kit],
  );
  return <KitContext.Provider value={kit}>{children}</KitContext.Provider>;
}

export const useKit = () => {
  const kit = useContext(KitContext);
  if (!kit) throw new Error('useKit must be used inside <KitProvider>');
  return kit;
};

type PrimProps = {
  /** size: [width, height, depth] in metres */
  s: V3;
  /** centre position */
  p: V3;
  r?: V3;
  m: THREE.Material;
  cast?: boolean;
  receive?: boolean;
} & Omit<ThreeElements['mesh'], 'position' | 'rotation' | 'scale' | 'material' | 'geometry'>;

/** A box. Almost everything in the shop is made of these. */
export function B({ s, p, r, m, cast = true, receive = true, ...rest }: PrimProps) {
  return <mesh geometry={unitBox} scale={s} position={p} rotation={r} material={m} castShadow={cast} receiveShadow={receive} {...rest} />;
}

/** A cylinder: s = [diameter, height, diameter]. */
export function C({ s, p, r, m, cast = true, receive = true, ...rest }: PrimProps) {
  return <mesh geometry={unitCyl} scale={s} position={p} rotation={r} material={m} castShadow={cast} receiveShadow={receive} {...rest} />;
}

/** A flat textured surface whose texture repeats every `tile` metres. */
export function Tiled({
  size, p, r = [-Math.PI / 2, 0, 0], map, tile, color = '#ffffff', roughness = 0.6, metalness = 0,
}: { size: [number, number]; p: V3; r?: V3; map: THREE.Texture; tile: number; color?: string; roughness?: number; metalness?: number }) {
  const tex = useMemo(() => {
    const t = map.clone();
    t.repeat.set(size[0] / tile, size[1] / tile);
    t.needsUpdate = true;
    return t;
  }, [map, size, tile]);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <mesh geometry={unitPlane} scale={[size[0], size[1], 1]} position={p} rotation={r} receiveShadow>
      <meshStandardMaterial map={tex} color={color} roughness={roughness} metalness={metalness} />
    </mesh>
  );
}

/**
 * Draws onto a canvas and returns it as a texture. Redraws once web fonts are
 * ready so lettering uses the brand typeface, not the fallback.
 */
export function useDrawnTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  const tex = useMemo(() => makeCanvasTexture(w, h, draw), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let alive = true;
    document.fonts?.ready.then(() => {
      if (!alive) return;
      const ctx = (tex.image as HTMLCanvasElement).getContext('2d')!;
      ctx.clearRect(0, 0, w, h);
      draw(ctx, w, h);
      tex.needsUpdate = true;
    });
    return () => {
      alive = false;
      tex.dispose();
    };
  }, [tex]); // eslint-disable-line react-hooks/exhaustive-deps
  return tex;
}

export const FONT_DISPLAY = '"Bodoni Moda Variable", "Bodoni MT", Didot, Georgia, serif';
export const FONT_BODY = '"Instrument Sans Variable", system-ui, sans-serif';
