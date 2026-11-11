import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { useGSAP } from '@gsap/react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, useGSAP);
  // Follow real time even when frames are slow, so the loader and transitions
  // always finish on schedule instead of stretching out on weak hardware.
  gsap.ticker.lagSmoothing(0);
}

export { gsap, ScrollTrigger, useGSAP };

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Smoothly scroll to a section by its id. The long hero → explore move doubles as the camera fly-in. */
export function scrollToSection(id: string, opts: { duration?: number } = {}) {
  if (typeof window === 'undefined') return;
  const el = document.getElementById(id);
  if (!el) return;
  const top = id === 'home' ? 0 : el.getBoundingClientRect().top + window.scrollY;
  const distance = Math.abs(top - window.scrollY);
  const reduced = prefersReducedMotion();
  const duration = reduced ? 0 : opts.duration ?? Math.min(2.4, 0.6 + distance / 2600);
  gsap.to(window, { scrollTo: { y: top, autoKill: true }, duration, ease: 'power2.inOut', overwrite: true });
}
