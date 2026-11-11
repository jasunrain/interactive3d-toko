'use client';
import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { categoryName, inventory, restockInputs, summarize, transactionsInRange, type CategoryFilter, type DateRange, type Summary } from '@/data/demo';
import { criteria, documentedWeights, rankSAW, restockSource, type Criterion, type CriterionId } from '@/config/restock';
import { fmt } from '@/lib/format';
import { DropIcon, UpIcon } from '@/components/ui/icons';
import { animate, axisTick, ChartCard, ChartTooltip, CountUp, DataTable, Delta, Empty, Kpi, LowChip, StatusChip, statusMeta, useSeriesToggle, viz, type Column } from './parts';

export type PanelProps = { summary: Summary; range: DateRange; category: CategoryFilter };

const pct = (cur: number, prev: number | undefined | null) => (prev ? ((cur - prev) / prev) * 100 : null);
const unit = { day: 'day', week: 'week', month: 'month' } as const;
const grid = <CartesianGrid vertical={false} stroke={viz.grid} />;
const yAxis = (formatter: (n: number) => string, width = 52) => (
  <YAxis tick={axisTick} tickFormatter={formatter} axisLine={false} tickLine={false} width={width} />
);
const xAxis = (
  <XAxis dataKey="label" tick={axisTick} axisLine={{ stroke: viz.grid }} tickLine={false} interval="preserveStartEnd" minTickGap={28} />
);
const cursorBar = { fill: 'rgba(240,232,217,0.06)' };
const cursorLine = { stroke: viz.muted, strokeWidth: 1 };

/* ───────────────────────── 1. Sales performance ───────────────────────── */
export function SalesPanel({ summary, range, category }: PanelProps) {
  const { totals, previous, buckets, granularity, lengthDays } = summary;
  const { hidden, toggle } = useSeriesToggle(['revenue', 'previous']);
  const [by, setBy] = useState<'day' | 'month'>('day');
  const txBuckets = useMemo(() => summarize(range, category, by).buckets, [range, category, by]);
  const growth = pct(totals.revenue, previous?.revenue);
  const compare = `vs previous ${lengthDays} days`;
  const hasPrevious = previous !== null;

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 min-[620px]:grid-cols-2 min-[1100px]:grid-cols-4">
        <Kpi label="Total sales" foot={<Delta change={growth} label={compare} />}>
          <span title={fmt.money(totals.revenue)}><CountUp value={totals.revenue} format={fmt.moneyCompact} /></span>
        </Kpi>
        <Kpi label="Transactions" foot={<Delta change={pct(totals.tx, previous?.tx)} label={compare} />}>
          <CountUp value={totals.tx} format={fmt.int} />
        </Kpi>
        <Kpi label="Average sale" foot={<Delta change={pct(totals.revenue / totals.tx, previous ? previous.revenue / previous.tx : null)} label={compare} />}>
          <CountUp value={totals.revenue / totals.tx} format={fmt.money} />
        </Kpi>
        <Kpi label="Sales growth" foot={<p className="note mt-2">{hasPrevious ? `Revenue ${compare}` : 'No earlier period to compare'}</p>}>
          {growth === null ? 'n/a' : (
            <span className="inline-flex items-center gap-2" aria-label={`${growth >= 0 ? 'Up' : 'Down'} ${fmt.percent(Math.abs(growth))}`}>
              <span className="inline-flex" style={{ color: growth >= 0 ? viz.good : viz.critical }}>
                {growth >= 0 ? <UpIcon width={22} height={22} strokeWidth={2.2} /> : <DropIcon width={22} height={22} strokeWidth={2.2} />}
              </span>
              <CountUp value={Math.abs(growth)} format={fmt.percent} />
            </span>
          )}
        </Kpi>
      </div>

      <div className="grid gap-4 min-[1100px]:grid-cols-5">
        <ChartCard
          className="min-[1100px]:col-span-3"
          title="Revenue trend"
          sub={`Revenue per ${unit[granularity]}, in rupiah`}
          legend={hasPrevious ? [{ key: 'revenue', label: 'This period', color: viz.s1 }, { key: 'previous', label: 'Previous period', color: viz.neutral }] : undefined}
          hidden={hidden}
          onToggle={toggle}
          table={{
            rows: buckets,
            columns: [
              { key: 'label', label: granularity === 'week' ? 'Week starting' : granularity === 'day' ? 'Day' : 'Month', cell: (b) => b.label },
              { key: 'revenue', label: 'This period', num: true, cell: (b) => fmt.money(b.revenue) },
              { key: 'previous', label: 'Previous period', num: true, cell: (b) => (b.previous === null ? 'n/a' : fmt.money(b.previous)) },
            ],
          }}
        >
          <ResponsiveContainer width="100%" height={290}>
            <LineChart data={buckets} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
              {grid}
              {xAxis}
              {yAxis(fmt.compact)}
              <Tooltip content={<ChartTooltip format={(v: number) => fmt.money(v)} />} cursor={cursorLine} />
              {hasPrevious && <Line name="Previous period" dataKey="previous" type="monotone" stroke={viz.neutral} strokeWidth={1.5} dot={false} activeDot={{ r: 4, stroke: viz.surface, strokeWidth: 2 }} hide={hidden.has('previous')} isAnimationActive={animate()} animationDuration={900} />}
              <Line name="This period" dataKey="revenue" type="monotone" stroke={viz.s1} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: viz.surface, strokeWidth: 2 }} hide={hidden.has('revenue')} isAnimationActive={animate()} animationDuration={900} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          className="min-[1100px]:col-span-2"
          title="Transactions"
          sub={by === 'day' ? 'Count per day' : 'Count per month'}
          controls={
            <div className="seg" role="group" aria-label="Group transactions by">
              <button type="button" aria-pressed={by === 'day'} onClick={() => setBy('day')} className="!min-h-8 !px-2.5 !text-[0.8125rem]">Daily</button>
              <button type="button" aria-pressed={by === 'month'} onClick={() => setBy('month')} className="!min-h-8 !px-2.5 !text-[0.8125rem]">Monthly</button>
            </div>
          }
          table={{
            rows: txBuckets,
            columns: [
              { key: 'label', label: by === 'day' ? 'Day' : 'Month', cell: (b) => b.label },
              { key: 'tx', label: 'Transactions', num: true, cell: (b) => fmt.int(b.tx) },
            ],
          }}
        >
          <ResponsiveContainer width="100%" height={290}>
            <BarChart data={txBuckets} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barCategoryGap="18%">
              {grid}
              {xAxis}
              {yAxis(fmt.compact, 44)}
              <Tooltip content={<ChartTooltip format={(v: number) => fmt.int(v)} />} cursor={cursorBar} />
              <Bar name="Transactions" dataKey="tx" fill={viz.s1} radius={[4, 4, 0, 0]} maxBarSize={26} isAnimationActive={animate()} animationDuration={700} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

/* ───────────────────────── 2. Inventory monitoring ───────────────────────── */
export function InventoryPanel({ summary, category }: PanelProps) {
  const inv = useMemo(() => inventory(category), [category]);
  const { hidden, toggle } = useSeriesToggle(['stockIn', 'stockOut']);
  const net = summary.totals.stockIn - summary.totals.stockOut;
  type Row = (typeof inv.rows)[number];
  const columns: Column<Row>[] = [
    { key: 'name', label: 'Product', cell: (r) => r.product.name },
    { key: 'cat', label: 'Category', cell: (r) => categoryName(r.product.category) },
    { key: 'stock', label: 'On hand', num: true, cell: (r) => fmt.kg(r.stock) },
    { key: 'reorder', label: 'Reorder at', num: true, cell: (r) => fmt.kg(r.reorder) },
    {
      key: 'level', label: 'Level', cell: (r) => {
        const max = Math.max(r.stock, r.reorder) * 1.4;
        return (
          <span className="relative block h-1.5 w-24 rounded-full bg-white/10" aria-hidden>
            <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${(r.stock / max) * 100}%`, background: viz.text2 }} />
            <span className="absolute -inset-y-1 w-px bg-white/60" style={{ left: `${(r.reorder / max) * 100}%` }} />
          </span>
        );
      },
    },
    { key: 'status', label: 'Status', cell: (r) => <LowChip low={r.low} /> },
    { key: 'value', label: 'Value at cost', num: true, cell: (r) => fmt.money(r.value) },
  ];

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 min-[620px]:grid-cols-2 min-[1100px]:grid-cols-4">
        <Kpi label="Current stock" foot={<p className="note mt-2">On hand at the end of the sample period</p>}>
          <CountUp value={inv.totalKg} format={fmt.kg} />
        </Kpi>
        <Kpi label="Low-stock products" foot={<p className="note mt-2">Below their reorder level, of {inv.rows.length} products</p>}>
          <CountUp value={inv.lowCount} format={fmt.int} />
        </Kpi>
        <Kpi label="Inventory valuation" foot={<p className="note mt-2">Stock on hand at cost</p>}>
          <span title={fmt.money(inv.valuation)}><CountUp value={inv.valuation} format={fmt.moneyCompact} /></span>
        </Kpi>
        <Kpi label="Net stock movement" foot={<p className="note mt-2">Received minus sold in the selected period</p>}>
          <CountUp value={net} format={(n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${fmt.kg(Math.abs(n))}`} />
        </Kpi>
      </div>

      <div className="grid gap-4 min-[1100px]:grid-cols-5">
        <ChartCard
          className="min-[1100px]:col-span-2"
          title="Stock movement"
          sub={`Kilograms per ${unit[summary.granularity]}`}
          legend={[{ key: 'stockIn', label: 'Received', color: viz.s2 }, { key: 'stockOut', label: 'Sold', color: viz.s1 }]}
          hidden={hidden}
          onToggle={toggle}
          table={{
            rows: summary.buckets,
            columns: [
              { key: 'label', label: 'Period', cell: (b) => b.label },
              { key: 'in', label: 'Received', num: true, cell: (b) => fmt.kg(b.stockIn) },
              { key: 'out', label: 'Sold', num: true, cell: (b) => fmt.kg(b.stockOut) },
            ],
          }}
        >
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={summary.buckets} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barGap={2} barCategoryGap="20%">
              {grid}
              {xAxis}
              {yAxis(fmt.compact, 44)}
              <Tooltip content={<ChartTooltip format={(v: number) => fmt.kg(v)} />} cursor={cursorBar} />
              <Bar name="Received" dataKey="stockIn" fill={viz.s2} radius={[4, 4, 0, 0]} maxBarSize={16} hide={hidden.has('stockIn')} isAnimationActive={animate()} animationDuration={700} />
              <Bar name="Sold" dataKey="stockOut" fill={viz.s1} radius={[4, 4, 0, 0]} maxBarSize={16} hide={hidden.has('stockOut')} isAnimationActive={animate()} animationDuration={700} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <section className="card p-5 min-[1100px]:col-span-3">
          <h3 className="font-sans text-[1rem] font-semibold tracking-normal text-[var(--text-primary)]">Current stock by product</h3>
          <p className="note mt-0.5">Lowest relative to reorder level first. The tick on each bar marks the reorder level.</p>
          <div className="mt-3">
            <DataTable columns={columns} rows={inv.rows} caption="Current stock by product" />
          </div>
        </section>
      </div>
    </div>
  );
}

/* ───────────────────────── 3. Product analytics ───────────────────────── */
export function ProductsPanel({ summary, category }: PanelProps) {
  const best = summary.productTotals.slice(0, 6).map((r) => ({ name: r.product.name, revenue: r.revenue, qty: r.qty }));
  const slow = [...summary.productTotals].sort((a, b) => a.qty - b.qty).slice(0, 5);
  const cats = summary.categoryTotals;
  return (
    <div className="grid gap-4 min-[1100px]:grid-cols-2">
      <ChartCard
        title="Best-selling products"
        sub="Top six by revenue in the selected period"
        table={{
          rows: best,
          columns: [
            { key: 'name', label: 'Product', cell: (r) => r.name },
            { key: 'qty', label: 'Sold', num: true, cell: (r) => fmt.kg(r.qty) },
            { key: 'revenue', label: 'Revenue', num: true, cell: (r) => fmt.money(r.revenue) },
          ],
        }}
      >
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={best} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 0 }} barCategoryGap="28%">
            <CartesianGrid horizontal={false} stroke={viz.grid} />
            <XAxis type="number" tick={axisTick} tickFormatter={fmt.compact} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="name" tick={{ fill: viz.text2, fontSize: 12.5 }} axisLine={{ stroke: viz.grid }} tickLine={false} width={118} />
            <Tooltip content={<ChartTooltip format={(v: number) => fmt.money(v)} />} cursor={cursorBar} />
            <Bar name="Revenue" dataKey="revenue" fill={viz.s1} radius={[0, 4, 4, 0]} maxBarSize={18} isAnimationActive={animate()} animationDuration={700} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Category performance"
        sub={category === 'all' ? 'Revenue by category, in rupiah' : `Revenue by category. ${categoryName(category)} is highlighted.`}
        table={{
          rows: cats,
          columns: [
            { key: 'name', label: 'Category', cell: (r) => r.name },
            { key: 'qty', label: 'Sold', num: true, cell: (r) => fmt.kg(r.qty) },
            { key: 'revenue', label: 'Revenue', num: true, cell: (r) => fmt.money(r.revenue) },
          ],
        }}
      >
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={cats} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barCategoryGap="30%">
            {grid}
            <XAxis dataKey="name" tick={axisTick} axisLine={{ stroke: viz.grid }} tickLine={false} interval={0} tickFormatter={(v: string) => (v.length > 12 ? `${v.slice(0, 11)}…` : v)} />
            {yAxis(fmt.compact)}
            <Tooltip content={<ChartTooltip format={(v: number) => fmt.money(v)} />} cursor={cursorBar} />
            <Bar name="Revenue" dataKey="revenue" radius={[4, 4, 0, 0]} maxBarSize={44} isAnimationActive={animate()} animationDuration={700}>
              {cats.map((c) => <Cell key={c.id} fill={category === 'all' || category === c.id ? viz.s1 : '#4a4440'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <section className="card p-5 min-[1100px]:col-span-2">
        <h3 className="font-sans text-[1rem] font-semibold tracking-normal text-[var(--text-primary)]">Slow-moving products</h3>
        <p className="note mt-0.5">The five products with the least sold in the selected period.</p>
        <div className="mt-3">
          <DataTable
            caption="Slow-moving products"
            rows={slow}
            columns={[
              { key: 'name', label: 'Product', cell: (r) => r.product.name },
              { key: 'cat', label: 'Category', cell: (r) => categoryName(r.product.category) },
              { key: 'qty', label: 'Sold', num: true, cell: (r) => fmt.kg(r.qty) },
              { key: 'day', label: 'Per day', num: true, cell: (r) => fmt.kg(r.qty / summary.lengthDays) },
              { key: 'revenue', label: 'Revenue', num: true, cell: (r) => fmt.money(r.revenue) },
            ]}
          />
        </div>
      </section>
    </div>
  );
}

/* ───────────────────────── 4. Transaction reporting ───────────────────────── */
export function TransactionsPanel({ summary, range, category }: PanelProps) {
  const { totals, buckets, granularity } = summary;
  const { hidden, toggle } = useSeriesToggle(['completed', 'pending', 'cancelled']);
  const history = useMemo(() => transactionsInRange(range, category, 8), [range, category]);
  const keys = ['completed', 'pending', 'cancelled'] as const;
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 min-[620px]:grid-cols-2 min-[1100px]:grid-cols-4">
        {keys.map((k) => (
          <Kpi key={k} label={`${statusMeta[k].label} transactions`} foot={<p className="note mt-2">{fmt.percent((totals[k] / totals.tx) * 100)} of all transactions</p>}>
            <span className="inline-flex items-center gap-2.5">
              <span style={{ color: statusMeta[k].color }} className="inline-flex scale-125">{statusMeta[k].icon}</span>
              <CountUp value={totals[k]} format={fmt.int} />
            </span>
          </Kpi>
        ))}
        <Kpi label="All transactions" foot={<p className="note mt-2">In the selected period</p>}>
          <CountUp value={totals.tx} format={fmt.int} />
        </Kpi>
      </div>

      <div className="grid gap-4 min-[1100px]:grid-cols-5">
        <ChartCard
          className="min-[1100px]:col-span-2"
          title="Transactions by status"
          sub={`Count per ${unit[granularity]}`}
          legend={keys.map((k) => ({ key: k, label: statusMeta[k].label, color: statusMeta[k].color, icon: statusMeta[k].icon }))}
          hidden={hidden}
          onToggle={toggle}
          table={{
            rows: buckets,
            columns: [
              { key: 'label', label: 'Period', cell: (b) => b.label },
              ...keys.map((k) => ({ key: k, label: statusMeta[k].label, num: true, cell: (b: (typeof buckets)[number]) => fmt.int(b[k]) })),
            ],
          }}
        >
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={buckets} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barCategoryGap="18%">
              {grid}
              {xAxis}
              {yAxis(fmt.compact, 44)}
              <Tooltip content={<ChartTooltip format={(v: number) => fmt.int(v)} />} cursor={cursorBar} />
              {keys.map((k, i) => (
                <Bar key={k} name={statusMeta[k].label} dataKey={k} stackId="status" fill={statusMeta[k].color} stroke={viz.surface} strokeWidth={1.5} radius={i === keys.length - 1 ? [4, 4, 0, 0] : 0} maxBarSize={26} hide={hidden.has(k)} isAnimationActive={animate()} animationDuration={700} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <section className="card p-5 min-[1100px]:col-span-3">
          <h3 className="font-sans text-[1rem] font-semibold tracking-normal text-[var(--text-primary)]">Transaction history</h3>
          <p className="note mt-0.5">Latest {history.rows.length} sample rows of {fmt.int(history.total)} transactions in the period.</p>
          <div className="mt-3">
            {history.rows.length === 0 ? (
              <Empty>No transactions in this period for this category. Widen the dates or choose all categories.</Empty>
            ) : (
              <DataTable
                caption="Transaction history"
                rows={history.rows}
                columns={[
                  { key: 'id', label: 'Reference', cell: (t) => t.id },
                  { key: 'date', label: 'Date', cell: (t) => `${t.date.slice(8, 10)}/${t.date.slice(5, 7)} ${t.time}` },
                  { key: 'cat', label: 'Category', cell: (t) => categoryName(t.category) },
                  { key: 'items', label: 'Items', num: true, cell: (t) => t.items },
                  { key: 'total', label: 'Total', num: true, cell: (t) => fmt.money(t.total) },
                  { key: 'staff', label: 'Served by', cell: (t) => t.staff },
                  { key: 'status', label: 'Status', cell: (t) => <StatusChip status={t.status} /> },
                ]}
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

/* ───────────────────────── 5. Operational analytics ───────────────────────── */
export function OperationsPanel({ summary }: PanelProps) {
  const { totals, previous, hourly, staff, lengthDays } = summary;
  const busiest = hourly.reduce((a, b) => (b.tx > a.tx ? b : a), hourly[0]);
  const perHour = totals.tx / (lengthDays * hourly.length);
  const overview = [
    { label: 'Revenue', cur: totals.revenue, prev: previous?.revenue ?? null, f: fmt.money },
    { label: 'Transactions', cur: totals.tx, prev: previous?.tx ?? null, f: fmt.int },
    { label: 'Average sale', cur: totals.revenue / totals.tx, prev: previous ? previous.revenue / previous.tx : null, f: fmt.money },
    { label: 'Quantity sold', cur: totals.qty, prev: previous?.qty ?? null, f: fmt.kg },
    { label: 'Stock received', cur: totals.stockIn, prev: previous?.stockIn ?? null, f: fmt.kg },
  ];
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 min-[620px]:grid-cols-3">
        <Kpi label="Operational activity" foot={<p className="note mt-2">Transactions per opening hour, 07:00 to 19:00</p>}>
          <CountUp value={perHour} format={fmt.dec1} />
        </Kpi>
        <Kpi label="Busiest hour" foot={<p className="note mt-2">{fmt.int(busiest.tx)} transactions in the period</p>}>{busiest.hour}</Kpi>
        <Kpi label="Sales per member of staff" foot={<p className="note mt-2">Average across {staff.length} people</p>}>
          <span title={fmt.money(totals.revenue / staff.length)}><CountUp value={totals.revenue / staff.length} format={fmt.moneyCompact} /></span>
        </Kpi>
      </div>

      <div className="grid gap-4 min-[1100px]:grid-cols-2">
        <ChartCard
          title="Activity by hour of day"
          sub="Transactions in the selected period, by the hour they started"
          table={{ rows: hourly, columns: [{ key: 'hour', label: 'Hour', cell: (h) => h.hour }, { key: 'tx', label: 'Transactions', num: true, cell: (h) => fmt.int(h.tx) }] }}
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={hourly} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barCategoryGap="22%">
              {grid}
              <XAxis dataKey="hour" tick={axisTick} axisLine={{ stroke: viz.grid }} tickLine={false} interval="preserveStartEnd" minTickGap={18} />
              {yAxis(fmt.compact, 44)}
              <Tooltip content={<ChartTooltip format={(v: number) => fmt.int(v)} />} cursor={cursorBar} />
              <Bar name="Transactions" dataKey="tx" fill={viz.s1} radius={[4, 4, 0, 0]} maxBarSize={30} isAnimationActive={animate()} animationDuration={700}>
                {hourly.map((h) => <Cell key={h.hour} fill={h.hour === busiest.hour ? viz.s1 : '#6b5a36'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Employee performance"
          sub="Revenue from transactions each person served, in rupiah"
          table={{
            rows: staff,
            columns: [
              { key: 'name', label: 'Staff', cell: (s) => s.name },
              { key: 'tx', label: 'Transactions', num: true, cell: (s) => fmt.int(s.tx) },
              { key: 'avg', label: 'Average sale', num: true, cell: (s) => fmt.money(s.revenue / Math.max(1, s.tx)) },
              { key: 'revenue', label: 'Revenue', num: true, cell: (s) => fmt.money(s.revenue) },
            ],
          }}
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={staff} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 0 }} barCategoryGap="32%">
              <CartesianGrid horizontal={false} stroke={viz.grid} />
              <XAxis type="number" tick={axisTick} tickFormatter={fmt.compact} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: viz.text2, fontSize: 12.5 }} axisLine={{ stroke: viz.grid }} tickLine={false} width={64} />
              <Tooltip content={<ChartTooltip format={(v: number) => fmt.money(v)} />} cursor={cursorBar} />
              <Bar name="Revenue" dataKey="revenue" fill={viz.s1} radius={[0, 4, 4, 0]} maxBarSize={20} isAnimationActive={animate()} animationDuration={700} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <section className="card p-5">
        <h3 className="font-sans text-[1rem] font-semibold tracking-normal text-[var(--text-primary)]">Business performance overview</h3>
        <p className="note mt-0.5">The selected period beside the {lengthDays} days before it.</p>
        <div className="mt-3">
          <DataTable
            caption="Business performance overview"
            rows={overview}
            columns={[
              { key: 'label', label: 'Measure', cell: (r) => r.label },
              { key: 'cur', label: 'This period', num: true, cell: (r) => r.f(r.cur) },
              { key: 'prev', label: 'Previous period', num: true, cell: (r) => (r.prev === null ? 'n/a' : r.f(r.prev)) },
              { key: 'chg', label: 'Change', num: true, cell: (r) => { const c = pct(r.cur, r.prev); return c === null ? 'n/a' : fmt.signedPercent(c); } },
            ]}
          />
        </div>
      </section>
    </div>
  );
}

/* ───────────────────────── 6. Restock priority (SAW) ───────────────────────── */
const criterionColor: Record<CriterionId, string> = { C1: viz.s1, C2: viz.s2, C3: viz.s3, C4: '#3fa796', C5: '#9a84d6' };
const rawValue = (c: Criterion, v: number) =>
  c.unit === 'money' ? fmt.moneyCompact(v) : c.unit === 'percent' ? fmt.percent(v) : c.unit === 'receipts' ? fmt.int(v) : fmt.kg(v);
const score2 = (n: number) => n.toFixed(2);

export function RestockPanel({ summary }: PanelProps) {
  const [weights, setWeights] = useState<Record<CriterionId, number>>(documentedWeights);
  const { hidden, toggle } = useSeriesToggle(criteria.map((c) => c.id));
  const ranked = useMemo(() => rankSAW(restockInputs(summary), weights), [summary, weights]);
  const totalWeight = criteria.reduce((sum, c) => sum + weights[c.id], 0);
  const changed = criteria.some((c) => weights[c.id] !== documentedWeights[c.id]);
  const top = ranked[0];
  const lowInTopFive = ranked.slice(0, 5).filter((r) => r.item.stock < r.item.reorder).length;
  const chart = ranked.slice(0, 10).map((r) => ({ name: r.item.name, score: r.score, ...r.parts }));
  const share = (id: CriterionId) => (totalWeight ? (weights[id] / totalWeight) * 100 : 0);

  if (!top) return <Empty>No products in this category.</Empty>;

  return (
    <div className="grid gap-4">
      <p className="flex flex-wrap items-center gap-3 text-[0.875rem] text-[var(--text-secondary)]">
        <span className="sample sample-source">{restockSource.label}</span>
        <span>{restockSource.note} Volumes are converted to a 30-day basis before they are rated.</span>
      </p>

      <div className="grid gap-4 min-[620px]:grid-cols-2 min-[1100px]:grid-cols-4">
        <Kpi label="Restock first" foot={<p className="note mt-2">{categoryName(top.item.category)}</p>}>
          <span className="block truncate text-[0.8em]" title={top.item.name}>{top.item.name}</span>
        </Kpi>
        <Kpi label="Its preference score" foot={<p className="note mt-2">Out of 1.00</p>}>
          <CountUp value={top.score} format={score2} />
        </Kpi>
        <Kpi label="Products ranked" foot={<p className="note mt-2">Five criteria each</p>}>
          <CountUp value={ranked.length} format={fmt.int} />
        </Kpi>
        <Kpi label="Top five already low on stock" foot={<p className="note mt-2">Below their reorder level</p>}>
          <CountUp value={lowInTopFive} format={fmt.int} />
        </Kpi>
      </div>

      <div className="grid gap-4 min-[1100px]:grid-cols-5">
        <ChartCard
          className="min-[1100px]:col-span-3"
          title="Restock ranking"
          sub="Preference score by product, split by what each criterion adds. Top ten shown."
          legend={criteria.map((c) => ({ key: c.id, label: c.name, color: criterionColor[c.id] }))}
          hidden={hidden}
          onToggle={toggle}
          table={{
            rows: ranked,
            columns: [
              { key: 'rank', label: 'Rank', num: true, cell: (r) => r.rank },
              { key: 'name', label: 'Product', cell: (r) => r.item.name },
              ...criteria.map((c) => ({ key: c.id, label: `${c.id} normalised`, num: true, cell: (r: (typeof ranked)[number]) => score2(r.normalized[c.id]) })),
              { key: 'score', label: 'Score', num: true, cell: (r) => score2(r.score) },
            ],
          }}
        >
          <ResponsiveContainer width="100%" height={380}>
            <BarChart data={chart} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 0 }} barCategoryGap="26%">
              <CartesianGrid horizontal={false} stroke={viz.grid} />
              <XAxis type="number" domain={[0, 1]} tick={axisTick} tickFormatter={(v: number) => v.toFixed(1)} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: viz.text2, fontSize: 12.5 }} axisLine={{ stroke: viz.grid }} tickLine={false} width={118} />
              <Tooltip content={<ChartTooltip format={(v: number) => score2(v)} />} cursor={cursorBar} />
              {criteria.filter((c) => !hidden.has(c.id)).map((c) => (
                <Bar key={c.id} name={c.name} dataKey={c.id} stackId="score" fill={criterionColor[c.id]} stroke={viz.surface} strokeWidth={1} maxBarSize={18} isAnimationActive={animate()} animationDuration={600} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <section className="card flex flex-col p-5 min-[1100px]:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-sans text-[1rem] font-semibold tracking-normal text-[var(--text-primary)]">Criteria weights</h3>
              <p className="note mt-0.5">Set by the owner. Move a slider and the ranking recalculates.</p>
            </div>
            <button type="button" className="btn btn-quiet !min-h-8 !px-2.5 !text-[0.8125rem]" disabled={!changed} style={{ opacity: changed ? 1 : 0.45 }} onClick={() => setWeights(documentedWeights)}>
              Reset to the study
            </button>
          </div>
          <div className="mt-4 grid gap-3">
            {criteria.map((c) => (
              <div key={c.id}>
                <label htmlFor={`w-${c.id}`} className="flex items-baseline justify-between gap-3 text-[0.875rem]">
                  <span className="flex items-center gap-2 text-[var(--text-primary)]">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ background: criterionColor[c.id] }} />
                    {c.name}
                    <span className="note">{c.type === 'cost' ? 'cost, lower is better' : 'benefit'}</span>
                  </span>
                  <span className="tabular-nums text-[var(--text-primary)]">{fmt.percent(share(c.id))}</span>
                </label>
                <input
                  id={`w-${c.id}`}
                  type="range"
                  className="weight-slider"
                  min={0}
                  max={60}
                  step={5}
                  value={weights[c.id]}
                  onChange={(e) => {
                    const value = Number(e.target.value);
                    // never let every weight reach zero
                    setWeights((w) => (totalWeight - w[c.id] + value > 0 ? { ...w, [c.id]: value } : w));
                  }}
                />
              </div>
            ))}
          </div>
          <p className="note mt-auto pt-3">Weights are scaled so they always add up to 100%. The study uses 30, 25, 20, 15 and 10.</p>
        </section>
      </div>

      <section className="card p-5">
        <h3 className="font-sans text-[1rem] font-semibold tracking-normal text-[var(--text-primary)]">Decision matrix</h3>
        <p className="note mt-0.5">Each product&apos;s monthly figure and the rating from 1 to 5 it earns on the study&apos;s scales.</p>
        <div className="mt-3">
          <DataTable
            caption="Decision matrix"
            rows={ranked}
            columns={[
              { key: 'rank', label: 'Rank', num: true, cell: (r) => r.rank },
              { key: 'name', label: 'Product', cell: (r) => r.item.name },
              ...criteria.map((c) => ({
                key: c.id,
                label: c.short,
                num: true,
                cell: (r: (typeof ranked)[number]) => (
                  <span className="whitespace-nowrap">
                    <span className="note mr-2">{rawValue(c, r.values[c.id])}</span>
                    <strong className="text-[var(--text-primary)]">{r.ratings[c.id]}</strong>
                  </span>
                ),
              })),
              { key: 'score', label: 'Score', num: true, cell: (r) => score2(r.score) },
              { key: 'stock', label: 'In stock', num: true, cell: (r) => <span className="inline-flex items-center justify-end gap-2">{fmt.kg(r.item.stock)}<LowChip low={r.item.stock < r.item.reorder} /></span> },
            ]}
          />
        </div>
      </section>
    </div>
  );
}
