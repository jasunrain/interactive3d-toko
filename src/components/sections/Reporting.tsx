'use client';
import { useMemo, useState } from 'react';
import { site } from '@/config/site';
import { categories, firstDate, lastDate, presetRange, summarize, formatRangeDate, type CategoryFilter, type DateRange, type RangePreset } from '@/data/demo';
import { Heading } from '@/components/ui/Heading';
import { InventoryPanel, OperationsPanel, ProductsPanel, RestockPanel, SalesPanel, TransactionsPanel, type PanelProps } from '@/components/reporting/panels';

const reports = [
  { id: 'sales', label: 'Sales performance', Panel: SalesPanel },
  { id: 'inventory', label: 'Inventory monitoring', Panel: InventoryPanel },
  { id: 'products', label: 'Product analytics', Panel: ProductsPanel },
  { id: 'transactions', label: 'Transaction reporting', Panel: TransactionsPanel },
  { id: 'operations', label: 'Operational analytics', Panel: OperationsPanel },
  { id: 'restock', label: 'Restock priority', Panel: RestockPanel },
] as const;

const presets: { id: Exclude<RangePreset, 'custom'>; label: string }[] = [
  { id: '7d', label: '7 days' },
  { id: '30d', label: '30 days' },
  { id: '90d', label: '90 days' },
  { id: '12m', label: '12 months' },
];

/** Reporting and analytics: a control room where every figure recalculates from the demo records. */
export default function Reporting() {
  const [report, setReport] = useState<(typeof reports)[number]['id']>('sales');
  const [preset, setPreset] = useState<RangePreset>('30d');
  const [range, setRange] = useState<DateRange>(() => presetRange('30d'));
  const [category, setCategory] = useState<CategoryFilter>('all');

  const summary = useMemo(() => summarize(range, category), [range, category]);
  const props: PanelProps = { summary, range: summary.range, category };
  const Panel = reports.find((r) => r.id === report)!.Panel;

  const pick = (id: Exclude<RangePreset, 'custom'>) => {
    setPreset(id);
    setRange(presetRange(id));
  };
  const setDate = (key: keyof DateRange, value: string) => {
    if (!value) return;
    setPreset('custom');
    setRange((r) => ({ ...r, [key]: value }));
  };

  return (
    <section aria-label={site.reporting.title} className="viz-root relative bg-char-950">
      {/* a faint grid and a line of light along the top edge: the room, not decoration on the data */}
      <div aria-hidden className="absolute inset-0 opacity-[0.5]" style={{ backgroundImage: 'linear-gradient(rgba(234,223,203,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(234,223,203,0.035) 1px, transparent 1px)', backgroundSize: '64px 64px', maskImage: 'linear-gradient(to bottom, black, transparent 70%)' }} />
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent" />

      <div className="shell relative py-[clamp(5rem,12vh,8.5rem)]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Heading title={site.reporting.title} intro={site.reporting.intro} />
          {site.demoContent && (
            <p className="flex items-center gap-3 text-[0.875rem] text-cream-dim">
              <span className="sample !bg-burgundy-bright !text-cream !px-2.5 !py-1.5 !text-[0.8125rem]">Demo data</span>
              <span>Generated sample records, {formatRangeDate(firstDate)} to {formatRangeDate(lastDate)}</span>
            </p>
          )}
        </div>

        {/* filters: one row above the charts */}
        <div className="card mt-10 flex flex-wrap items-end gap-x-8 gap-y-4 p-4">
          <fieldset className="min-w-0">
            <legend className="note mb-1.5">Period</legend>
            <div className="flex flex-wrap items-center gap-2">
              <div className="seg" role="group" aria-label="Period presets">
                {presets.map((p) => (
                  <button key={p.id} type="button" aria-pressed={preset === p.id} onClick={() => pick(p.id)}>{p.label}</button>
                ))}
              </div>
              <label className="sr-only" htmlFor="rep-from">From date</label>
              <input id="rep-from" type="date" className="field" value={range.from} min={firstDate} max={lastDate} onChange={(e) => setDate('from', e.target.value)} />
              <span className="note">to</span>
              <label className="sr-only" htmlFor="rep-to">To date</label>
              <input id="rep-to" type="date" className="field" value={range.to} min={firstDate} max={lastDate} onChange={(e) => setDate('to', e.target.value)} />
            </div>
          </fieldset>
          <fieldset className="min-w-0 max-w-full">
            <legend className="note mb-1.5">Category</legend>
            <div className="max-w-full overflow-x-auto [scrollbar-width:none]">
              <div className="seg" role="group" aria-label="Product category">
                <button type="button" aria-pressed={category === 'all'} onClick={() => setCategory('all')}>All</button>
                {categories.map((c) => (
                  <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>{c.name}</button>
                ))}
              </div>
            </div>
          </fieldset>
          <p className="note ml-auto self-center" aria-live="polite">
            {formatRangeDate(summary.range.from)} to {formatRangeDate(summary.range.to)}, {summary.lengthDays} days
          </p>
        </div>

        {/* report tabs */}
        <div role="tablist" aria-label="Reports" className="mt-8 flex gap-x-7 overflow-x-auto border-b border-line [scrollbar-width:none]">
          {reports.map((r) => (
            <button
              key={r.id}
              role="tab"
              type="button"
              id={`tab-${r.id}`}
              aria-selected={report === r.id}
              aria-controls="report-panel"
              onClick={() => setReport(r.id)}
              className={`-mb-px shrink-0 border-b-2 pb-3 pt-1 font-display text-[1.2rem] leading-tight transition-colors ${report === r.id ? 'border-gold-soft text-cream' : 'border-transparent text-cream-mute hover:text-cream'}`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div id="report-panel" role="tabpanel" aria-labelledby={`tab-${report}`} className="mt-6">
          <Panel key={report} {...props} />
        </div>
      </div>
    </section>
  );
}
