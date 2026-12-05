'use client';
import { site } from '@/config/site';
import { useExperience } from '@/lib/store';
import { startTour } from '@/lib/gsap';
import { PlayIcon } from './icons';

/** Bar tipis di atas: nama toko (kembali ke tampak seluruh toko), tur dan kontak. */
export function TopBar() {
  const phase = useExperience((s) => s.phase);
  const touring = useExperience((s) => s.tourStep !== null);
  const openContact = useExperience((s) => s.openContact);
  const selectZone = useExperience((s) => s.selectZone);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
      <div className="absolute inset-0 h-24 bg-gradient-to-b from-char-950/85 to-transparent" />
      <div className="shell relative flex h-[4.5rem] items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => selectZone(null)}
          className="pointer-events-auto whitespace-nowrap font-display text-[1.2rem] leading-none text-cream max-[479px]:text-[1.02rem]"
          aria-label={`${site.brand}: ${site.explore.overview}`}
          title={site.explore.overview}
        >
          {site.brand}
        </button>
        <div className="pointer-events-auto flex items-center gap-2">
          {phase === 'explore' && !touring && (
            <button type="button" className="btn btn-quiet !border-gold/50 !text-cream max-[479px]:!px-3" onClick={startTour}>
              <PlayIcon width={12} height={12} />
              {site.tour.label}
            </button>
          )}
          <button type="button" className="btn btn-quiet max-[479px]:!px-3" aria-label={site.contact.demo} onClick={() => openContact('demo')}>
            <span className="max-[479px]:hidden">{site.contact.demo}</span>
            <span className="min-[480px]:hidden">Demo</span>
          </button>
        </div>
      </div>
    </header>
  );
}
