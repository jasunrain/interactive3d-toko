'use client';
import { useRef, type ReactNode } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '@/lib/gsap';
import { site } from '@/config/site';

/** Section heading whose title rises out of a mask the first time it scrolls into view. */
export function Heading({ title, intro, children, className = '' }: { title: string; intro?: string; children?: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from('.line-mask > span', { yPercent: 105, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: ref.current, start: 'top 82%', once: true } });
      if (ref.current?.querySelector('.heading-fade')) gsap.from('.heading-fade', { autoAlpha: 0, y: 12, duration: 0.8, delay: 0.25, ease: 'power2.out', scrollTrigger: { trigger: ref.current, start: 'top 82%', once: true } });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className={className}>
      <h2 className="h-section max-w-[22ch] text-cream">
        <span className="line-mask"><span>{title}</span></span>
      </h2>
      {intro && <p className="heading-fade lede mt-5">{intro}</p>}
      {children && <div className="heading-fade">{children}</div>}
    </div>
  );
}

/** One plain sentence telling the visitor that what follows is sample content. */
export function DemoNote({ children }: { children: ReactNode }) {
  if (!site.demoContent) return null;
  return (
    <p className="mt-6 flex max-w-[44rem] items-start gap-3 text-[0.875rem] text-cream-dim">
      <span className="sample mt-0.5 shrink-0">Sample content</span>
      <span>{children}</span>
    </p>
  );
}
