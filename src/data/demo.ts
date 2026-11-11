/**
 * DEMO DATA for the reporting dashboard.
 *
 * Nothing here is real business data. It is generated from a fixed seed so the
 * same figures appear on every visit, and every dashboard number is calculated
 * from these records at run time (filters genuinely recalculate).
 *
 * To connect real data, keep the shapes exported from this file and replace the
 * generator with API calls; the dashboard components only use `summarize`,
 * `inventory`, `categories` and `transactionsInRange`.
 */

export type CategoryId = 'beef' | 'poultry' | 'lamb' | 'sausages' | 'ready';
export type CategoryFilter = CategoryId | 'all';

export const categories: { id: CategoryId; name: string }[] = [
  { id: 'beef', name: 'Beef' },
  { id: 'poultry', name: 'Poultry' },
  { id: 'lamb', name: 'Lamb & goat' },
  { id: 'sausages', name: 'Sausages & deli' },
  { id: 'ready', name: 'Ready to cook' },
];

export type Product = {
  id: string;
  name: string;
  category: CategoryId;
  /** Selling price per kg. */
  price: number;
  /** Cost per kg, used for inventory valuation. */
  cost: number;
  /** Typical kg sold per day at the start of the series. */
  base: number;
  /** kg on hand at the end of the demo period. */
  stock: number;
  /** kg at which the product should be reordered. */
  reorder: number;
  /** Profit margin in percent. */
  margin: number;
  /** Typical kg of this product on one receipt. */
  basketKg: number;
  /** Share of the kg sold that is lost to shrinkage or damage. */
  shrinkRate: number;
};

const P = (
  id: string, name: string, category: CategoryId, price: number, base: number, stock: number, reorder: number,
  margin: number, basketKg: number, shrinkRate: number,
): Product => ({
  id, name, category, price, cost: Math.round(price * (1 - margin / 100)), base, stock, reorder, margin, basketKg, shrinkRate,
});

export const products: Product[] = [
  P('sirloin', 'Beef sirloin', 'beef', 185_000, 9, 42, 20, 18, 0.8, 0.006),
  P('ribeye', 'Beef ribeye', 'beef', 245_000, 5, 9, 12, 22, 0.6, 0.004),
  P('brisket', 'Beef brisket', 'beef', 150_000, 7, 31, 16, 16, 1.1, 0.012),
  P('mince', 'Minced beef', 'beef', 135_000, 12, 38, 24, 14, 0.7, 0.02),
  P('oxtail', 'Oxtail', 'beef', 175_000, 2.2, 14, 6, 20, 0.9, 0),
  P('whole-chicken', 'Whole chicken', 'poultry', 42_000, 22, 64, 40, 11, 1.4, 0.022),
  P('chicken-breast', 'Chicken breast', 'poultry', 62_000, 14, 18, 26, 15, 0.8, 0.014),
  P('chicken-thigh', 'Chicken thigh', 'poultry', 48_000, 11, 35, 22, 13, 0.9, 0.009),
  P('duck', 'Whole duck', 'poultry', 95_000, 1.6, 12, 5, 19, 1.6, 0),
  P('lamb-chop', 'Lamb chops', 'lamb', 210_000, 3.2, 11, 8, 23, 0.7, 0.005),
  P('lamb-leg', 'Leg of lamb', 'lamb', 185_000, 2.4, 16, 6, 21, 1.5, 0.018),
  P('goat', 'Diced goat', 'lamb', 160_000, 4.1, 7, 9, 17, 0.9, 0.007),
  P('sausage', 'Beef sausages', 'sausages', 110_000, 6.5, 22, 12, 20, 0.5, 0.003),
  P('smoked', 'Smoked beef', 'sausages', 190_000, 1.4, 9, 4, 24, 0.3, 0),
  P('meatballs', 'Beef meatballs', 'sausages', 98_000, 8.5, 27, 16, 16, 0.6, 0.011),
  P('ribs', 'Marinated ribs', 'ready', 165_000, 3.8, 13, 8, 22, 1.0, 0.02),
  P('skewers', 'Satay skewers', 'ready', 120_000, 5.2, 19, 10, 19, 0.5, 0.004),
];

export const staff = ['Staff A', 'Staff B', 'Staff C', 'Staff D'];

/** The demo series ends on this date; presets such as "Last 30 days" count back from it. */
export const DEMO_END = '2026-10-31';
const DAYS = 730;
const MS_DAY = 86_400_000;
const endMs = Date.UTC(2026, 9, 31);

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type CatDay = { revenue: number; qty: number; tx: number; completed: number; pending: number; cancelled: number; stockIn: number; stockOut: number };
export type Day = {
  index: number;
  date: string; // YYYY-MM-DD
  dow: number; // 0 = Sunday
  cat: Record<CategoryId, CatDay>;
  /** kg sold per product, same order as `products`. */
  qty: number[];
  /** Share of the day's transactions handled by each member of staff. */
  staffShare: number[];
};

const WEEKDAY = [1.3, 0.86, 0.9, 0.94, 1.0, 1.14, 1.38];

function build(): Day[] {
  const rand = mulberry32(20261031);
  const days: Day[] = [];
  for (let i = 0; i < DAYS; i++) {
    const ms = endMs - (DAYS - 1 - i) * MS_DAY;
    const d = new Date(ms);
    const dow = d.getUTCDay();
    const trend = 1 + 0.32 * (i / (DAYS - 1));
    const season = 1 + 0.08 * Math.sin((i / 365) * Math.PI * 2 + 1.1);
    const cat = Object.fromEntries(
      categories.map((c) => [c.id, { revenue: 0, qty: 0, tx: 0, completed: 0, pending: 0, cancelled: 0, stockIn: 0, stockOut: 0 }]),
    ) as Record<CategoryId, CatDay>;
    const qty = products.map((p) => {
      const q = Math.round(p.base * WEEKDAY[dow] * trend * season * (0.78 + rand() * 0.44) * 10) / 10;
      const c = cat[p.category];
      c.qty += q;
      c.revenue += Math.round(q * p.price);
      return q;
    });
    for (const c of categories) {
      const day = cat[c.id];
      day.stockOut = Math.round(day.qty * 10) / 10;
      // deliveries arrive on Monday and Thursday
      if (dow === 1 || dow === 4) {
        const avgDaily = products.filter((p) => p.category === c.id).reduce((s, p) => s + p.base, 0) * trend * season;
        day.stockIn = Math.round(avgDaily * 3.5 * (0.92 + rand() * 0.16) * 10) / 10;
      }
      const tx = Math.max(1, Math.round(day.qty / (1.25 + rand() * 0.5)));
      const cancelled = Math.round(tx * (0.015 + rand() * 0.03));
      const pending = i >= DAYS - 3 ? Math.round(tx * (0.04 + rand() * 0.05)) : Math.round(tx * rand() * 0.012);
      day.tx = tx;
      day.cancelled = cancelled;
      day.pending = pending;
      day.completed = tx - cancelled - pending;
    }
    const raw = staff.map((_, s) => 0.6 + rand() * 0.8 + (s === dow % staff.length ? 0.5 : 0));
    const total = raw.reduce((a, b) => a + b, 0);
    days.push({ index: i, date: d.toISOString().slice(0, 10), dow, cat, qty, staffShare: raw.map((r) => r / total) });
  }
  return days;
}

export const days: Day[] = build();
export const firstDate = days[0].date;
export const lastDate = days[days.length - 1].date;

const indexOfDate = (date: string) => {
  const ms = Date.parse(`${date}T00:00:00Z`);
  return Math.round((ms - (endMs - (DAYS - 1) * MS_DAY)) / MS_DAY);
};
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export type RangePreset = '7d' | '30d' | '90d' | '12m' | 'custom';
export type DateRange = { from: string; to: string };

export function presetRange(preset: Exclude<RangePreset, 'custom'>): DateRange {
  const len = { '7d': 7, '30d': 30, '90d': 90, '12m': 365 }[preset];
  return { from: days[DAYS - len].date, to: lastDate };
}

const HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
const HOUR_WEIGHT = [0.06, 0.11, 0.13, 0.11, 0.08, 0.06, 0.05, 0.05, 0.07, 0.11, 0.11, 0.06];
const HOUR_WEIGHT_WEEKEND = [0.05, 0.1, 0.14, 0.14, 0.12, 0.09, 0.06, 0.05, 0.06, 0.08, 0.07, 0.04];

export type Bucket = {
  key: string;
  label: string;
  revenue: number;
  previous: number | null;
  tx: number;
  completed: number;
  pending: number;
  cancelled: number;
  stockIn: number;
  stockOut: number;
};

export type Totals = { revenue: number; qty: number; tx: number; completed: number; pending: number; cancelled: number; stockIn: number; stockOut: number };

export type Summary = {
  range: DateRange;
  lengthDays: number;
  granularity: 'day' | 'week' | 'month';
  totals: Totals;
  /** Same-length period immediately before, or null when the demo series does not reach back that far. */
  previous: Totals | null;
  buckets: Bucket[];
  productTotals: { product: Product; qty: number; revenue: number }[];
  categoryTotals: { id: CategoryId; name: string; revenue: number; qty: number }[];
  staff: { name: string; tx: number; revenue: number }[];
  hourly: { hour: string; tx: number }[];
};

const emptyTotals = (): Totals => ({ revenue: 0, qty: 0, tx: 0, completed: 0, pending: 0, cancelled: 0, stockIn: 0, stockOut: 0 });
const catIds = (filter: CategoryFilter): CategoryId[] => (filter === 'all' ? categories.map((c) => c.id) : [filter]);

function addDay(t: Totals, day: Day, ids: CategoryId[]) {
  for (const id of ids) {
    const c = day.cat[id];
    t.revenue += c.revenue; t.qty += c.qty; t.tx += c.tx; t.completed += c.completed;
    t.pending += c.pending; t.cancelled += c.cancelled; t.stockIn += c.stockIn; t.stockOut += c.stockOut;
  }
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortDate = (iso: string) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;

export function summarize(range: DateRange, filter: CategoryFilter, force?: 'day' | 'month'): Summary {
  let a = clamp(indexOfDate(range.from), 0, DAYS - 1);
  let b = clamp(indexOfDate(range.to), 0, DAYS - 1);
  if (a > b) [a, b] = [b, a];
  const length = b - a + 1;
  const ids = catIds(filter);
  const granularity = force ?? (length <= 31 ? 'day' : length <= 120 ? 'week' : 'month');

  const totals = emptyTotals();
  const bucketMap = new Map<string, Bucket>();
  const productQty = products.map(() => 0);
  const staffTotals = staff.map((name) => ({ name, tx: 0, revenue: 0 }));
  const hourly = HOURS.map((h) => ({ hour: `${String(h).padStart(2, '0')}:00`, tx: 0 }));
  const hasPrevious = a - length >= 0;

  for (let i = a; i <= b; i++) {
    const day = days[i];
    addDay(totals, day, ids);
    const offset = i - a;
    const key = granularity === 'day' ? day.date : granularity === 'week' ? `w${Math.floor(offset / 7)}` : day.date.slice(0, 7);
    let bucket = bucketMap.get(key);
    if (!bucket) {
      const label =
        granularity === 'day' ? shortDate(day.date)
        : granularity === 'week' ? shortDate(day.date)
        : `${MONTHS[Number(day.date.slice(5, 7)) - 1]} ${day.date.slice(2, 4)}`;
      bucket = { key, label, revenue: 0, previous: hasPrevious ? 0 : null, tx: 0, completed: 0, pending: 0, cancelled: 0, stockIn: 0, stockOut: 0 };
      bucketMap.set(key, bucket);
    }
    const dayTotals = emptyTotals();
    addDay(dayTotals, day, ids);
    bucket.revenue += dayTotals.revenue; bucket.tx += dayTotals.tx; bucket.completed += dayTotals.completed;
    bucket.pending += dayTotals.pending; bucket.cancelled += dayTotals.cancelled;
    bucket.stockIn += dayTotals.stockIn; bucket.stockOut += dayTotals.stockOut;
    if (hasPrevious) {
      const prev = emptyTotals();
      addDay(prev, days[i - length], ids);
      bucket.previous = (bucket.previous ?? 0) + prev.revenue;
    }
    products.forEach((p, pi) => {
      if (ids.includes(p.category)) productQty[pi] += day.qty[pi];
    });
    day.staffShare.forEach((share, s) => {
      staffTotals[s].tx += dayTotals.tx * share;
      staffTotals[s].revenue += dayTotals.revenue * share;
    });
    const weights = day.dow === 0 || day.dow === 6 ? HOUR_WEIGHT_WEEKEND : HOUR_WEIGHT;
    weights.forEach((w, h) => { hourly[h].tx += dayTotals.tx * w; });
  }

  let previous: Totals | null = null;
  if (hasPrevious) {
    previous = emptyTotals();
    for (let i = a - length; i < a; i++) addDay(previous, days[i], ids);
  }

  const round1 = (n: number) => Math.round(n * 10) / 10;
  totals.qty = round1(totals.qty); totals.stockIn = round1(totals.stockIn); totals.stockOut = round1(totals.stockOut);

  return {
    range: { from: days[a].date, to: days[b].date },
    lengthDays: length,
    granularity,
    totals,
    previous,
    buckets: [...bucketMap.values()].map((bk) => ({ ...bk, stockIn: round1(bk.stockIn), stockOut: round1(bk.stockOut) })),
    productTotals: products
      .map((product, pi) => ({ product, qty: round1(productQty[pi]), revenue: Math.round(productQty[pi] * product.price) }))
      .filter((r) => ids.includes(r.product.category))
      .sort((x, y) => y.revenue - x.revenue),
    categoryTotals: categories.map((c) => {
      const t = emptyTotals();
      for (let i = a; i <= b; i++) addDay(t, days[i], [c.id]);
      return { id: c.id, name: c.name, revenue: t.revenue, qty: round1(t.qty) };
    }),
    staff: staffTotals.map((s) => ({ name: s.name, tx: Math.round(s.tx), revenue: Math.round(s.revenue) })).sort((x, y) => y.revenue - x.revenue),
    hourly: hourly.map((h) => ({ hour: h.hour, tx: Math.round(h.tx) })),
  };
}

/** Stock on hand at the end of the demo period. Not affected by the date filter. */
export function inventory(filter: CategoryFilter) {
  const ids = catIds(filter);
  const rows = products
    .filter((p) => ids.includes(p.category))
    .map((p) => ({ product: p, stock: p.stock, reorder: p.reorder, low: p.stock < p.reorder, value: p.stock * p.cost }))
    .sort((x, y) => x.stock / x.reorder - y.stock / y.reorder);
  return {
    rows,
    totalKg: rows.reduce((s, r) => s + r.stock, 0),
    lowCount: rows.filter((r) => r.low).length,
    valuation: rows.reduce((s, r) => s + r.value, 0),
  };
}

export type Transaction = {
  id: string;
  date: string;
  time: string;
  category: CategoryId;
  items: number;
  total: number;
  status: 'completed' | 'pending' | 'cancelled';
  staff: string;
};

/** A handful of sample transaction rows per day, generated on demand for the selected range. */
export function transactionsInRange(range: DateRange, filter: CategoryFilter, limit = 8): { rows: Transaction[]; total: number } {
  const s = summarize(range, filter);
  const ids = catIds(filter);
  const a = indexOfDate(s.range.from);
  const b = indexOfDate(s.range.to);
  const rows: Transaction[] = [];
  for (let i = b; i >= a && rows.length < limit; i--) {
    const rand = mulberry32(9000 + i);
    const day = days[i];
    const list: Transaction[] = [];
    for (let n = 0; n < 6; n++) {
      const product = products[Math.floor(rand() * products.length)];
      const hour = 7 + Math.floor(rand() * 12);
      const minute = Math.floor(rand() * 60);
      const kg = 0.4 + rand() * 2.4;
      const r = rand();
      const status: Transaction['status'] = i >= DAYS - 2 && r > 0.82 ? 'pending' : r < 0.07 ? 'cancelled' : 'completed';
      list.push({
        id: `TRX-${day.date.replace(/-/g, '').slice(2)}-${String(100 + Math.floor(rand() * 400))}`,
        date: day.date,
        time: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
        category: product.category,
        items: 1 + Math.floor(rand() * 4),
        total: Math.round((kg * product.price) / 500) * 500,
        status,
        staff: staff[Math.floor(rand() * staff.length)],
      });
    }
    list.sort((x, y) => (x.time < y.time ? 1 : -1));
    for (const t of list) if (ids.includes(t.category) && rows.length < limit) rows.push(t);
  }
  return { rows, total: s.totals.tx };
}

export const categoryName = (id: CategoryId) => categories.find((c) => c.id === id)!.name;
export const formatRangeDate = (iso: string) => `${shortDate(iso)} ${iso.slice(0, 4)}`;

/**
 * Inputs for the restock ranking (src/config/restock.ts): one row per product with
 * the five criteria of the SAW study. Volumes are converted to a 30-day basis so
 * the study's monthly rating scales apply whatever period is selected.
 */
export function restockInputs(summary: Summary) {
  const perMonth = 30 / summary.lengthDays;
  return summary.productTotals.map(({ product, qty, revenue }) => ({
    item: product,
    values: {
      C1: Math.round(qty * perMonth * 10) / 10,
      C2: Math.round(revenue * perMonth),
      C3: product.margin,
      C4: Math.round((qty / product.basketKg) * perMonth),
      C5: Math.round(qty * product.shrinkRate * perMonth * 10) / 10,
    },
  }));
}
