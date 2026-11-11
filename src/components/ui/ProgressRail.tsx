'use client';
import { site } from '@/config/site';
import { useExperience } from '@/lib/store';
import { scrollToSection } from '@/lib/gsap';
import { goToShopView } from './Navbar';

/**
 * Shows where the visitor is in the experience: a thin page-progress bar on every
 * screen, plus a labelled tick for each section on larger ones.
 * The `.progress-fill` elements are driven by ScrollTrigger in Experience.tsx.
 */
export function ProgressRail() {
  const active = useExperience((s) => s.activeSection);
  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent" aria-hidden>
        <div className="progress-fill h-full origin-left scale-x-0 bg-gold-soft" />
      </div>
      <nav aria-label="Progress" className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-1 min-[900px]:flex">
        {site.nav.map((item) => {
          const on = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => (item.id === 'explore' ? goToShopView() : scrollToSection(item.id))}
              aria-current={on ? 'step' : undefined}
              className="group flex h-6 items-center gap-3"
            >
              <span className={`rounded-sm bg-char-950/85 px-1.5 py-0.5 text-[0.75rem] font-medium leading-none transition-opacity duration-300 ${on ? 'text-cream min-[1640px]:opacity-100' : 'text-cream-dim'} opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100`}>
                {item.label}
              </span>
              <span className={`h-px transition-all duration-300 ${on ? 'w-8 bg-gold-soft' : 'w-4 bg-cream-mute group-hover:w-6 group-hover:bg-cream'}`} />
            </button>
          );
        })}
      </nav>
    </>
  );
}
