// End-to-end smoke test of the built site (./out) in headless Chrome.
//
//   npm run build && npm run test:smoke
//
// Covers: page load and console errors, GLB model loading, the automatic fly-in, every
// clickable area of the 3D shop and its panel, a real click on the 3D canvas, the
// guided tour, the mini report, the
// contact dialog, the mobile layout, the no-WebGL floor plan and reduced motion.
//
// Needs Chrome or Chromium. Set CHROME_PATH if it is not found automatically.
// Screenshots are written to ./test-results.
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'out');
const SHOTS = path.join(ROOT, 'test-results');
if (!existsSync(path.join(OUT, 'index.html'))) {
  console.error('No build found in ./out. Run "npm run build" first.');
  process.exit(1);
}
await mkdir(SHOTS, { recursive: true });

// ── tiny static server for ./out ──
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json', '.txt': 'text/plain' };
const server = createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.join(OUT, url.endsWith('/') ? `${url}index.html` : url);
  try {
    if (!file.startsWith(OUT)) throw new Error('outside');
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const chromePath = process.env.CHROME_PATH ?? ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'].find((p) => existsSync(p));
const browser = await chromium.launch({
  ...(chromePath ? { executablePath: chromePath } : { channel: 'chrome' }),
  // software WebGL so the test also runs on machines and CI runners without a GPU
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-first-run'],
});

// ── reporting ──
const results = [];
let current = '';
const check = (name, ok, detail = '') => {
  results.push({ suite: current, name, ok: !!ok, detail });
  console.log(`  ${ok ? 'pass' : 'FAIL'}  ${name}${detail && !ok ? `  (${detail})` : ''}`);
};
const suite = (name) => {
  current = name;
  console.log(`\n${name}`);
};
const attempt = async (name, fn) => {
  try {
    const out = await fn();
    check(name, out !== false, typeof out === 'string' ? out : '');
  } catch (e) {
    check(name, false, String(e.message ?? e).split('\n')[0].slice(0, 160));
  }
};

async function open(query, { viewport, ...context } = {}) {
  const ctx = await browser.newContext({ viewport: viewport ?? { width: 1440, height: 900 }, ...context });
  const page = await ctx.newPage();
  page.setDefaultTimeout(25000);
  const problems = [];
  const glb = [];
  page.on('console', (m) => {
    // WebGL driver chatter from the software renderer is not a site problem
    if (m.type() === 'error' && !/GPU stall|GL Driver Message/.test(m.text())) problems.push(`console: ${m.text().slice(0, 200)}`);
  });
  page.on('pageerror', (e) => problems.push(`page error: ${e.message.slice(0, 200)}`));
  page.on('requestfailed', (r) => problems.push(`request failed: ${r.url()}`));
  page.on('response', (r) => {
    if (r.status() >= 400) problems.push(`${r.status()}: ${r.url()}`);
    if (r.url().endsWith('.glb')) glb.push(r.status());
  });
  await page.goto(`${BASE}${query}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => !document.querySelector('[role=status][aria-live=polite].fixed'), null, { timeout: 40000 });
  await page.waitForTimeout(1200);
  return { page, problems, glb, close: () => ctx.close() };
}


const shot = (page, name) => page.screenshot({ path: path.join(SHOTS, `${name}.png`) }).catch(() => {});
const panelLabel = (page) => page.locator('aside.panel').getAttribute('aria-label', { timeout: 12000 });
const areaList = (page) => page.locator('nav[aria-label="Area toko"]');
const chipList = (page) => page.locator('nav[aria-label="Area toko (sentuh)"]');
const tourLabel = (page) => page.locator('section[aria-label^="Tur:"]').getAttribute('aria-label', { timeout: 15000 });
const noScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && document.documentElement.scrollHeight <= innerHeight + 1);

const AREAS = [
  ['Depan toko', 'Satu toko, satu aplikasi'],
  ['Etalase daging', 'Manajemen Produk'],
  ['Kasir', 'Manajemen Transaksi'],
  ['Area layanan pelanggan', 'Manajemen Pelanggan'],
  ['Area persiapan', 'Jalur kerja di dalam toko'],
  ['Ruang pendingin', 'Manajemen Stok'],
  ['Kantor manajemen', 'Administrasi & Pengguna'],
  ['Ruang analitik', 'Laporan & Analitik'],
];

// ════════════════ 1. Desktop, 3D ════════════════
suite('Desktop: toko 3D');
{
  // dpr=0.4 keeps the software renderer fast enough to test
  const { page, problems, glb, close } = await open('?webgl=force&dpr=0.4');
  check('page loads and the loader leaves', true);
  check('3D canvas is rendering', (await page.locator('canvas').count()) === 1);
  check(`GLB models load through GLTFLoader (${glb.length} files)`, glb.length >= 7 && glb.every((s) => s === 200), `statuses ${glb.join(',')}`);
  check('the page is one screen: no scrolling', await noScroll(page));
  await shot(page, 'desktop-1-flying-in');

  await attempt('the camera flies into the shop by itself after loading', async () => {
    await areaList(page).locator('button').first().waitFor({ state: 'visible' });
    await page.waitForTimeout(1500);
    await shot(page, 'desktop-2-explore');
    return (await page.getByRole('heading', { level: 1, name: 'Aplikasi untuk toko daging' }).isVisible()) ? true : 'intro heading not visible';
  });

  for (const [area, title] of AREAS) {
    await attempt(`area "${area}" opens its panel`, async () => {
      await areaList(page).getByRole('button', { name: area }).click();
      const label = await panelLabel(page);
      if (label !== `${area}: ${title}`) return `got "${label}"`;
      if (area === 'Ruang pendingin' || area === 'Ruang analitik' || area === 'Etalase daging') {
        await page.waitForTimeout(3500);
        await shot(page, `desktop-zone-${area.split(' ')[1].toLowerCase()}`);
      }
      await page.getByRole('button', { name: 'Kembali ke seluruh toko', exact: true }).click();
      await page.locator('aside.panel').waitFor({ state: 'detached' });
      await areaList(page).locator('button').first().waitFor({ state: 'visible' });
    });
  }

  await attempt('panel explains the problem, how it works and what you can do', async () => {
    await areaList(page).getByRole('button', { name: 'Kasir' }).click();
    const panel = page.locator('aside.panel');
    for (const heading of ['Masalahnya', 'Cara kerjanya', 'Yang bisa dilakukan', 'Tampilannya']) {
      if (!(await panel.getByRole('heading', { name: heading }).count())) return `missing "${heading}"`;
    }
    await page.keyboard.press('Escape');
    await page.locator('aside.panel').waitFor({ state: 'detached' });
  });
  await attempt('cold room has two modules in tabs; restock is labelled with its source', async () => {
    await areaList(page).getByRole('button', { name: 'Ruang pendingin' }).click();
    await page.locator('aside.panel').getByRole('tab', { name: 'Rekomendasi Restock' }).click();
    const label = await panelLabel(page);
    const source = await page.locator('aside.panel .sample-source').innerText();
    await shot(page, 'desktop-zone-restock');
    await page.keyboard.press('Escape');
    await page.locator('aside.panel').waitFor({ state: 'detached' });
    return label === 'Ruang pendingin: Rekomendasi Restock' && source.length > 0 ? true : `${label} / ${source}`;
  });
  await attempt('analytics room shows the mini report with figures and the SAW top three', async () => {
    await areaList(page).getByRole('button', { name: 'Ruang analitik' }).click();
    const panel = page.locator('aside.panel');
    const kpis = await panel.locator('.kpi-num').count();
    const bars = await panel.locator('svg[role=img] rect').count();
    await page.keyboard.press('Escape');
    await page.locator('aside.panel').waitFor({ state: 'detached' });
    return kpis >= 6 && bars === 14 ? true : `${kpis} numbers, ${bars} bars`;
  });

  await attempt('clicking the 3D counter itself selects it (raycast)', async () => {
    await page.waitForTimeout(2500); // camera back at the overview
    const box = await page.locator('.ticket', { hasText: 'Kasir' }).boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height + 46);
    await page.waitForTimeout(600);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height + 46);
    return (await panelLabel(page)) === 'Kasir: Manajemen Transaksi';
  });
  await attempt('previous / next step through the areas', async () => {
    await page.getByRole('button', { name: 'Area berikutnya' }).click();
    await page.waitForFunction(() => document.querySelector('aside.panel')?.getAttribute('aria-label')?.startsWith('Area layanan pelanggan'));
  });
  await attempt('Escape returns to the full shop', async () => {
    await page.keyboard.press('Escape');
    await page.locator('aside.panel').waitFor({ state: 'detached' });
  });

  await attempt('guided tour: starts at step 1 and the camera follows the steps', async () => {
    await page.locator('header').getByRole('button', { name: 'Tur', exact: true }).click();
    if ((await tourLabel(page)) !== 'Tur: langkah 1 dari 7') return 'did not start at step 1';
    await page.getByRole('button', { name: 'Jeda tur' }).click();
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click();
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click();
    const label = await tourLabel(page);
    await page.waitForTimeout(2500);
    await shot(page, 'desktop-3-tour');
    return label === 'Tur: langkah 3 dari 7' ? true : label;
  });
  await attempt('guided tour: no area panel while touring, arrow keys step', async () => {
    if (await page.locator('aside.panel').count()) return 'panel visible during tour';
    await page.keyboard.press('ArrowLeft');
    return (await tourLabel(page)) === 'Tur: langkah 2 dari 7';
  });
  await attempt('guided tour: runs on by itself while playing', async () => {
    await page.getByRole('button', { name: 'Lanjutkan tur otomatis' }).click();
    await page.waitForFunction(() => document.querySelector('section[aria-label^="Tur:"]')?.getAttribute('aria-label') === 'Tur: langkah 3 dari 7', null, { timeout: 12000 });
  });
  await attempt('guided tour: last step ends back in the shop', async () => {
    for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Lanjut', exact: true }).click();
    if ((await tourLabel(page)) !== 'Tur: langkah 7 dari 7') return 'not at the last step';
    await page.getByRole('button', { name: 'Selesai, jelajahi sendiri' }).click();
    await areaList(page).locator('button').first().waitFor({ state: 'visible' });
  });

  await attempt('brand name closes a panel and returns to the whole shop', async () => {
    await areaList(page).getByRole('button', { name: 'Kasir' }).click();
    await page.locator('aside.panel').waitFor();
    await page.locator('header').getByRole('button', { name: /The Digital Butchery/ }).click();
    await page.locator('aside.panel').waitFor({ state: 'detached' });
    await areaList(page).locator('button').first().waitFor({ state: 'visible' });
  });
  await attempt('tour button beside the area list starts the tour', async () => {
    await page.getByRole('button', { name: 'Ikuti tur 7 langkah' }).click();
    const label = await tourLabel(page);
    await page.keyboard.press('Escape');
    return label === 'Tur: langkah 1 dari 7';
  });

  await attempt('contact: "Minta demo" prepares a draft and says nothing was sent', async () => {
    await page.locator('header').getByRole('button', { name: 'Minta demo' }).click();
    const dialog = page.locator('dialog[open]');
    await dialog.locator('input[name=name]').fill('Pengunjung Uji');
    await dialog.locator('input[name=email]').fill('visitor@example.com');
    await dialog.locator('button[type=submit]').click();
    await dialog.getByText('belum ada yang terkirim').waitFor();
    await dialog.getByRole('button', { name: 'Tutup' }).click();
    await page.locator('dialog[open]').waitFor({ state: 'detached' });
  });
  check('still one screen after exploring', await noScroll(page));
  check('no console errors, page errors or failed requests', problems.length === 0, problems.slice(0, 3).join(' | '));
  await close();
}

// ════════════════ 1b. Loading ════════════════
suite('Loading');
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  // record every text the loader shows, from the very first paint
  await ctx.addInitScript(() => {
    window.__loaderLog = [];
    const seen = () => {
      const el = document.querySelector('[role=status][aria-live=polite].fixed');
      const text = el?.querySelector('p.note')?.textContent ?? null;
      if (text && window.__loaderLog[window.__loaderLog.length - 1] !== text) window.__loaderLog.push(text);
      if (el && !window.__batchedBeforeReveal) {
        const scene = window.__shopScene;
        let batches = 0;
        scene?.traverse((o) => o.name === 'static-batch' && batches++);
        window.__batchesWhileLoading = Math.max(window.__batchesWhileLoading ?? 0, batches);
      }
      requestAnimationFrame(seen);
    };
    requestAnimationFrame(seen);
  });
  const page = await ctx.newPage();
  await page.goto(`${BASE}?webgl=force&dpr=0.4`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !document.querySelector('[role=status][aria-live=polite].fixed'), null, { timeout: 40000 });
  const log = await page.evaluate(() => window.__loaderLog);
  const stages = [...new Set(log.map((t) => t.replace(/\d+%$/, '').trim()))];
  const percents = log.map((t) => Number(t.match(/(\d+)%$/)?.[1])).filter((n) => !Number.isNaN(n));
  check('loader shows each stage in order', ['Memuat mesin 3D', 'Mengunduh model toko', 'Menyiapkan grafis'].every((st, i, all) => stages.indexOf(st) >= 0 && (i === 0 || stages.indexOf(st) > stages.indexOf(all[i - 1]))), stages.join(' > '));
  check(`loader percentage moves and never goes back (${percents.length} values, up to ${Math.max(...percents)}%)`, percents.length >= 5 && percents.every((n, i) => i === 0 || n >= percents[i - 1]), percents.slice(0, 12).join(','));
  check('static meshes are merged before the loader leaves', (await page.evaluate(() => window.__batchesWhileLoading)) > 10, String(await page.evaluate(() => window.__batchesWhileLoading)));
  await ctx.close();
}

// ════════════════ 2. Mobile ════════════════
suite('Mobile (390 × 844, touch)');
{
  const { page, problems, close } = await open('?webgl=force&dpr=0.4', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  check('fits without scrolling', await noScroll(page));
  await attempt('touch-friendly area chips open a panel', async () => {
    const chips = chipList(page);
    await chips.getByRole('button', { name: 'Kasir' }).waitFor({ state: 'visible' });
    await page.waitForTimeout(2500);
    await shot(page, 'mobile-2-explore');
    await chips.getByRole('button', { name: 'Kasir' }).tap();
    const ok = (await panelLabel(page)) === 'Kasir: Manajemen Transaksi';
    await page.waitForTimeout(3000);
    await shot(page, 'mobile-3-panel');
    await page.getByRole('button', { name: 'Kembali ke seluruh toko', exact: true }).tap();
    return ok;
  });
  await attempt('tour caption fits on a phone', async () => {
    await page.locator('header').getByRole('button', { name: 'Tur', exact: true }).tap();
    await tourLabel(page);
    await page.waitForTimeout(2500);
    await shot(page, 'mobile-4-tour');
    const box = await page.locator('section[aria-label^="Tur:"]').boundingBox();
    await page.getByRole('button', { name: 'Akhiri tur' }).tap();
    return box.x >= 0 && box.x + box.width <= 390 && box.y + box.height <= 844 ? true : JSON.stringify(box);
  });
  check('no sideways scrolling', await noScroll(page));
  check('no console errors, page errors or failed requests', problems.length === 0, problems.slice(0, 3).join(' | '));
  await close();
}

// ════════════════ 3. Fallbacks ════════════════
suite('Fallbacks');
{
  {
    // no switches: this browser only has software WebGL, which must still get the 3D shop
    const plain = await open('');
    await attempt('software-only WebGL still shows the 3D shop, with no button to press', async () => {
      if ((await plain.page.locator('canvas').count()) !== 1) return 'no canvas: floor plan shown';
      await areaList(plain.page).locator('button').first().waitFor({ state: 'visible' });
      return (await plain.page.getByRole('button', { name: /coba toko 3D/i }).count()) === 0 ? true : 'try-3D button present';
    });
    check('software-only WebGL: no errors', plain.problems.length === 0, plain.problems.slice(0, 3).join(' | '));
    await plain.close();
  }
  const { page, problems, close } = await open('?webgl=off');
  await attempt('without WebGL: floor plan replaces the 3D shop and opens areas', async () => {
    if ((await page.locator('canvas').count()) !== 0) return 'canvas present';
    await page.getByRole('button', { name: 'Buka Kasir' }).click();
    const ok = (await panelLabel(page)) === 'Kasir: Manajemen Transaksi';
    await shot(page, 'fallback-floor-plan');
    return ok;
  });
  check('without WebGL: no errors', problems.length === 0, problems.slice(0, 3).join(' | '));
  await close();

  const reduced = await open('?webgl=force&dpr=0.4', { reducedMotion: 'reduce' });
  await attempt('reduced motion: the shop opens straight away, without the flight', async () => {
    await areaList(reduced.page).locator('button').first().waitFor({ state: 'visible', timeout: 8000 });
    await areaList(reduced.page).getByRole('button', { name: 'Ruang analitik' }).click();
    return (await panelLabel(reduced.page)) === 'Ruang analitik: Laporan & Analitik';
  });
  await attempt('reduced motion: the tour does not advance by itself', async () => {
    await reduced.page.locator('header').getByRole('button', { name: 'Tur', exact: true }).click();
    await reduced.page.waitForTimeout(8500);
    return (await tourLabel(reduced.page)) === 'Tur: langkah 1 dari 7';
  });
  check('reduced motion: no errors', reduced.problems.length === 0, reduced.problems.slice(0, 3).join(' | '));
  await reduced.close();
}

await browser.close();
server.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length} of ${results.length} checks passed. Screenshots: ./test-results`);
if (failed.length) {
  console.log('Failed:');
  for (const f of failed) console.log(`  ${f.suite} › ${f.name}${f.detail ? `  (${f.detail})` : ''}`);
}
process.exit(failed.length ? 1 : 0);
