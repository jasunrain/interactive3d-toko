'use client';
import { useEffect, useState } from 'react';
import { zones, zoneById } from '@/config/zones';
import { featureById, type Feature } from '@/config/features';
import { site } from '@/config/site';
import { useExperience } from '@/lib/store';
import { startTour } from '@/lib/gsap';
import { BackIcon, CloseIcon, NextIcon, PlayIcon } from './icons';
import { FeatureVisual } from './MockScreen';
import { MiniReport } from './MiniReport';

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="mt-5">
      <h4 className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-gold-soft">{label}</h4>
      <div className="mt-1.5">{children}</div>
    </section>
  );
}

function Points({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((point) => (
        <li key={point} className="flex gap-3 text-[0.9375rem] text-cream-dim">
          <span className="mt-[0.62em] h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
          <span>{point}</span>
        </li>
      ))}
    </ul>
  );
}

function FeatureBody({ feature }: { feature: Feature }) {
  return (
    <>
      <h3 className="text-[clamp(1.6rem,2.2vw,2.05rem)] leading-[1.08]">{feature.name}</h3>
      {feature.source ? (
        <span className="sample sample-source mt-3">{feature.source}</span>
      ) : (
        site.demoContent && <span className="sample mt-3" title="Teks placeholder. Ganti di src/config/features.ts.">Konten contoh</span>
      )}
      <p className="mt-4 text-cream">{feature.summary}</p>
      <Block label="Masalahnya">
        <p className="text-cream-dim">{feature.problem}</p>
      </Block>
      <Block label="Cara kerjanya">
        <p className="text-cream-dim">{feature.howItWorks}</p>
      </Block>
      <Block label="Yang bisa dilakukan">
        <Points items={feature.capabilities} />
      </Block>
      <Block label={feature.id === 'reporting' ? 'Contoh laporan' : 'Tampilannya'}>
        {feature.id === 'reporting' ? <MiniReport /> : <FeatureVisual feature={feature} className="!shadow-none" />}
      </Block>
    </>
  );
}

/** Panel penjelasan untuk area toko yang dipilih. Tidak tampil selama tur berjalan. */
export function ZonePanel() {
  const activeZone = useExperience((s) => s.activeZone);
  const touring = useExperience((s) => s.tourStep !== null);
  const selectZone = useExperience((s) => s.selectZone);
  const [tab, setTab] = useState(0);

  useEffect(() => setTab(0), [activeZone]);

  useEffect(() => {
    if (!activeZone || touring) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && selectZone(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeZone, touring, selectZone]);

  if (!activeZone || touring) return null;
  const zone = zoneById[activeZone];
  const tabs = (zone.featureIds ?? []).map((id) => featureById[id]);
  const feature = tabs[Math.min(tab, tabs.length - 1)];
  const index = zones.findIndex((z) => z.id === activeZone);
  const step = (dir: 1 | -1) => selectZone(zones[(index + dir + zones.length) % zones.length].id);

  return (
    <aside
      key={activeZone}
      aria-label={`${zone.area}: ${feature?.name ?? zone.guide?.title ?? ''}`}
      className="panel pointer-events-auto absolute inset-x-0 bottom-0 flex max-h-[68svh] flex-col rounded-t-lg min-[900px]:inset-x-auto min-[900px]:bottom-6 min-[900px]:right-6 min-[900px]:top-[4.75rem] min-[900px]:max-h-none min-[900px]:w-[28rem] min-[900px]:rounded-md"
      style={{ animation: 'panel-in 0.6s var(--ease-out-quint) both' }}
    >
      <div className="flex items-start justify-between gap-4 px-6 pt-5">
        <p className="text-[0.875rem] font-medium text-gold-soft">{zone.area}</p>
        <button type="button" className="-mr-2 -mt-1 grid h-10 w-10 place-items-center text-cream-dim hover:text-cream" aria-label="Tutup dan kembali ke seluruh toko" onClick={() => selectZone(null)}>
          <CloseIcon />
        </button>
      </div>

      {tabs.length > 1 && (
        <div role="tablist" aria-label="Modul di area ini" className="seg mx-6 mt-3 self-start">
          {tabs.map((t, i) => (
            <button key={t.id} type="button" role="tab" aria-selected={feature?.id === t.id} onClick={() => setTab(i)}>
              {t.name}
            </button>
          ))}
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 pt-3">
        {feature ? (
          <FeatureBody key={feature.id} feature={feature} />
        ) : (
          zone.guide && (
            <>
              <h3 className="text-[clamp(1.6rem,2.2vw,2.05rem)] leading-[1.08]">{zone.guide.title}</h3>
              <p className="mt-4 text-cream-dim">{zone.guide.text}</p>
              <div className="rule-gold my-5" />
              <Points items={zone.guide.points} />
              {zone.guide.action === 'tour' && (
                <button type="button" className="btn btn-primary mt-6 w-full" onClick={startTour}>
                  <PlayIcon width={12} height={12} />
                  {site.intro.tour}
                </button>
              )}
            </>
          )
        )}
      </div>

      <div className="flex items-center gap-2 border-t border-line px-6 py-3">
        <button type="button" className="btn btn-quiet !min-h-11 flex-1" onClick={() => selectZone(null)}>{site.explore.back}</button>
        <button type="button" className="btn btn-quiet !min-h-11 !px-3" aria-label="Area sebelumnya" onClick={() => step(-1)}><BackIcon /></button>
        <button type="button" className="btn btn-quiet !min-h-11 !px-3" aria-label="Area berikutnya" onClick={() => step(1)}><NextIcon /></button>
      </div>
    </aside>
  );
}
