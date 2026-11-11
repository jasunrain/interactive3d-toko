'use client';
import { useEffect } from 'react';
import { zones, zoneById } from '@/config/zones';
import { featureById } from '@/config/features';
import { site } from '@/config/site';
import { useExperience } from '@/lib/store';
import { scrollToSection } from '@/lib/gsap';
import { BackIcon, CloseIcon, NextIcon } from './icons';
import { FeatureVisual } from './MockScreen';

/** Information panel for the selected area of the shop. */
export function ZonePanel() {
  const activeZone = useExperience((s) => s.activeZone);
  const selectZone = useExperience((s) => s.selectZone);

  useEffect(() => {
    if (!activeZone) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && selectZone(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeZone, selectZone]);

  if (!activeZone) return null;
  const zone = zoneById[activeZone];
  const feature = zone.featureId ? featureById[zone.featureId] : undefined;
  const related = zone.relatedFeatureId ? featureById[zone.relatedFeatureId] : undefined;
  const index = zones.findIndex((z) => z.id === activeZone);
  const step = (dir: 1 | -1) => selectZone(zones[(index + dir + zones.length) % zones.length].id);

  const title = feature?.name ?? zone.guide?.title ?? zone.area;
  const text = feature?.summary ?? zone.guide?.text ?? '';
  const points = feature?.capabilities ?? zone.guide?.points ?? [];

  const openMore = () => {
    selectZone(null);
    scrollToSection(feature ? `feature-${feature.id}` : zone.guide?.cta.section ?? 'features');
  };

  return (
    <aside
      key={activeZone}
      aria-label={`${zone.area}: ${title}`}
      className="panel pointer-events-auto absolute inset-x-0 bottom-0 flex max-h-[64svh] flex-col rounded-t-lg min-[900px]:inset-x-auto min-[900px]:bottom-6 min-[900px]:right-16 min-[900px]:top-24 min-[900px]:max-h-none min-[900px]:w-[26.5rem] min-[900px]:rounded-md"
      style={{ animation: 'panel-in 0.6s var(--ease-out-quint) both' }}
    >
      <div className="flex items-start justify-between gap-4 px-6 pt-5">
        <p className="text-[0.875rem] font-medium text-gold-soft">{zone.area}</p>
        <button type="button" className="-mr-2 -mt-1 grid h-10 w-10 place-items-center text-cream-dim hover:text-cream" aria-label="Close and return to the full shop" onClick={() => selectZone(null)}>
          <CloseIcon />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-5">
        <h3 className="text-[clamp(1.6rem,2.2vw,2.05rem)] leading-[1.08]">{title}</h3>
        {feature?.source ? (
          <span className="sample sample-source mt-3">{feature.source}</span>
        ) : (
          site.demoContent && feature && <span className="sample mt-3" title="Placeholder copy. Replace it in src/config/features.ts.">Sample content</span>
        )}
        <p className="mt-4 text-cream-dim">{text}</p>
        <div className="rule-gold my-5" />
        <p className="text-[0.875rem] font-semibold text-cream">{feature ? 'What you can do here' : 'What to look for'}</p>
        <ul className="mt-2 space-y-2">
          {points.map((point) => (
            <li key={point} className="flex gap-3 text-[0.9375rem] text-cream-dim">
              <span className="mt-[0.62em] h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
        {related && (
          <button
            type="button"
            className="mt-5 flex w-full items-center justify-between gap-3 border-y border-line py-3 text-left hover:text-cream"
            onClick={() => {
              selectZone(null);
              scrollToSection(`feature-${related.id}`);
            }}
          >
            <span>
              <span className="block text-[0.8125rem] text-cream-mute">Also in this room</span>
              <span className="block font-medium text-cream">{related.name}</span>
            </span>
            <NextIcon />
          </button>
        )}
        {feature && <FeatureVisual feature={feature} className="mt-6 !shadow-none" />}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-line px-6 py-4">
        <button type="button" className="btn btn-primary !min-h-11 flex-1" onClick={openMore}>
          {feature ? 'Explore this module' : zone.guide?.cta.label}
        </button>
        <button type="button" className="btn btn-quiet !min-h-11 !px-3" aria-label="Previous area" onClick={() => step(-1)}><BackIcon /></button>
        <button type="button" className="btn btn-quiet !min-h-11 !px-3" aria-label="Next area" onClick={() => step(1)}><NextIcon /></button>
        <button type="button" className="btn btn-quiet !min-h-11 w-full" onClick={() => selectZone(null)}>{site.explore.back}</button>
      </div>
    </aside>
  );
}
