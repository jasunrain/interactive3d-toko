'use client';
import { useMemo } from 'react';
import { presetRange, products, restockInputs, summarize } from '@/data/demo';
import { rankSAW } from '@/config/restock';
import { site } from '@/config/site';
import { fmt } from '@/lib/format';

const DAYS = 14;

/**
 * Ringkasan laporan di panel ruang analitik: tiga angka utama, pendapatan harian
 * dua minggu terakhir, dan tiga produk teratas dari ranking restock SAW.
 * Semua dihitung dari data demo (src/data/demo.ts).
 */
export function MiniReport({ className = '' }: { className?: string }) {
  const data = useMemo(() => {
    const month = summarize(presetRange('30d'), 'all', 'day');
    const days = month.buckets.slice(-DAYS);
    const max = Math.max(...days.map((d) => d.revenue)) || 1;
    const change = month.previous && month.previous.revenue > 0 ? ((month.totals.revenue - month.previous.revenue) / month.previous.revenue) * 100 : null;
    const low = products.filter((p) => p.stock < p.reorder).length;
    const top = rankSAW(restockInputs(month)).slice(0, 3);
    return { month, days, max, change, low, top };
  }, []);

  const best = data.days.reduce((a, b) => (b.revenue > a.revenue ? b : a), data.days[0]);
  const W = 280, H = 84, gap = 3, bw = (W - gap * (DAYS - 1)) / DAYS;

  return (
    <div className={`rounded-md border border-line bg-char-950/60 p-4 ${className}`}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[0.875rem] font-semibold text-cream">30 hari terakhir</p>
        {site.demoContent && <span className="note">Data demo</span>}
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-3">
        <div>
          <dt className="note">Pendapatan</dt>
          <dd className="kpi-num mt-1 text-[1.15rem] text-cream">{fmt.moneyCompact(data.month.totals.revenue)}</dd>
          {data.change !== null && <dd className={`text-[0.75rem] ${data.change >= 0 ? 'text-gold-soft' : 'text-[#f0a0a0]'}`}>{fmt.signedPercent(data.change)}</dd>}
        </div>
        <div>
          <dt className="note">Transaksi</dt>
          <dd className="kpi-num mt-1 text-[1.15rem] text-cream">{fmt.int(data.month.totals.tx)}</dd>
        </div>
        <div>
          <dt className="note">Stok menipis</dt>
          <dd className="kpi-num mt-1 text-[1.15rem] text-cream">{data.low} <span className="text-[0.75rem] font-sans text-cream-mute">produk</span></dd>
        </div>
      </dl>

      <p className="note mt-4">Pendapatan per hari, {DAYS} hari terakhir</p>
      <svg viewBox={`0 0 ${W} ${H + 14}`} className="mt-2 w-full" role="img" aria-label={`Pendapatan harian ${DAYS} hari terakhir. Tertinggi ${fmt.money(best.revenue)} pada ${best.label}.`}>
        {data.days.map((d, i) => {
          const h = Math.max(2, (d.revenue / data.max) * H);
          return (
            <rect key={d.key} x={i * (bw + gap)} y={H - h} width={bw} height={h} rx={1.5} fill={d.key === best.key ? '#a62c3b' : 'rgba(234,223,203,0.55)'}>
              <title>{`${d.label}: ${fmt.money(d.revenue)}`}</title>
            </rect>
          );
        })}
        <line x1={0} x2={W} y1={H + 0.5} y2={H + 0.5} stroke="rgba(234,223,203,0.2)" />
        <text x={0} y={H + 12} fontSize={9} fill="#8b8275">{data.days[0].label}</text>
        <text x={W} y={H + 12} fontSize={9} fill="#8b8275" textAnchor="end">{data.days[DAYS - 1].label}</text>
      </svg>

      <p className="mt-4 text-[0.875rem] font-semibold text-cream">Pesan ulang lebih dulu</p>
      <ol className="mt-2 space-y-1.5">
        {data.top.map((r) => (
          <li key={r.item.id} className="grid grid-cols-[1.25rem_1fr_auto] items-center gap-2 text-[0.875rem]">
            <span className="text-cream-mute">{r.rank}</span>
            <span className="truncate text-cream-dim">{r.item.name}</span>
            <span className="kpi-num text-cream">{r.score.toFixed(2)}</span>
          </li>
        ))}
      </ol>
      <p className="note mt-2">Skor preferensi SAW, dari 0 sampai 1.</p>
    </div>
  );
}
