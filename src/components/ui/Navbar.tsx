'use client';
import { useEffect, useState } from 'react';
import { site } from '@/config/site';
import { useExperience } from '@/lib/store';
import { scrollToSection } from '@/lib/gsap';
import { CloseIcon, MenuIcon, ShopIcon } from './icons';

/** Returns to the overview of the open shop from anywhere on the page. */
export function goToShopView() {
  useExperience.getState().selectZone(null);
  scrollToSection('explore');
}

export function Navbar() {
  const active = useExperience((s) => s.activeSection);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Over the 3D scenes the bar is clear; over the reading sections it gets a solid back so text never runs under it.
  const solid = active !== 'home' && active !== 'explore' && active !== 'contact';

  const go = (id: string) => {
    setOpen(false);
    if (id === 'explore') goToShopView();
    else scrollToSection(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div className="pointer-events-none absolute inset-0 h-28 bg-gradient-to-b from-char-950/90 via-char-950/45 to-transparent" />
      <div className={`pointer-events-none absolute inset-x-0 top-0 h-[4.5rem] border-b border-line bg-char-950/90 backdrop-blur-md transition-opacity duration-500 ${solid ? 'opacity-100' : 'opacity-0'}`} />
      <div className="shell relative flex h-[4.5rem] items-center justify-between gap-6">
        <button type="button" onClick={() => go('home')} className="whitespace-nowrap font-display text-[1.2rem] leading-none text-cream" aria-label={`${site.brand}, back to the top`}>
          {site.brand}
        </button>

        <nav aria-label="Sections" className="hidden items-center gap-1 min-[1120px]:flex">
          {site.nav.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              aria-current={active === item.id ? 'true' : undefined}
              className={`relative px-3 py-2 text-[0.9rem] font-medium transition-colors ${active === item.id ? 'text-cream' : 'text-cream-dim hover:text-cream'}`}
            >
              {item.label}
              <span className={`absolute inset-x-3 -bottom-0.5 h-px origin-left bg-gold-soft transition-transform duration-300 ${active === item.id ? 'scale-x-100' : 'scale-x-0'}`} />
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button type="button" onClick={goToShopView} className="btn btn-quiet !border-gold/50 !text-cream max-[479px]:!px-3" title="Return to the 3D shop" aria-label="Shop view: return to the 3D shop">
            <ShopIcon />
            <span className="max-[479px]:hidden">Shop view</span>
          </button>
          <button type="button" className="btn btn-quiet !px-3 min-[1120px]:hidden" aria-label="Open the menu" aria-expanded={open} onClick={() => setOpen(true)}>
            <MenuIcon />
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-char-950/97 backdrop-blur-md min-[1120px]:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="shell flex h-[4.5rem] items-center justify-between">
            <span className="font-display text-[1.2rem]">{site.brand}</span>
            <button type="button" className="btn btn-quiet !px-3" aria-label="Close the menu" onClick={() => setOpen(false)} autoFocus>
              <CloseIcon />
            </button>
          </div>
          <nav aria-label="Sections" className="shell flex flex-1 flex-col justify-center gap-1 pb-16">
            {site.nav.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`border-b border-line py-4 text-left font-display text-[1.9rem] leading-none ${active === item.id ? 'text-gold-soft' : 'text-cream'}`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
