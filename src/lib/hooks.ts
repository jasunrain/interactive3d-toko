'use client';
import { useEffect, useState } from 'react';

export function useMediaQuery(query: string, initial = false) {
  const [matches, setMatches] = useState(initial);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);
  return matches;
}

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');
/** Phones and small tablets get the simplified 3D scene and touch-first controls. */
export const COMPACT_QUERY = '(max-width: 900px)';
export const useCompact = () => useMediaQuery(COMPACT_QUERY);
/** Client-only components can read the real value on first render. */
export const useCompactNow = () => useMediaQuery(COMPACT_QUERY, typeof window !== 'undefined' && window.matchMedia(COMPACT_QUERY).matches);

export type Graphics = { webgl: boolean; /** WebGL exists but only through a software renderer (no GPU acceleration). */ softwareOnly: boolean };

/** Debug/test switches: `?webgl=off` shows the floor plan, `?webgl=force` runs 3D even on a software renderer, `?dpr=0.5` caps the pixel ratio. */
export function debugParam(name: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return new URLSearchParams(window.location.search).get(name);
  } catch {
    return null;
  }
}

const canCreate = (strict: boolean) => {
  try {
    const attrs = { failIfMajorPerformanceCaveat: strict };
    // a canvas keeps the first context type it hands out, so probe each type on its own canvas
    return !!(document.createElement('canvas').getContext('webgl2', attrs) || document.createElement('canvas').getContext('webgl', attrs));
  } catch {
    return false;
  }
};

/**
 * Decides between the 3D shop and the 2D floor plan. The 3D shop is shown whenever
 * WebGL exists at all. When the browser reports it without full GPU acceleration
 * (common on laptops with blocklisted drivers), `softwareOnly` is set and the scene
 * starts in low-power mode instead of falling back to the floor plan. Only a browser
 * with no WebGL gets the floor plan.
 */
export function detectGraphics(): Graphics {
  const forced = debugParam('webgl');
  if (forced === 'off') return { webgl: false, softwareOnly: false };
  if (canCreate(true)) return { webgl: true, softwareOnly: false };
  const any = canCreate(false);
  return { webgl: any, softwareOnly: any && forced !== 'force' };
}
