'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { useExperience } from '@/lib/store';
import { site } from '@/config/site';

/** Full-screen loading state with real progress from the 3D model downloads. */
export function Loader() {
  const webgl = useExperience((s) => s.webgl);
  const progress = useExperience((s) => s.loadProgress);
  const ready = useExperience((s) => s.ready);
  const setReady = useExperience((s) => s.setReady);
  const [gone, setGone] = useState(false);
  const el = useRef<HTMLDivElement>(null);

  const done = webgl === false || (webgl === true && progress >= 100);

  // Never trap the visitor behind the loader: give up waiting after 12 seconds.
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 12000);
    return () => clearTimeout(t);
  }, [setReady]);

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setReady(true), 450);
    return () => clearTimeout(t);
  }, [done, setReady]);

  useEffect(() => {
    if (!ready || !el.current) return;
    const reduced = prefersReducedMotion();
    const tl = gsap.timeline({ onComplete: () => setGone(true) });
    tl.to(el.current, { autoAlpha: 0, duration: reduced ? 0.01 : 0.9, ease: 'power2.inOut' });
    // The one orchestrated entrance on the page: the hero copy rises out of its masks.
    if (!reduced) {
      tl.from('.hero-copy .line-mask > span', { yPercent: 105, duration: 1.1, ease: 'power4.out', stagger: 0.09 }, 0.25);
      tl.from('.hero-copy .hero-fade', { autoAlpha: 0, y: 14, duration: 0.8, ease: 'power2.out', stagger: 0.08 }, 0.7);
    }
    return () => {
      tl.kill();
    };
  }, [ready]);

  if (gone) return null;
  const shown = webgl === false ? 100 : progress;
  return (
    <div ref={el} className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-char-950 px-8" role="status" aria-live="polite">
      <p className="font-display text-[clamp(1.6rem,3vw,2.4rem)] text-cream">{site.brand}</p>
      <div className="mt-8 h-px w-[min(18rem,70vw)] bg-line">
        <div className="h-px origin-left bg-gold-soft transition-transform duration-500" style={{ transform: `scaleX(${shown / 100})` }} />
      </div>
      <p className="note mt-4 tabular-nums">
        {webgl === false ? 'Preparing the floor plan' : shown < 100 ? `Setting up the shop, ${shown}%` : 'Opening the doors'}
      </p>
    </div>
  );
}
