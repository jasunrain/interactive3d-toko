'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { fmt } from '@/lib/format';
import { AlertIcon, CheckIcon, ClockIcon, CrossIcon, DropIcon, UpIcon } from '@/components/ui/icons';

/** Chart tokens, mirrored from .viz-root in globals.css (Recharts needs literal values). */
export const viz = {
  surface: '#191615',
  surface2: '#211d1c',
  text: '#f0e8d9',
  text2: '#bcb19e',
  muted: '#8b8275',
  grid: '#2e2927',
  s1: '#b98a2f',
  s2: '#4f9bd9',
  s3: '#d1596c',
  neutral: '#7d766c',
  good: '#0ca30c',
  warning: '#fab219',
  critical: '#d03b3b',
};

export const axisTick = { fill: viz.muted, fontSize: 12 };
export const animate = () => !prefersReducedMotion();

/** Number that counts to its value: from zero the first time it is seen, then from the previous value. */
export function CountUp({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const state = useRef({ v: 0, seen: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const run = () => {
      if (prefersReducedMotion()) {
        state.current.v = value;
        el.textContent = format(value);
        return;
      }
      gsap.to(state.current, { v: value, duration: 0.9, ease: 'power3.out', overwrite: true, onUpdate: () => { el.textContent = format(state.current.v); } });
    };
    if (state.current.seen) return run();
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        state.current.seen = true;
        io.disconnect();
        run();
      }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [value, format]);
  return <span ref={ref}>{format(0)}</span>;
}

export function Delta({ change, goodWhen = 'up', label }: { change: number | null; goodWhen?: 'up' | 'down' | 'neutral'; label: string }) {
  if (change === null) return <p className="note mt-2">No earlier period to compare</p>;
  const up = change >= 0;
  const good = goodWhen === 'neutral' ? null : (goodWhen === 'up') === up;
  const color = good === null ? viz.muted : good ? viz.good : viz.critical;
  const sign = change > 0 ? '+' : change < 0 ? '−' : '';
  return (
    <p className="mt-2 flex items-center gap-1.5 text-[0.8125rem] text-[var(--text-secondary)]">
      <span style={{ color }} className="inline-flex">{up ? <UpIcon width={14} height={14} strokeWidth={2.4} /> : <DropIcon width={14} height={14} strokeWidth={2.4} />}</span>
      <span>{sign}{fmt.dec1(Math.abs(change))}% {label}</span>
    </p>
  );
}

export function Kpi({ label, children, foot }: { label: string; children: ReactNode; foot?: ReactNode }) {
  return (
    <div className="card p-5">
      <p className="text-[0.8125rem] font-medium text-[var(--text-secondary)]">{label}</p>
      <p className="kpi-num mt-2 text-[clamp(1.6rem,2.3vw,2.15rem)] leading-none text-[var(--text-primary)]">{children}</p>
      {foot}
    </div>
  );
}

export type Column<T> = { key: string; label: string; num?: boolean; cell: (row: T) => ReactNode };
export type LegendItem = { key: string; label: string; color: string; icon?: ReactNode };

export function DataTable<T>({ columns, rows, caption }: { columns: Column<T>[]; rows: T[]; caption: string }) {
  return (
    <div className="max-h-[21rem] overflow-auto">
      <table className="tbl">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>{columns.map((c) => <th key={c.key} scope="col" className={c.num ? 'num' : ''}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>{columns.map((c, ci) => <td key={c.key} className={`${c.num ? 'num' : ''} ${ci === 0 ? 'strong' : ''}`}>{c.cell(row)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Card around a chart: title, an interactive legend (click to hide or show a
 * series) and a chart/table switch so every chart also has a table view.
 */
export function ChartCard<T>({
  title, sub, legend, hidden, onToggle, table, children, controls, className = '',
}: {
  title: string;
  sub?: string;
  legend?: LegendItem[];
  hidden?: Set<string>;
  onToggle?: (key: string) => void;
  table?: { columns: Column<T>[]; rows: T[] };
  children: ReactNode;
  controls?: ReactNode;
  className?: string;
}) {
  const [asTable, setAsTable] = useState(false);
  return (
    <section className={`card flex flex-col p-5 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div>
          <h3 className="font-sans text-[1rem] font-semibold tracking-normal text-[var(--text-primary)]">{title}</h3>
          {sub && <p className="note mt-0.5">{sub}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {controls}
          {table && (
            <div className="seg" role="group" aria-label={`${title}: view`}>
              <button type="button" aria-pressed={!asTable} onClick={() => setAsTable(false)} className="!min-h-8 !px-2.5 !text-[0.8125rem]">Chart</button>
              <button type="button" aria-pressed={asTable} onClick={() => setAsTable(true)} className="!min-h-8 !px-2.5 !text-[0.8125rem]">Table</button>
            </div>
          )}
        </div>
      </div>
      {legend && legend.length > 1 && !asTable && (
        <div className="mt-3 flex flex-wrap gap-x-1 gap-y-1" role="group" aria-label={`${title}: series`}>
          {legend.map((item) => {
            const off = hidden?.has(item.key);
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={!off}
                onClick={() => onToggle?.(item.key)}
                title={off ? `Show ${item.label}` : `Hide ${item.label}`}
                className={`flex min-h-8 items-center gap-2 rounded-sm px-2 text-[0.8125rem] transition-opacity hover:bg-white/5 ${off ? 'opacity-40' : ''}`}
              >
                {item.icon ? <span style={{ color: item.color }} className="inline-flex">{item.icon}</span> : <span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: item.color }} />}
                <span className={`text-[var(--text-secondary)] ${off ? 'line-through' : ''}`}>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
      <div className="mt-4 min-h-0 flex-1">{asTable && table ? <DataTable columns={table.columns} rows={table.rows} caption={title} /> : children}</div>
    </section>
  );
}

/** Keeps at least one series visible. */
export function useSeriesToggle(keys: string[]) {
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const toggle = (key: string) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else if (next.size < keys.length - 1) next.add(key);
      return next;
    });
  return { hidden, toggle };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function ChartTooltip({ active, payload, label, format }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-[10rem] rounded-sm border border-white/10 bg-[#262120] px-3 py-2 text-[0.8125rem] shadow-[0_12px_30px_rgba(0,0,0,0.5)]">
      <p className="mb-1 font-semibold text-[#f0e8d9]">{label}</p>
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      {payload.map((p: any) => (
        <p key={p.dataKey} className="flex items-center gap-2 text-[#bcb19e]">
          <span className="h-2 w-2 rounded-[2px]" style={{ background: p.color ?? p.fill }} />
          <span>{p.name}</span>
          <span className="ml-auto pl-4 tabular-nums text-[#f0e8d9]">{format ? format(p.value, p.dataKey) : p.value}</span>
        </p>
      ))}
    </div>
  );
}

export const statusMeta = {
  completed: { label: 'Completed', color: viz.good, icon: <CheckIcon width={14} height={14} strokeWidth={2.4} /> },
  pending: { label: 'Pending', color: viz.warning, icon: <ClockIcon width={14} height={14} strokeWidth={2} /> },
  cancelled: { label: 'Cancelled', color: viz.critical, icon: <CrossIcon width={14} height={14} strokeWidth={2} /> },
} as const;

export function StatusChip({ status }: { status: keyof typeof statusMeta }) {
  const meta = statusMeta[status];
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[var(--text-secondary)]">
      <span style={{ color: meta.color }} className="inline-flex">{meta.icon}</span>
      {meta.label}
    </span>
  );
}

export function LowChip({ low }: { low: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[var(--text-secondary)]">
      <span style={{ color: low ? viz.warning : viz.good }} className="inline-flex">
        {low ? <AlertIcon width={14} height={14} strokeWidth={2} /> : <CheckIcon width={14} height={14} strokeWidth={2.4} />}
      </span>
      {low ? 'Low' : 'In stock'}
    </span>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="grid h-40 place-items-center text-center text-[0.875rem] text-[var(--text-muted)]">{children}</p>;
}
