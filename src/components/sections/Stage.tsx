'use client';
import { site } from '@/config/site';
import { zones } from '@/config/zones';
import { featureById } from '@/config/features';
import { useExperience } from '@/lib/store';
import { scrollToSection } from '@/lib/gsap';
import { ZonePanel } from '@/components/ui/ZonePanel';
import { FloorPlan } from '@/components/ui/FloorPlan';
import { DownIcon } from '@/components/ui/icons';

/**
 * Hero + Explore. One tall section with a sticky, full-screen overlay: scrolling
 * through it drives the camera from the street into the open shop (see Experience.tsx).
 * The section ignores pointer events so clicks reach the 3D canvas underneath;
 * only real controls opt back in.
 */
export function Stage() {
  const webgl = useExperience((s) => s.webgl);
  const phase = useExperience((s) => s.phase);
  const activeZone = useExperience((s) => s.activeZone);
  const hoverZone = useExperience((s) => s.hoverZone);
  const selectZone = useExperience((s) => s.selectZone);
  const setHover = useExperience((s) => s.setHover);
  const softwareOnly = useExperience((s) => s.softwareOnly);
  const setWebgl = useExperience((s) => s.setWebgl);

  const flat = webgl === false;
  const stageHeight = flat ? 220 : 340;
  const exploring = phase === 'explore';
  const [first, second] = site.hero.headline.split('. ').map((part, i, all) => (i < all.length - 1 ? `${part}.` : part));

  return (
    <section id="stage" className="pointer-events-none relative" style={{ height: `${stageHeight}svh` }}>
      <div id="home" className="absolute top-0" />
      <div id="explore" className="absolute" style={{ top: `${(stageHeight - 100) * 0.94}svh` }} />

      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {flat && (
          <div className={`absolute inset-0 flex items-center justify-center pt-24 transition-opacity duration-700 min-[900px]:pl-64 ${exploring ? 'opacity-100' : 'opacity-25'} ${exploring ? 'pointer-events-auto' : ''}`}>
            <div className="flex flex-col items-center gap-4">
              <FloorPlan interactive={exploring} />
              {softwareOnly && exploring && (
                <p className="note flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-5 text-center">
                  <span>Graphics acceleration is off in this browser, so the shop is shown as a floor plan.</span>
                  <button type="button" className="link" onClick={() => setWebgl(true)}>Try the 3D shop anyway</button>
                </p>
              )}
            </div>
          </div>
        )}

        {/* ── Hero ── */}
        <div className="hero-copy absolute inset-0 flex items-end">
          <div className="absolute inset-0 bg-gradient-to-t from-char-950 via-char-950/30 to-transparent" />
          <div className="shell relative pb-[clamp(2.5rem,7svh,5.5rem)]">
            <h1 className="h-display text-cream">
              <span className="line-mask"><span>{first}</span></span>
              <span className="line-mask"><span>{second}</span></span>
            </h1>
            <p className="hero-fade lede mt-5">{site.hero.subheadline}</p>
            <div className="hero-fade pointer-events-auto mt-8 flex flex-wrap gap-3">
              <button type="button" className="btn btn-primary" onClick={() => scrollToSection('explore', { duration: 3.6 })}>
                {site.hero.primaryCta}
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => scrollToSection('features')}>
                {site.hero.secondaryCta}
              </button>
            </div>
            <p className="hero-fade note mt-8 flex items-center gap-2"><DownIcon width={14} height={14} /> Scroll to walk in</p>
          </div>
        </div>

        {/* ── Explore ── */}
        <div className={`absolute inset-0 transition-opacity duration-700 ${exploring ? 'opacity-100' : 'invisible opacity-0'}`} aria-hidden={!exploring}>
          <div className={`absolute inset-y-0 left-0 hidden w-[30rem] bg-gradient-to-r from-char-950/85 to-transparent transition-opacity duration-500 min-[900px]:block ${activeZone ? 'opacity-0' : ''}`} />
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-char-950/80 to-transparent min-[900px]:hidden" />

          <div className={`shell relative pt-[5.5rem] transition-[opacity,visibility] duration-500 min-[900px]:pt-28 ${activeZone ? 'invisible opacity-0' : ''}`}>
            <div className="max-w-[19rem]">
              <h2 className="h-chapter text-cream">{site.explore.title}</h2>
              <p className="mt-3 text-[0.9375rem] text-cream-dim max-[899px]:max-w-[26rem] min-[900px]:[@media(max-height:800px)]:hidden">{site.explore.intro}</p>
            </div>

            {/* area list: the accessible way through the shop, and the main control on touch screens */}
            <nav aria-label="Areas of the shop" className="pointer-events-auto mt-6 hidden max-h-[calc(100svh-13.5rem)] max-w-[19rem] overflow-y-auto [scrollbar-width:thin] min-[900px]:block">
              <ul>
                {zones.map((zone) => {
                  const on = activeZone === zone.id;
                  const hot = hoverZone === zone.id;
                  const sub = zone.featureId ? featureById[zone.featureId].name : zone.guide?.cta.label;
                  return (
                    <li key={zone.id}>
                      <button
                        type="button"
                        tabIndex={exploring ? 0 : -1}
                        aria-pressed={on}
                        onClick={() => selectZone(on ? null : zone.id)}
                        onPointerEnter={() => setHover(zone.id)}
                        onPointerLeave={() => setHover(null)}
                        onFocus={() => setHover(zone.id)}
                        onBlur={() => setHover(null)}
                        className="group flex w-full items-baseline gap-3 border-t border-line py-[0.42rem] text-left"
                      >
                        <span className={`h-px shrink-0 translate-y-[-0.3em] transition-all duration-300 ${on ? 'w-6 bg-gold-soft' : hot ? 'w-4 bg-gold-soft' : 'w-2 bg-cream-mute'}`} />
                        <span className="min-w-0">
                          <span className={`block text-[0.9375rem] font-medium transition-colors ${on || hot ? 'text-cream' : 'text-cream-dim'}`}>{zone.area}</span>
                          <span className="block text-[0.8125rem] leading-snug text-cream-mute">{sub}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          {/* touch-friendly area chips */}
          {!activeZone && (
            <nav aria-label="Areas of the shop" className="pointer-events-auto absolute inset-x-0 bottom-0 bg-gradient-to-t from-char-950 via-char-950/85 to-transparent pb-5 pt-10 min-[900px]:hidden">
              <p className="note px-5 pb-2">Tap an area</p>
              <ul className="flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
                {zones.map((zone) => (
                  <li key={zone.id} className="shrink-0">
                    <button type="button" tabIndex={exploring ? 0 : -1} className="btn btn-ghost !min-h-11 !px-4 !text-[0.875rem]" onClick={() => selectZone(zone.id)}>
                      {zone.area}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <ZonePanel />
        </div>
      </div>
    </section>
  );
}
