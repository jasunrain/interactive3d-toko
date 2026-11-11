// Embeds the GLB models into the static export, for hosts that cannot serve .glb files.
//
// Writes ./out/models-inline.js (window.__INLINE_MODELS = { file name: base64 }) and
// loads it from index.html before the app starts. GLBProp.tsx then parses the models
// with GLTFLoader from memory instead of fetching them. The .glb files can be left
// out of the upload.
//
// Run: npm run build:embedded
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'out');
const dir = path.join(OUT, 'models');
const files = (await readdir(dir)).filter((f) => f.endsWith('.glb')).sort();
if (files.length === 0) {
  console.error('inline-models: no .glb files in ./out/models. Run the build first.');
  process.exit(1);
}

const table = {};
for (const file of files) table[file] = (await readFile(path.join(dir, file))).toString('base64');
const js = `window.__INLINE_MODELS=${JSON.stringify(table)};\n`;
await writeFile(path.join(OUT, 'models-inline.js'), js);

const page = path.join(OUT, 'index.html');
let html = await readFile(page, 'utf8');
if (!html.includes('models-inline.js')) {
  html = html.replace('<head>', '<head><script src="./models-inline.js"></script>');
  await writeFile(page, html);
}
console.log(`inline-models: ${files.length} models embedded (${Math.round(js.length / 1024)} KB). The .glb files are no longer requested.`);
