'use client';
import { site } from '@/config/site';
import { zones } from '@/config/zones';
import { featureById } from '@/config/features';
import { useExperience } from '@/lib/store';
import { startTour } from '@/lib/gsap';
import { PlayIcon } from './icons';

const subtitle = (zone: (typeof zones)[number]) =>
  zone.featureIds?.map((id) => featureById[id].name).join(' · ') ?? zone.guide?.title ?? '';

/**
 * Daftar area toko: cara yang aksesibel untuk menjelajah, dan kontrol utama di layar sentuh.
 * Tampil saat toko terbuka, belum ada area yang dipilih dan tur tidak berjalan.
 */
export function AreaNav() {
  const phase = useExperience((s) => s.phase);
  const activeZone = useExperience((s) => s.activeZone);
  const hoverZone = useExperience((s) => s.hoverZone);
  const touring = useExperience((s) => s.tourStep !== null);
  const selectZone = useExperience((s) => s.selectZone);
  const setHover = useExperience((s) => s.setHover);

  const shown = phase === 'explore' && !activeZone && !touring;
  const tab = shown ? 0 : -1;

  return (
    <div className={`pointer-events-none absolute inset-0 transition-[opacity,visibility] duration-500 ${shown ? '' : 'invisible opacity-0'}`} aria-hidden={!shown}>
      <div className="absolute inset-y-0 left-0 hidden w-[30rem] bg-gradient-to-r from-char-950/85 to-transparent min-[900px]:block" />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-char-950/80 to-transparent min-[900px]:hidden" />

      <div className="shell relative pt-[5.5rem] min-[900px]:pt-28">
        <div className="max-w-[19rem]">
          <h1 className="h-chapter text-cream">{site.intro.title}</h1>
          <p className="mt-2 text-[0.9375rem] text-cream-dim max-[899px]:hidden">{site.intro.text}</p>
          <p className="mt-2 text-[0.9375rem] text-cream-dim min-[900px]:hidden">{site.intro.short}</p>
          <button type="button" tabIndex={tab} className="btn btn-quiet pointer-events-auto mt-4 !border-gold/50 !text-cream max-[899px]:hidden" onClick={startTour}>
            <PlayIcon width={12} height={12} />
            {site.intro.tour}
          </button>
        </div>

        <nav aria-label="Area toko" className="pointer-events-auto mt-6 hidden max-h-[calc(100svh-19rem)] max-w-[19rem] overflow-y-auto [scrollbar-width:thin] min-[900px]:block">
          <ul>
            {zones.map((zone) => {
              const hot = hoverZone === zone.id;
              return (
                <li key={zone.id}>
                  <button
                    type="button"
                    tabIndex={tab}
                    onClick={() => selectZone(zone.id)}
                    onPointerEnter={() => setHover(zone.id)}
                    onPointerLeave={() => setHover(null)}
                    onFocus={() => setHover(zone.id)}
                    onBlur={() => setHover(null)}
                    className="group flex w-full items-baseline gap-3 border-t border-line py-[0.42rem] text-left"
                  >
                    <span className={`h-px shrink-0 translate-y-[-0.3em] transition-all duration-300 ${hot ? 'w-4 bg-gold-soft' : 'w-2 bg-cream-mute'}`} />
                    <span className="min-w-0">
                      <span className={`block text-[0.9375rem] font-medium transition-colors ${hot ? 'text-cream' : 'text-cream-dim'}`}>{zone.area}</span>
                      <span className="block text-[0.8125rem] leading-snug text-cream-mute">{subtitle(zone)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <nav aria-label="Area toko (sentuh)" className="pointer-events-auto absolute inset-x-0 bottom-0 bg-gradient-to-t from-char-950 via-char-950/85 to-transparent pb-5 pt-10 min-[900px]:hidden">
        <ul className="flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
          {zones.map((zone) => (
            <li key={zone.id} className="shrink-0">
              <button type="button" tabIndex={tab} className="btn btn-ghost !min-h-11 !px-4 !text-[0.875rem]" onClick={() => selectZone(zone.id)}>
                {zone.short ?? zone.area}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
