import type { MockKind } from '@/config/features';
import { products, categoryName, presetRange, restockInputs, summarize } from '@/data/demo';
import { criteria, rankSAW } from '@/config/restock';
import { fmt } from '@/lib/format';

/**
 * Illustrative UI mockups, drawn in HTML so they stay sharp at any size.
 * They stand in for real screenshots: add `screenshots` to a feature in
 * src/config/features.ts and the site shows those instead.
 */
const titles: Record<MockKind, string> = {
  products: 'Products',
  pos: 'New transaction',
  inventory: 'Stock levels',
  restock: 'Restock priority',
  customers: 'Customers',
  admin: 'Roles and permissions',
  reports: 'Reports',
};

function Body({ kind }: { kind: MockKind }) {
  if (kind === 'products') {
    const rows = [products[0], products[1], products[5], products[9], products[12]];
    return (
      <div>
        <div className="mock-row mock-head" style={{ gridTemplateColumns: '1.6fr 1fr 1fr auto' }}>
          <span>Product</span><span>Category</span><span className="mock-num">Price per kg</span><span>Status</span>
        </div>
        {rows.map((p, i) => (
          <div key={p.id} className="mock-row" style={{ gridTemplateColumns: '1.6fr 1fr 1fr auto' }}>
            <strong>{p.name}</strong>
            <span>{categoryName(p.category)}</span>
            <span className="mock-num">{fmt.money(p.price)}</span>
            <span className="mock-pill">{i === 3 ? 'Hidden' : 'Available'}</span>
          </div>
        ))}
      </div>
    );
  }
  if (kind === 'pos') {
    const lines = [{ p: products[0], kg: 0.8 }, { p: products[6], kg: 1.2 }, { p: products[12], kg: 0.5 }];
    const total = lines.reduce((s, l) => s + l.p.price * l.kg, 0);
    return (
      <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
        <div>
          {lines.map((l) => (
            <div key={l.p.id} className="mock-row" style={{ gridTemplateColumns: '1fr auto auto' }}>
              <strong>{l.p.name}</strong>
              <span>{fmt.dec1(l.kg)} kg</span>
              <span className="mock-num">{fmt.money(l.p.price * l.kg)}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col justify-between rounded bg-[#2a2321] p-3 text-[#eadfcb]">
          <div>
            <div className="text-[0.6875rem] opacity-70">Total</div>
            <div className="font-display text-[1.5rem] leading-tight">{fmt.money(total)}</div>
          </div>
          <div className="mt-3 rounded-sm bg-[#7a1c29] px-3 py-2 text-center font-semibold">Complete sale</div>
        </div>
      </div>
    );
  }
  if (kind === 'inventory') {
    const rows = [products[1], products[6], products[11], products[0], products[5]];
    return (
      <div>
        {rows.map((p) => {
          const low = p.stock < p.reorder;
          const max = Math.max(p.stock, p.reorder) * 1.5;
          return (
            <div key={p.id} className="mock-row" style={{ gridTemplateColumns: '1.2fr 1.6fr auto' }}>
              <strong>{p.name}</strong>
              <div className="relative h-2 rounded-full bg-[#2a2321]/10">
                <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${(p.stock / max) * 100}%`, background: low ? '#7a1c29' : '#2a2321' }} />
                <div className="absolute -inset-y-1 w-px bg-[#2a2321]/60" style={{ left: `${(p.reorder / max) * 100}%` }} />
              </div>
              <span className={`mock-pill ${low ? 'mock-pill-warn' : ''}`}>{fmt.kg(p.stock)}{low ? ', low' : ''}</span>
            </div>
          );
        })}
      </div>
    );
  }
  if (kind === 'restock') {
    const ranked = rankSAW(restockInputs(summarize(presetRange('30d'), 'all'))).slice(0, 5);
    const cols = { gridTemplateColumns: '1.4rem 1.5fr 2fr 2.6rem' };
    return (
      <div>
        <p className="mb-2 flex flex-wrap gap-x-3 gap-y-1 text-[0.6875rem] font-semibold text-[#7a6f66]">
          {criteria.map((c) => <span key={c.id}>{c.short} {c.weight}%</span>)}
        </p>
        <div className="mock-row mock-head" style={cols}>
          <span>#</span><span>Product</span><span>Preference score</span><span className="mock-num">V</span>
        </div>
        {ranked.map((r) => (
          <div key={r.item.id} className="mock-row" style={cols}>
            <span className="text-[#7a6f66]">{r.rank}</span>
            <strong>{r.item.name}</strong>
            <span className="block h-2 rounded-sm bg-[#2a2321]/10" aria-hidden>
              <span className="block h-2 rounded-sm" style={{ width: `${r.score * 100}%`, background: r.rank === 1 ? '#7a1c29' : '#2a2321' }} />
            </span>
            <span className="mock-num">{r.score.toFixed(2)}</span>
          </div>
        ))}
      </div>
    );
  }
  if (kind === 'customers') {
    const rows = [['Customer 0142', 'Weekly order', '12 visits'], ['Customer 0087', 'Restaurant account', '31 visits'], ['Customer 0203', 'No notes', '3 visits'], ['Customer 0019', 'Prefers lean cuts', '18 visits']];
    return (
      <div>
        <div className="mock-row mock-head" style={{ gridTemplateColumns: '1.2fr 1.4fr auto' }}>
          <span>Customer</span><span>Note</span><span>History</span>
        </div>
        {rows.map((r) => (
          <div key={r[0]} className="mock-row" style={{ gridTemplateColumns: '1.2fr 1.4fr auto' }}>
            <strong>{r[0]}</strong><span>{r[1]}</span><span className="mock-pill">{r[2]}</span>
          </div>
        ))}
      </div>
    );
  }
  if (kind === 'admin') {
    const cols = ['Products', 'Sales', 'Stock', 'Reports', 'Users'];
    const roles: [string, boolean[]][] = [
      ['Owner', [true, true, true, true, true]],
      ['Manager', [true, true, true, true, false]],
      ['Cashier', [false, true, false, false, false]],
      ['Butcher', [true, false, true, false, false]],
    ];
    const grid = { gridTemplateColumns: '1.2fr repeat(5, 1fr)' };
    return (
      <div>
        <div className="mock-row mock-head" style={grid}>
          <span>Role</span>{cols.map((c) => <span key={c} className="text-center">{c}</span>)}
        </div>
        {roles.map(([role, perms]) => (
          <div key={role} className="mock-row" style={grid}>
            <strong>{role}</strong>
            {perms.map((ok, i) => (
              <span key={i} className="flex justify-center" aria-label={`${cols[i]}: ${ok ? 'allowed' : 'not allowed'}`}>
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: ok ? '#7a1c29' : 'transparent', boxShadow: ok ? 'none' : 'inset 0 0 0 1px rgba(42,35,33,0.35)' }} />
              </span>
            ))}
          </div>
        ))}
      </div>
    );
  }
  const bars = [38, 52, 44, 61, 57, 72, 66, 80, 74, 91, 84, 96];
  return (
    <div>
      <div className="grid grid-cols-3 gap-3">
        {['Sales', 'Transactions', 'Low stock'].map((label, i) => (
          <div key={label} className="rounded bg-[#2a2321]/[0.06] p-2.5">
            <div className="text-[0.6875rem] text-[#7a6f66]">{label}</div>
            <div className="mt-1.5 h-2.5 rounded-sm bg-[#2a2321]" style={{ width: `${[70, 52, 28][i]}%` }} />
          </div>
        ))}
      </div>
      <svg viewBox="0 0 240 70" className="mt-4 w-full" role="img" aria-label="Placeholder bar chart">
        {bars.map((b, i) => (
          <rect key={i} x={i * 20 + 4} y={66 - b * 0.62} width="11" height={b * 0.62} rx="2" fill={i === 9 ? '#7a1c29' : '#2a2321'} opacity={i === 9 ? 1 : 0.8} />
        ))}
        <line x1="0" x2="240" y1="67" y2="67" stroke="#2a2321" strokeOpacity="0.3" />
      </svg>
    </div>
  );
}

export function MockScreen({ kind, className = '' }: { kind: MockKind; className?: string }) {
  return (
    <figure className={`mock ${className}`}>
      <figcaption className="mock-bar">
        <span>{titles[kind]}</span>
        <span className="mock-tag">Illustrative mockup</span>
      </figcaption>
      <div className="mock-body">
        <Body kind={kind} />
      </div>
    </figure>
  );
}

/** Real screenshots when a feature has them, the mockup otherwise. */
export function FeatureVisual({ feature, className }: { feature: { name: string; mock: MockKind; screenshots?: { src: string; alt: string }[] }; className?: string }) {
  const shot = feature.screenshots?.[0];
  if (shot) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={shot.src} alt={shot.alt} loading="lazy" className={`w-full rounded-md shadow-[0_40px_90px_rgba(0,0,0,0.5)] ${className ?? ''}`} />;
  }
  return <MockScreen kind={feature.mock} className={className} />;
}
