// Generates the small set of GLB props the scene loads through GLTFLoader.
// They follow the same conventions as the "Butcher's Shop and Deli Counter" pack on
// 3dassets.dev (metres, +Y up, origin at the base centre) so pack files can replace
// them one-for-one — see scripts/fetch-asset-pack.mjs and src/config/models.ts.
//
// Run: npm run models:generate
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// GLTFExporter uses FileReader to assemble the binary; Node has Blob but no FileReader.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer;
      this.onloadend?.();
    });
  }
};

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'models');

const mat = (name, color, extra = {}) =>
  new THREE.MeshStandardMaterial({ name, color, roughness: 0.6, metalness: 0, ...extra });

const M = {
  steel: mat('steel', '#c9ccd0', { roughness: 0.28, metalness: 0.9 }),
  darkSteel: mat('dark-steel', '#3a3d42', { roughness: 0.4, metalness: 0.8 }),
  beef: mat('beef', '#8f1d2a', { roughness: 0.45 }),
  beefDark: mat('beef-dark', '#6d1420', { roughness: 0.5 }),
  fat: mat('fat', '#f0e2cf', { roughness: 0.55 }),
  sausage: mat('sausage', '#b5564a', { roughness: 0.4 }),
  poultry: mat('poultry', '#e6c9a8', { roughness: 0.5 }),
  herb: mat('herb', '#4f6b3a', { roughness: 0.8 }),
  string: mat('string', '#efe6d4', { roughness: 0.9 }),
  crate: mat('crate', '#5c1721', { roughness: 0.65 }),
  crateDark: mat('crate-dark', '#26221f', { roughness: 0.7 }),
  body: mat('body', '#23201e', { roughness: 0.5, metalness: 0.2 }),
  cream: mat('cream', '#efe6d4', { roughness: 0.7 }),
  gold: mat('gold', '#b8975a', { roughness: 0.35, metalness: 0.85 }),
  screen: mat('screen', '#101418', {
    roughness: 0.2,
    emissive: new THREE.Color('#e9c88a'),
    emissiveIntensity: 0.9,
  }),
};

const mesh = (geometry, material, [x = 0, y = 0, z = 0] = [], [rx = 0, ry = 0, rz = 0] = [], scale) => {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  if (scale) m.scale.set(...scale);
  return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

function tray() {
  const g = new THREE.Group();
  g.add(mesh(box(0.52, 0.012, 0.44), M.steel, [0, 0.006, 0]));
  g.add(mesh(box(0.52, 0.03, 0.012), M.steel, [0, 0.021, 0.214]));
  g.add(mesh(box(0.52, 0.03, 0.012), M.steel, [0, 0.021, -0.214]));
  g.add(mesh(box(0.012, 0.03, 0.44), M.steel, [0.254, 0.021, 0]));
  g.add(mesh(box(0.012, 0.03, 0.44), M.steel, [-0.254, 0.021, 0]));
  return g;
}

function trayCuts() {
  const g = tray();
  g.name = 'tray-cuts';
  const steak = new THREE.SphereGeometry(0.07, 20, 12);
  const fatCap = new THREE.TorusGeometry(0.066, 0.008, 6, 20, Math.PI * 1.1);
  let i = 0;
  for (const z of [-0.11, 0.1]) {
    for (const x of [-0.16, 0, 0.16]) {
      const r = (i * 0.9) % 1.3;
      g.add(mesh(steak, i % 2 ? M.beef : M.beefDark, [x, 0.034, z], [0, r, 0], [1, 0.22, 1.25]));
      g.add(mesh(fatCap, M.fat, [x, 0.036, z], [Math.PI / 2, 0, r + 0.4], [1, 1.25, 1]));
      i++;
    }
  }
  g.add(mesh(new THREE.SphereGeometry(0.018, 8, 6), M.herb, [0.215, 0.03, 0.17], [], [1, 0.5, 1]));
  return g;
}

function traySausages() {
  const g = tray();
  g.name = 'tray-sausages';
  const link = new THREE.CapsuleGeometry(0.017, 0.085, 4, 10);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 9; i++) {
      const x = -0.2 + i * 0.05;
      const z = -0.13 + row * 0.13;
      g.add(mesh(link, M.sausage, [x, 0.034, z], [Math.PI / 2, 0, (i % 2 ? 0.06 : -0.06)]));
    }
  }
  return g;
}

function trayJoints() {
  const g = tray();
  g.name = 'tray-joints';
  const joint = new THREE.SphereGeometry(0.08, 20, 14);
  const tie = new THREE.TorusGeometry(0.066, 0.004, 5, 20);
  for (const [x, m] of [[-0.12, M.beef], [0.13, M.beefDark]]) {
    g.add(mesh(joint, m, [x, 0.075, -0.06], [0, 0, 0], [1.3, 0.75, 0.9]));
    for (const dx of [-0.05, 0, 0.05]) {
      g.add(mesh(tie, M.string, [x + dx, 0.075, -0.06], [0, Math.PI / 2, 0], [0.94, 0.92, 1]));
    }
  }
  const bird = new THREE.SphereGeometry(0.06, 16, 12);
  g.add(mesh(bird, M.poultry, [-0.1, 0.06, 0.12], [], [1.25, 0.8, 0.95]));
  g.add(mesh(bird, M.poultry, [0.12, 0.06, 0.12], [], [1.25, 0.8, 0.95]));
  return g;
}

function counterScale() {
  const g = new THREE.Group();
  g.name = 'counter-scale';
  g.add(mesh(box(0.32, 0.07, 0.26), M.body, [0, 0.035, 0]));
  g.add(mesh(box(0.3, 0.012, 0.24), M.steel, [0, 0.082, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.3, 10), M.darkSteel, [0, 0.22, -0.11]));
  g.add(mesh(box(0.2, 0.09, 0.035), M.body, [0, 0.4, -0.11], [-0.25, 0, 0]));
  g.add(mesh(box(0.17, 0.06, 0.004), M.screen, [0, 0.4, -0.09], [-0.25, 0, 0]));
  return g;
}

function posTerminal() {
  const g = new THREE.Group();
  g.name = 'pos-terminal';
  g.add(mesh(box(0.26, 0.02, 0.2), M.body, [0, 0.01, 0]));
  g.add(mesh(box(0.05, 0.2, 0.03), M.darkSteel, [0, 0.11, -0.04], [-0.2, 0, 0]));
  g.add(mesh(box(0.36, 0.25, 0.022), M.body, [0, 0.27, -0.03], [-0.32, 0, 0]));
  g.add(mesh(box(0.33, 0.22, 0.004), M.screen, [0, 0.272, -0.017], [-0.32, 0, 0]));
  // card reader and receipt printer
  g.add(mesh(box(0.08, 0.03, 0.15), M.darkSteel, [0.3, 0.03, 0.04], [-0.2, 0, 0]));
  g.add(mesh(box(0.14, 0.11, 0.18), M.body, [-0.33, 0.055, 0]));
  g.add(mesh(box(0.08, 0.06, 0.002), M.cream, [-0.33, 0.135, 0.02], [-0.2, 0, 0]));
  return g;
}

function crateStack() {
  const g = new THREE.Group();
  g.name = 'crate-stack';
  const crate = (y, m, ry) => {
    const c = new THREE.Group();
    c.add(mesh(box(0.6, 0.02, 0.4), m, [0, 0.01, 0]));
    c.add(mesh(box(0.6, 0.24, 0.02), m, [0, 0.13, 0.19]));
    c.add(mesh(box(0.6, 0.24, 0.02), m, [0, 0.13, -0.19]));
    c.add(mesh(box(0.02, 0.24, 0.4), m, [0.29, 0.13, 0]));
    c.add(mesh(box(0.02, 0.24, 0.4), m, [-0.29, 0.13, 0]));
    c.add(mesh(box(0.62, 0.03, 0.42), m, [0, 0.245, 0]));
    c.add(mesh(box(0.54, 0.02, 0.34), M.crateDark, [0, 0.2, 0]));
    c.position.y = y;
    c.rotation.y = ry;
    return c;
  };
  g.add(crate(0, M.crate, 0));
  g.add(crate(0.26, M.crateDark, 0.04));
  g.add(crate(0.52, M.crate, -0.05));
  return g;
}

function hangingCut() {
  // Origin at the top of the hook so it can be attached straight to a rail.
  const g = new THREE.Group();
  g.name = 'hanging-cut';
  g.add(mesh(new THREE.TorusGeometry(0.035, 0.006, 6, 14, Math.PI * 1.4), M.steel, [0, -0.04, 0], [0, 0, -0.6]));
  g.add(mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.1, 6), M.steel, [0, -0.12, 0]));
  const profile = [
    [0.0, 0.0], [0.035, -0.02], [0.045, -0.12], [0.07, -0.26], [0.115, -0.42],
    [0.13, -0.56], [0.1, -0.68], [0.04, -0.74], [0.0, -0.75],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(mesh(new THREE.LatheGeometry(profile, 18), M.beefDark, [0, -0.16, 0], [], [1, 1, 0.72]));
  g.add(mesh(new THREE.CylinderGeometry(0.036, 0.047, 0.1, 14), M.fat, [0, -0.23, 0], [], [1, 1, 0.74]));
  return g;
}

async function exportGLB(object, file) {
  const exporter = new GLTFExporter();
  const buffer = await new Promise((resolve, reject) =>
    exporter.parse(object, resolve, reject, { binary: true }),
  );
  await writeFile(path.join(OUT, file), Buffer.from(buffer));
  console.log(`  ${file}  ${(buffer.byteLength / 1024).toFixed(1)} kB`);
}

await mkdir(OUT, { recursive: true });
console.log('Writing GLB props to public/models');
await exportGLB(trayCuts(), 'tray-cuts.glb');
await exportGLB(traySausages(), 'tray-sausages.glb');
await exportGLB(trayJoints(), 'tray-joints.glb');
await exportGLB(counterScale(), 'counter-scale.glb');
await exportGLB(posTerminal(), 'pos-terminal.glb');
await exportGLB(crateStack(), 'crate-stack.glb');
await exportGLB(hangingCut(), 'hanging-cut.glb');
