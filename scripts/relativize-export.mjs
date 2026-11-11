// Rewrites the static export in ./out so every asset is loaded by relative path.
//
// `next build` emits absolute URLs (/_next/...), which only work when the site is
// served from the root of a domain. After this script the same folder also works
// from a sub-path (GitHub Pages project sites, an S3 prefix, a hosted artifact),
// because the site is a single page and everything resolves against index.html.
//
// Run: npm run build:static
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'out');

async function rewrite(file, edit) {
  const before = await readFile(file, 'utf8');
  const after = edit(before);
  if (after !== before) await writeFile(file, after);
  return after !== before;
}

let changed = 0;

// 1. HTML: script/link tags and the inlined payload (plain and JSON-escaped quotes)
for (const name of ['index.html']) {
  const ok = await rewrite(path.join(OUT, name), (s) =>
    s
      .replace(/(["'(=]|\\")\/_next\//g, '$1./_next/')
      // files from /public and the generated icon, also referenced from the payload
      .replace(/(["']|\\")\/(icon\.svg|models\/)/g, '$1./$2')
      .replace(/(href|src)="\/(?!\/)/g, '$1="./'),
  );
  if (ok) changed++;
}

// 2. webpack runtime: the public path used for lazily loaded chunks (3D scene, dashboard)
const chunks = path.join(OUT, '_next', 'static', 'chunks');
for (const name of await readdir(chunks)) {
  if (!/^webpack-.*\.js$/.test(name)) continue;
  const ok = await rewrite(path.join(chunks, name), (s) => s.replace(/\.p="\/_next\/"/g, '.p="./_next/"'));
  if (ok) changed++;
}

// 3. CSS: font files sit next to the css folder
const css = path.join(OUT, '_next', 'static', 'css');
for (const name of await readdir(css).catch(() => [])) {
  if (!name.endsWith('.css')) continue;
  const ok = await rewrite(path.join(css, name), (s) => s.replace(/url\(\/_next\/static\/media\//g, 'url(../media/'));
  if (ok) changed++;
}

if (changed < 3) {
  console.error(`relativize-export: expected to rewrite the page, the webpack runtime and the stylesheet, but only ${changed} file(s) changed. Check the build output.`);
  process.exit(1);
}
console.log(`relativize-export: ${changed} files now use relative asset paths. ./out can be hosted from any path.`);
