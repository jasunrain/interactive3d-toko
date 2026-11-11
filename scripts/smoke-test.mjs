// End-to-end smoke test of the built site (./out) in headless Chrome.
//
//   npm run build && npm run test:smoke
//
// Covers: page load and console errors, GLB model loading, the hero fly-in, every
// clickable area of the 3D shop and its panel, a real click on the 3D canvas,
// navigation, feature chapters, the workflow, every report and its filters, the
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
const sectionTop = (page, id) => page.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top + window.scrollY), id);
const jump = async (page, id, offset = 0) => {
  const top = await sectionTop(page, id);
  await page.evaluate((y) => window.scrollTo(0, y), top + offset);
  await page.waitForTimeout(900);
};
const panelLabel = (page) => page.locator('aside.panel').getAttribute('aria-label', { timeout: 12000 });
const areaList = (page) => page.locator('nav[aria-label="Areas of the shop"]').first();
const inView = (page, id) =>
  page.waitForFunction((id) => { const r = document.getElementById(id)?.getBoundingClientRect(); return !!r && r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.2; }, id, { timeout: 20000 });

const AREAS = [
  ['Storefront', 'The whole shop, one application'],
  ['Meat display counter', 'Product Management'],
  ['Cashier', 'Transaction Management'],
  ['Customer service area', 'Customer Management'],
  ['Preparation area', 'Where the work flows through'],
  ['Cold storage room', 'Inventory Management'],
  ['Management office', 'Administration & User Management'],
  ['Analytics room', 'Reporting & Analytics'],
];
const NAV = [['Features', 'features'], ['Workflow', 'workflow'], ['Reporting', 'reporting'], ['About', 'about'], ['Contact', 'contact'], ['Explore Store', 'explore'], ['Home', 'home']];

// ════════════════ 1. Desktop, 3D ════════════════
suite('Desktop: 3D shop');
{
  // dpr=0.4 keeps the software renderer fast enough to test; a real GPU ignores none of the logic
  const { page, problems, glb, close } = await open('?webgl=force&dpr=0.4');
  check('page loads and the loader leaves', true);
  check('3D canvas is rendering', (await page.locator('canvas').count()) === 1);
  check(`GLB models load through GLTFLoader (${glb.length} files)`, glb.length >= 7 && glb.every((s) => s === 200), `statuses ${glb.join(',')}`);
  await shot(page, 'desktop-1-hero');

  await attempt('"Explore the Experience" flies the camera into the shop', async () => {
    await page.getByRole('button', { name: 'Explore the Experience' }).click();
    await areaList(page).locator('button').first().waitFor({ state: 'visible' });
    await page.waitForTimeout(2500);
    await shot(page, 'desktop-2-explore');
  });

  for (const [area, title] of AREAS) {
    await attempt(`area "${area}" opens its panel`, async () => {
      await areaList(page).getByRole('button', { name: area }).click();
      const label = await panelLabel(page);
      if (label !== `${area}: ${title}`) return false;
      if (area === 'Cold storage room' || area === 'Analytics room') {
        await page.waitForTimeout(3500);
        await shot(page, `desktop-zone-${area.split(' ')[0].toLowerCase()}`);
      }
      await page.getByRole('button', { name: 'Back to the full shop' }).click();
      await page.locator('aside.panel').waitFor({ state: 'detached' });
      await areaList(page).locator('button').first().waitFor({ state: 'visible' });
    });
  }

  await attempt('clicking the 3D counter itself selects it (raycast)', async () => {
    await page.waitForTimeout(2500); // camera back at the overview
    const box = await page.locator('.ticket', { hasText: 'Cashier' }).boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height + 46);
    await page.waitForTimeout(600);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height + 46);
    return (await panelLabel(page)) === 'Cashier: Transaction Management';
  });
  await attempt('previous / next step through the areas', async () => {
    await page.getByRole('button', { name: 'Next area' }).click();
    await page.waitForFunction(() => document.querySelector('aside.panel')?.getAttribute('aria-label')?.startsWith('Customer service area'));
  });
  await attempt('Escape returns to the full shop', async () => {
    await page.keyboard.press('Escape');
    await page.locator('aside.panel').waitFor({ state: 'detached' });
  });
  await attempt('"Explore this module" leads to the feature chapter', async () => {
    await areaList(page).getByRole('button', { name: 'Meat display counter' }).click();
    await page.getByRole('button', { name: 'Explore this module' }).click();
    await inView(page, 'feature-products');
  });

  for (const [label, id] of NAV) {
    await attempt(`navigation: ${label}`, async () => {
      await page.locator('header nav[aria-label="Sections"]').getByRole('button', { name: label, exact: true }).click();
      await page.waitForFunction((label) => [...document.querySelectorAll('header nav button[aria-current="true"]')].some((b) => b.textContent.trim() === label), label, { timeout: 20000 });
    });
  }
  await attempt('persistent "Shop view" button returns to the 3D shop', async () => {
    await jump(page, 'workflow');
    await page.getByRole('button', { name: 'Shop view' }).click();
    await areaList(page).locator('button').first().waitFor({ state: 'visible' });
  });
  await attempt('final scene shows the shop again', async () => {
    await jump(page, 'contact');
    await page.waitForTimeout(2500);
    await shot(page, 'desktop-9-final');
    return (await page.getByRole('button', { name: 'Request a Demo' }).isVisible()) && (await page.getByRole('button', { name: 'Contact Our Team' }).isVisible());
  });
  check('no console errors, page errors or failed requests', problems.length === 0, problems.slice(0, 3).join(' | '));
  await close();
}

// ════════════════ 2. Desktop, content sections ════════════════
suite('Desktop: features, workflow, reporting, contact');
{
  // the 2D fallback keeps this part quick; the sections are identical in both modes
  const { page, problems, close } = await open('?webgl=off');

  await attempt('feature chapters: seven modules, tabs switch content', async () => {
    await jump(page, 'features');
    if ((await page.locator('article.feature-chapter').count()) !== 7) return 'expected 7 chapters';
    const first = page.locator('#feature-products');
    await first.scrollIntoViewIfNeeded();
    for (const tab of ['Capabilities', 'Benefits', 'Example workflow', 'How it works']) {
      await first.getByRole('tab', { name: tab }).click();
      if ((await first.getByRole('tab', { name: tab }).getAttribute('aria-selected')) !== 'true') return `tab ${tab}`;
    }
    await first.getByRole('tab', { name: 'Capabilities' }).click();
    return (await first.locator('[role=tabpanel] li').count()) === 4;
  });
  await attempt('documented module (restock) is labelled with its source', async () => {
    await jump(page, 'feature-restock', -60);
    await shot(page, 'desktop-5-feature-restock');
    return (await page.locator('#feature-restock .sample-source').innerText()).length > 0;
  });
  await attempt('workflow: seven steps, each selectable', async () => {
    await jump(page, 'workflow', 200);
    const tickets = page.locator('.wf-pin .wf-ticket');
    if ((await tickets.count()) !== 7) return 'expected 7 steps';
    await tickets.nth(4).click();
    await page.waitForFunction(() => document.querySelector('.wf-pin [aria-live]')?.textContent.includes('Step 5 of 7'));
    await shot(page, 'desktop-6-workflow');
  });

  const kpi = (label) => page.locator('#reporting .card', { has: page.getByText(label, { exact: true }) }).locator('.kpi-num').first();
  const settled = async (label) => {
    let prev = '';
    for (let i = 0; i < 20; i++) {
      const now = await kpi(label).innerText();
      if (now === prev) return now;
      prev = now;
      await page.waitForTimeout(350);
    }
    return prev;
  };
  await jump(page, 'reporting');
  await page.locator('#reporting .recharts-wrapper').first().waitFor();
  const base = await settled('Total sales');
  await attempt('reporting: date presets recalculate the KPIs', async () => {
    await page.getByRole('button', { name: '7 days', exact: true }).click();
    const week = await settled('Total sales');
    await page.getByRole('button', { name: '12 months', exact: true }).click();
    const year = await settled('Total sales');
    return week !== base && year !== base && year !== week ? true : `30d ${base}, 7d ${week}, 12m ${year}`;
  });
  await attempt('reporting: custom date range', async () => {
    const before = await settled('Transactions');
    await page.locator('#rep-from').fill('2026-06-01');
    await page.locator('#rep-to').fill('2026-06-10');
    await page.locator('#reporting [aria-live=polite]', { hasText: '10 days' }).first().waitFor();
    return (await settled('Transactions')) !== before;
  });
  await attempt('reporting: category filter recalculates', async () => {
    const all = await settled('Total sales');
    await page.locator('#reporting [aria-label="Product category"]').getByRole('button', { name: 'Beef', exact: true }).click();
    const beef = await settled('Total sales');
    await page.locator('#reporting [aria-label="Product category"]').getByRole('button', { name: 'All', exact: true }).click();
    return beef !== all;
  });
  await attempt('reporting: legend hides and shows a series', async () => {
    await page.getByRole('button', { name: '30 days', exact: true }).click();
    const legend = page.locator('#reporting [aria-label="Revenue trend: series"] button').last();
    await legend.click();
    const off = await legend.getAttribute('aria-pressed');
    await legend.click();
    return off === 'false' && (await legend.getAttribute('aria-pressed')) === 'true';
  });
  await attempt('reporting: hover shows a tooltip', async () => {
    const chart = page.locator('#reporting .recharts-wrapper').first();
    await chart.scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    const box = await chart.boundingBox();
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
    await page.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.5);
    await page.locator('#reporting .recharts-tooltip-wrapper').first().waitFor({ state: 'visible' });
  });
  await attempt('reporting: chart / table switch', async () => {
    const card = page.locator('#reporting section.card', { hasText: 'Revenue trend' });
    await card.getByRole('button', { name: 'Table' }).click();
    const rows = await card.locator('table tbody tr').count();
    await card.getByRole('button', { name: 'Chart' }).click();
    return rows > 5;
  });
  for (const tab of ['Inventory monitoring', 'Product analytics', 'Transaction reporting', 'Operational analytics', 'Restock priority', 'Sales performance']) {
    await attempt(`reporting: "${tab}" report renders`, async () => {
      await page.locator('#reporting').getByRole('tab', { name: tab }).click();
      await page.locator('#report-panel .card').first().waitFor();
      await page.waitForTimeout(500);
      const cards = await page.locator('#report-panel .kpi-num').count();
      const charts = await page.locator('#report-panel .recharts-wrapper').count();
      if (tab === 'Restock priority') await shot(page, 'desktop-7-restock');
      return cards >= 3 && charts >= 1 ? true : `${cards} KPIs, ${charts} charts`;
    });
  }
  await attempt('restock: changing a weight recalculates the ranking', async () => {
    await page.locator('#reporting').getByRole('tab', { name: 'Restock priority' }).click();
    const before = await settled('Its preference score');
    const order = () => page.locator('#report-panel table').last().locator('tbody tr td:nth-child(2)').allInnerTexts();
    const first = (await order()).join('|');
    await page.locator('#w-C1').fill('0');
    await page.locator('#w-C5').fill('60');
    const after = await settled('Its preference score');
    const second = (await order()).join('|');
    await page.getByRole('button', { name: 'Reset to the study' }).click();
    const reset = (await order()).join('|');
    return (after !== before || second !== first) && reset === first ? true : 'ranking did not respond';
  });
  await attempt('contact: "Request a Demo" prepares a draft and says nothing was sent', async () => {
    await jump(page, 'contact');
    await page.getByRole('button', { name: 'Request a Demo' }).click();
    const dialog = page.locator('dialog[open]');
    await dialog.locator('input[name=name]').fill('Test Visitor');
    await dialog.locator('input[name=email]').fill('visitor@example.com');
    await dialog.locator('button[type=submit]').click();
    await dialog.getByText('nothing has been sent').waitFor();
    await dialog.getByRole('button', { name: 'Close' }).click();
    await page.locator('dialog[open]').waitFor({ state: 'detached' });
  });
  check('no console errors, page errors or failed requests', problems.length === 0, problems.slice(0, 3).join(' | '));
  await close();
}

// ════════════════ 3. Mobile ════════════════
suite('Mobile (390 × 844, touch)');
{
  const { page, problems, close } = await open('?webgl=force&dpr=0.4', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await shot(page, 'mobile-1-hero');
  const noOverflow = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  await attempt('menu opens with all seven destinations', async () => {
    await page.getByRole('button', { name: 'Open the menu' }).tap();
    const items = await page.locator('[role=dialog][aria-label=Menu] nav button').count();
    await shot(page, 'mobile-2-menu');
    await page.locator('[role=dialog][aria-label=Menu] nav').getByRole('button', { name: 'Explore Store' }).tap();
    return items === 7;
  });
  await attempt('touch-friendly area chips open a panel', async () => {
    const chips = page.locator('nav[aria-label="Areas of the shop"]').last();
    await chips.getByRole('button', { name: 'Cashier' }).waitFor({ state: 'visible' });
    await page.waitForTimeout(2500);
    await shot(page, 'mobile-3-explore');
    await chips.getByRole('button', { name: 'Cashier' }).tap();
    const ok = (await panelLabel(page)) === 'Cashier: Transaction Management';
    await page.waitForTimeout(3000);
    await shot(page, 'mobile-4-panel');
    await page.getByRole('button', { name: 'Back to the full shop' }).tap();
    return ok;
  });
  for (const id of ['features', 'workflow', 'reporting', 'about', 'contact']) {
    await attempt(`${id}: readable, no sideways scrolling`, async () => {
      await jump(page, id, 80);
      if (id === 'reporting') await page.locator('#reporting .recharts-wrapper').first().waitFor();
      await shot(page, `mobile-${id}`);
      return noOverflow();
    });
  }
  check('no console errors, page errors or failed requests', problems.length === 0, problems.slice(0, 3).join(' | '));
  await close();
}

// ════════════════ 4. Fallbacks ════════════════
suite('Fallbacks');
{
  const { page, problems, close } = await open('?webgl=off');
  await attempt('without WebGL: floor plan replaces the 3D shop and opens areas', async () => {
    if ((await page.locator('canvas').count()) !== 0) return 'canvas present';
    await jump(page, 'explore');
    await page.getByRole('button', { name: 'Open Cashier' }).click();
    const ok = (await panelLabel(page)) === 'Cashier: Transaction Management';
    await shot(page, 'fallback-floor-plan');
    return ok;
  });
  check('without WebGL: no errors', problems.length === 0, problems.slice(0, 3).join(' | '));
  await close();

  const reduced = await open('?webgl=force&dpr=0.4', { reducedMotion: 'reduce' });
  await attempt('reduced motion: the hero button jumps straight to the shop', async () => {
    await reduced.page.getByRole('button', { name: 'Explore the Experience' }).click();
    await areaList(reduced.page).locator('button').first().waitFor({ state: 'visible', timeout: 8000 });
    await areaList(reduced.page).getByRole('button', { name: 'Analytics room' }).click();
    return (await panelLabel(reduced.page)) === 'Analytics room: Reporting & Analytics';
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
