'use client';
import { useRef, useState } from 'react';
import { features, type Feature } from '@/config/features';
import { zoneById } from '@/config/zones';
import { site } from '@/config/site';
import { gsap, useGSAP, prefersReducedMotion, scrollToSection } from '@/lib/gsap';
import { useExperience } from '@/lib/store';
import { Heading, DemoNote } from '@/components/ui/Heading';
import { FeatureVisual } from '@/components/ui/MockScreen';
import { ShopIcon } from '@/components/ui/icons';

const tabs = [
  { id: 'how', label: 'How it works' },
  { id: 'capabilities', label: 'Capabilities' },
  { id: 'benefits', label: 'Benefits' },
  { id: 'workflow', label: 'Example workflow' },
] as const;
type TabId = (typeof tabs)[number]['id'];

function showInShop(feature: Feature) {
  scrollToSection('explore');
  // select once the camera is on its way back to the overview
  window.setTimeout(() => useExperience.getState().selectZone(feature.zone), 700);
}

function Chapter({ feature, index }: { feature: Feature; index: number }) {
  const [tab, setTab] = useState<TabId>('how');
  const flip = index % 2 === 1;
  const zone = zoneById[feature.zone];
  const panelId = `feature-${feature.id}-panel`;

  return (
    <article id={`feature-${feature.id}`} className="feature-chapter scroll-mt-16 border-t border-line">
      <div className="shell grid items-center gap-x-16 gap-y-12 py-[clamp(4rem,10vh,7.5rem)] min-[1000px]:grid-cols-12">
        <div className={`min-[1000px]:col-span-5 ${flip ? 'min-[1000px]:order-2 min-[1000px]:col-start-8' : ''}`}>
          <button type="button" className="inline-flex items-center gap-2 text-[0.875rem] font-medium text-gold-soft hover:text-cream" onClick={() => showInShop(feature)} title="Show this area in the 3D shop">
            <ShopIcon width={16} height={16} />
            <span className="underline decoration-gold/40 underline-offset-4">{zone.area}</span>
          </button>
          <h3 className="h-chapter mt-4 text-cream">{feature.name}</h3>
          {feature.source && <p className="sample sample-source mt-3">{feature.source}</p>}
          <p className="mt-5 border-l-2 border-burgundy-bright pl-4 font-display text-[clamp(1.15rem,1.5vw,1.4rem)] leading-[1.3] text-cream">
            {feature.problem}
          </p>

          <div role="tablist" aria-label={`${feature.name} details`} className="mt-8 flex flex-wrap gap-x-5 gap-y-1 border-b border-line">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={tab === t.id}
                aria-controls={panelId}
                onClick={() => setTab(t.id)}
                className={`-mb-px border-b-2 pb-2.5 pt-1 text-[0.9rem] font-medium transition-colors ${tab === t.id ? 'border-gold-soft text-cream' : 'border-transparent text-cream-mute hover:text-cream'}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div id={panelId} role="tabpanel" key={tab} className="min-h-[10.5rem] pt-5 text-cream-dim" style={{ animation: 'panel-in 0.45s var(--ease-out-quint) both' }}>
            {tab === 'how' && <p className="max-w-[34rem]">{feature.howItWorks}</p>}
            {(tab === 'capabilities' || tab === 'benefits') && (
              <ul className="space-y-2.5">
                {(tab === 'capabilities' ? feature.capabilities : feature.benefits).map((item) => (
                  <li key={item} className="flex gap-3">
                    <span className="mt-[0.66em] h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
            {tab === 'workflow' && (
              <ol className="space-y-2.5">
                {feature.workflow.map((step, i) => (
                  <li key={step} className="flex items-baseline gap-4">
                    <span className="w-5 shrink-0 font-display text-[1.15rem] leading-none text-gold-soft">{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        <div className={`relative min-[1000px]:col-span-7 ${flip ? 'min-[1000px]:order-1 min-[1000px]:col-start-1' : ''}`}>
          <div className="feature-visual relative mx-auto" style={{ maxWidth: feature.mock === 'pos' || feature.mock === 'customers' ? '34rem' : '40rem' }}>
            {/* backplate alternates with the composition */}
            <div
              aria-hidden
              className={`absolute ${flip ? '-right-5 -top-6 h-[70%] w-[62%] border border-gold/40' : '-bottom-7 -left-6 h-[78%] w-[58%] bg-burgundy-deep'}`}
            />
            <div className="feature-shot relative" style={{ transform: `rotate(${flip ? 0.8 : -0.8}deg)` }}>
              <FeatureVisual feature={feature} />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function Features() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray<HTMLElement>('.feature-chapter').forEach((chapter) => {
        const visual = chapter.querySelector('.feature-visual');
        const shot = chapter.querySelector('.feature-shot');
        // depth: the screen drifts against its backplate while the chapter passes
        gsap.fromTo(visual, { y: 50 }, { y: -50, ease: 'none', scrollTrigger: { trigger: chapter, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
        gsap.from(shot, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'power3.inOut', scrollTrigger: { trigger: chapter, start: 'top 68%', once: true } });
      });
    },
    { scope: root },
  );

  return (
    <section id="features" ref={root} className="pointer-events-auto relative bg-char-900">
      <div className="shell pb-[clamp(3rem,7vh,5rem)] pt-[clamp(5rem,13vh,9rem)]">
        <Heading title={site.features.title} intro={site.features.intro}>
          <DemoNote>
            Only the Restock Recommendation module follows real documentation (the SAW study). The other module descriptions and screens are placeholders, replaced from one file, <code className="text-cream">src/config/features.ts</code>.
          </DemoNote>
        </Heading>
      </div>
      {features.map((feature, i) => (
        <Chapter key={feature.id} feature={feature} index={i} />
      ))}
    </section>
  );
}
