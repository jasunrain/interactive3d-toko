// Downloads the CC0 "Butcher's Shop and Deli Counter" pack from 3dassets.dev into
// public/models/pack, naming each file after its title (e.g. "Counter scales" →
// counter-scales.glb) so the names match `packFile` in src/config/models.ts.
//
// Run: npm run models:fetch
import { writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const MANIFEST = 'https://3dassets.dev/api/v1/packs/butchers-shop-and-deli-counter';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'models', 'pack');

const slugify = (s) =>
  s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const res = await fetch(MANIFEST);
if (!res.ok) throw new Error(`Could not read the pack manifest (${res.status} ${res.statusText})`);
const { data } = await res.json();

await mkdir(OUT, { recursive: true });
const entries = [...(data.assets ?? [])];
if (data.starterScene?.cdnUrl) entries.push({ ...data.starterScene, title: 'starter scene' });

const index = [];
for (const asset of entries) {
  if (!asset.cdnUrl) continue;
  const file = `${slugify(asset.title)}.glb`;
  const glb = await fetch(asset.cdnUrl);
  if (!glb.ok) {
    console.warn(`  skipped ${asset.title} (${glb.status})`);
    continue;
  }
  await writeFile(path.join(OUT, file), Buffer.from(await glb.arrayBuffer()));
  index.push({ file, title: asset.title, source: asset.url ?? asset.cdnUrl });
  console.log(`  ${file}`);
}
await writeFile(path.join(OUT, 'index.json'), JSON.stringify({ pack: data.title, license: data.licenseLabel, models: index }, null, 2));
console.log(`\n${index.length} models saved to public/models/pack. Build with NEXT_PUBLIC_ASSET_PACK=1 to use them.`);
