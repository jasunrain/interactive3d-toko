'use client';
import { useRef } from 'react';
import { benefits, type BenefitVisual } from '@/config/benefits';
import { site } from '@/config/site';
import { gsap, useGSAP, prefersReducedMotion } from '@/lib/gsap';
import { Heading } from '@/components/ui/Heading';

const CREAM = '#eadfcb';
const GOLD = '#e3c58a';
const RED = '#a62c3b';
const DIM = 'rgba(234,223,203,0.28)';

/**
 * Each benefit is told by a small line drawing that moves from "before" to "after"
 * when it scrolls into view. Elements carry data-* hooks that the timeline below
 * animates; without JavaScript or with reduced motion they simply show the "after".
 */
function Visual({ kind }: { kind: BenefitVisual }) {
  const common = { viewBox: '0 0 220 120', className: 'h-auto w-full max-w-[17rem]', role: 'img' } as const;
  if (kind === 'efficiency') {
    // scattered tasks fall into one line
    const scatter = [[-18, -34, 22], [12, 30, -30], [-6, -22, 14], [20, 34, -18], [-14, 26, 28], [8, -30, -12]];
    return (
      <svg {...common} aria-label="Scattered tasks lining up in a single row">
        <line x1="14" x2="206" y1="60" y2="60" stroke={DIM} strokeWidth="1" data-draw />
        {scatter.map(([dx, dy, rot], i) => (
          <rect key={i} x={22 + i * 31} y={51} width="22" height="18" rx="2" fill={i === 5 ? GOLD : CREAM} data-from={`${dx},${dy},${rot}`} />
        ))}
      </svg>
    );
  }
  if (kind === 'visibility') {
    // unknown shelves become known levels, one flagged low
    const levels = [0.8, 0.55, 0.9, 0.18, 0.7, 0.62, 0.85, 0.45];
    return (
      <svg {...common} aria-label="Stock levels becoming visible, with one product flagged as low">
        {levels.map((l, i) => {
          const x = 16 + (i % 4) * 49, y = 12 + Math.floor(i / 4) * 54;
          return (
            <g key={i}>
              <rect x={x} y={y} width="40" height="42" rx="2" fill="none" stroke={DIM} strokeWidth="1" />
              <rect x={x + 3} y={y + 3 + 36 * (1 - l)} width="34" height={36 * l} rx="1" fill={l < 0.3 ? RED : CREAM} data-grow />
            </g>
          );
        })}
      </svg>
    );
  }
  if (kind === 'transactions') {
    // a messy pile of receipts squares up into a stack
    const pile = [[-34, 10, -16], [26, -8, 12], [-10, 16, 7], [40, 6, -9]];
    return (
      <svg {...common} aria-label="A loose pile of receipts squaring up into a neat stack">
        {pile.map(([dx, dy, rot], i) => (
          <g key={i} data-from={`${dx},${dy},${rot}`}>
            <rect x={78 + i * 4} y={18 + i * 6} width="64" height="78" rx="2" fill="#221e1c" stroke={i === 3 ? GOLD : CREAM} strokeWidth="1.2" />
            {i === 3 && [0, 1, 2, 3].map((r) => <line key={r} x1={98} x2={r === 3 ? 126 : 146} y1={52 + r * 11} y2={52 + r * 11} stroke={r === 3 ? GOLD : DIM} strokeWidth="1.5" />)}
          </g>
        ))}
      </svg>
    );
  }
  if (kind === 'central') {
    // separate sources connect to one hub
    const nodes = [[30, 22], [190, 22], [22, 92], [198, 92], [110, 108]];
    return (
      <svg {...common} aria-label="Five separate sources connecting to one central record">
        {nodes.map(([x, y], i) => (
          <line key={i} x1={x} y1={y} x2="110" y2="58" stroke={GOLD} strokeWidth="1.2" data-draw />
        ))}
        {nodes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7" fill="#221e1c" stroke={CREAM} strokeWidth="1.2" />)}
        <circle cx="110" cy="58" r="15" fill={RED} data-pop />
      </svg>
    );
  }
  // a trend line draws and a marker lands on the point that matters
  return (
    <svg {...common} aria-label="A trend line drawing in, with a marker on its highest point">
      {[30, 60, 90].map((y) => <line key={y} x1="14" x2="206" y1={y} y2={y} stroke="rgba(234,223,203,0.1)" strokeWidth="1" />)}
      <polyline points="14,92 46,84 78,88 110,62 142,68 174,34 206,44" fill="none" stroke={CREAM} strokeWidth="2" strokeLinejoin="round" data-draw />
      <circle cx="174" cy="34" r="6" fill={RED} stroke="#161312" strokeWidth="2" data-pop />
    </svg>
  );
}

export function Benefits() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray<HTMLElement>('.benefit').forEach((row) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 72%', once: true } });
        row.querySelectorAll<SVGGeometryElement>('[data-draw]').forEach((el) => {
          const len = el.getTotalLength();
          tl.fromTo(el, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, 0.15);
        });
        row.querySelectorAll<SVGElement>('[data-from]').forEach((el, i) => {
          const [x, y, rotation] = el.dataset.from!.split(',').map(Number);
          tl.from(el, { x, y, rotation, transformOrigin: '50% 50%', opacity: 0.55, duration: 1.1, ease: 'power3.inOut' }, 0.1 + i * 0.06);
        });
        row.querySelectorAll<SVGElement>('[data-grow]').forEach((el, i) => {
          tl.from(el, { scaleY: 0, transformOrigin: '50% 100%', duration: 0.7, ease: 'power3.out' }, 0.1 + i * 0.07);
        });
        row.querySelectorAll<SVGElement>('[data-pop]').forEach((el) => {
          tl.from(el, { scale: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(2.2)' }, 1.0);
        });
        tl.from(row.querySelector('.benefit-rule'), { scaleX: 0, transformOrigin: '0 50%', duration: 1.1, ease: 'power3.inOut' }, 0);
      });
    },
    { scope: root },
  );

  return (
    <section id="about" ref={root} className="pointer-events-auto relative bg-char-900">
      <div className="shell grid gap-x-16 gap-y-10 py-[clamp(5rem,13vh,9rem)] min-[1000px]:grid-cols-12">
        <div className="min-[1000px]:col-span-4">
          <div className="min-[1000px]:sticky min-[1000px]:top-32">
            <Heading title={site.benefits.title} />
          </div>
        </div>
        <div className="min-[1000px]:col-span-8">
          {benefits.map((b) => (
            <div key={b.id} className="benefit relative grid items-center gap-x-10 gap-y-6 py-9 min-[700px]:grid-cols-[17rem_1fr]">
              <div className="benefit-rule absolute inset-x-0 top-0 h-px bg-line" />
              <Visual kind={b.visual} />
              <div>
                <h3 className="font-display text-[clamp(1.4rem,2vw,1.8rem)] leading-tight text-cream">{b.title}</h3>
                <p className="mt-2 max-w-[30rem] text-cream-dim">{b.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
