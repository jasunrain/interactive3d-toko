import { create } from 'zustand';
import type { ZoneId } from '@/config/zones';

export type Phase = 'hero' | 'travel' | 'explore';

type ExperienceState = {
  /** null until the capability check has run on the client. */
  webgl: boolean | null;
  /** WebGL is available but only in software, so the floor plan is shown unless the visitor asks for 3D. */
  softwareOnly: boolean;
  /** Set when the scene could not hold a usable frame rate: shadows off, lower resolution. */
  lowPower: boolean;
  /** Loader finished (models ready, or the 2D fallback is in use). */
  ready: boolean;
  phase: Phase;
  activeZone: ZoneId | null;
  hoverZone: ZoneId | null;
  /** The 3D canvas is on screen (hero/explore or final scene), so it should render. */
  canvasActive: boolean;
  activeSection: string;
  contact: null | 'demo' | 'contact';
  /** 0–100 while 3D models download. */
  loadProgress: number;
  setLoadProgress: (n: number) => void;
  setWebgl: (v: boolean, softwareOnly?: boolean) => void;
  setLowPower: (v: boolean) => void;
  setReady: (v: boolean) => void;
  setPhase: (p: Phase) => void;
  selectZone: (z: ZoneId | null) => void;
  setHover: (z: ZoneId | null) => void;
  setCanvasActive: (v: boolean) => void;
  setActiveSection: (s: string) => void;
  openContact: (c: null | 'demo' | 'contact') => void;
};

export const useExperience = create<ExperienceState>((set) => ({
  webgl: null,
  softwareOnly: false,
  lowPower: false,
  ready: false,
  phase: 'hero',
  activeZone: null,
  hoverZone: null,
  canvasActive: true,
  activeSection: 'home',
  contact: null,
  loadProgress: 0,
  setLoadProgress: (loadProgress) => set((s) => (s.loadProgress === loadProgress ? s : { loadProgress })),
  setWebgl: (webgl, softwareOnly = false) => set({ webgl, softwareOnly }),
  setLowPower: (lowPower) => set((s) => (s.lowPower === lowPower ? s : { lowPower })),
  setReady: (ready) => set({ ready }),
  setPhase: (phase) => set((s) => (s.phase === phase ? s : { phase, activeZone: phase === 'explore' ? s.activeZone : null, hoverZone: null })),
  selectZone: (activeZone) => set({ activeZone, hoverZone: null }),
  setHover: (hoverZone) => set((s) => (s.hoverZone === hoverZone ? s : { hoverZone })),
  setCanvasActive: (canvasActive) => set((s) => (s.canvasActive === canvasActive ? s : { canvasActive })),
  setActiveSection: (activeSection) => set((s) => (s.activeSection === activeSection ? s : { activeSection })),
  openContact: (contact) => set({ contact }),
}));

/**
 * Per-frame animation values. Kept outside React state on purpose: GSAP writes
 * them on scroll and the render loop reads them, with no re-renders in between.
 */
export const motion = {
  /** 0 → street view, 1 → overview of the open shop. Driven by ScrollTrigger. */
  stage: 0,
  /** 0 → 1 as the final scene scrolls into view. */
  finale: 0,
  /** 0 → 1 while the camera is parked on a selected area. */
  focus: 0,
};
