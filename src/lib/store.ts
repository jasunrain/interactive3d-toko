import { create } from 'zustand';
import type { ZoneId } from '@/config/zones';

/**
 * hero    – tampak depan toko, teks pembuka terlihat
 * travel  – kamera sedang terbang masuk atau keluar
 * explore – toko terbuka, area bisa diklik
 */
export type Phase = 'hero' | 'travel' | 'explore';

/**
 * Tahap loading, berurutan:
 * check  – memeriksa dukungan WebGL
 * engine – mengunduh kode 3D (three.js)
 * models – mengunduh model GLB
 * warmup – menggabungkan mesh, compile shader GPU, frame pertama
 * done   – siap, loader boleh hilang
 */
export type LoadStage = 'check' | 'engine' | 'models' | 'warmup' | 'done';

type ExperienceState = {
  /** null sampai pengecekan kemampuan grafis selesai di browser. */
  webgl: boolean | null;
  /** WebGL ada tetapi hanya lewat software, jadi denah 2D yang ditampilkan kecuali pengunjung meminta 3D. */
  softwareOnly: boolean;
  /** Perangkat tidak kuat menjaga frame rate: bayangan dimatikan, resolusi diturunkan. */
  lowPower: boolean;
  /** Loader selesai (model siap, atau denah 2D dipakai). */
  ready: boolean;
  phase: Phase;
  activeZone: ZoneId | null;
  hoverZone: ZoneId | null;
  /** Langkah tur terpandu yang sedang tampil, atau null jika tur tidak berjalan. */
  tourStep: number | null;
  /** Canvas 3D boleh merender. */
  canvasActive: boolean;
  contact: null | 'demo' | 'contact';
  loadStage: LoadStage;
  /** Kemajuan di dalam tahap saat ini, 0–1. */
  loadProgress: number;
  /** Semua model sudah dimuat: mesh statis boleh digabung. */
  modelsReady: boolean;
  setLoad: (stage: LoadStage, progress?: number) => void;
  setModelsReady: (v: boolean) => void;
  setWebgl: (v: boolean, softwareOnly?: boolean) => void;
  setLowPower: (v: boolean) => void;
  setReady: (v: boolean) => void;
  setPhase: (p: Phase) => void;
  /** Pilihan pengunjung. Menghentikan tur yang sedang berjalan. */
  selectZone: (z: ZoneId | null) => void;
  setHover: (z: ZoneId | null) => void;
  /** Menjalankan tur ke langkah tertentu dan mengarahkan kamera ke area langkah itu. */
  setTour: (step: number | null, zone?: ZoneId | null) => void;
  setCanvasActive: (v: boolean) => void;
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
  tourStep: null,
  canvasActive: true,
  contact: null,
  loadStage: 'check',
  loadProgress: 0,
  modelsReady: false,
  setLoad: (loadStage, loadProgress = 0) =>
    set((s) => (s.loadStage === loadStage && s.loadProgress === loadProgress ? s : { loadStage, loadProgress })),
  setModelsReady: (modelsReady) => set({ modelsReady }),
  setWebgl: (webgl, softwareOnly = false) => set({ webgl, softwareOnly }),
  setLowPower: (lowPower) => set((s) => (s.lowPower === lowPower ? s : { lowPower })),
  setReady: (ready) => set({ ready }),
  setPhase: (phase) =>
    set((s) =>
      s.phase === phase
        ? s
        : { phase, activeZone: phase === 'explore' ? s.activeZone : null, tourStep: phase === 'explore' ? s.tourStep : null, hoverZone: null },
    ),
  selectZone: (activeZone) => set({ activeZone, hoverZone: null, tourStep: null }),
  setHover: (hoverZone) => set((s) => (s.hoverZone === hoverZone ? s : { hoverZone })),
  setTour: (tourStep, zone) => set(tourStep === null ? { tourStep: null, activeZone: null } : { tourStep, activeZone: zone ?? null, hoverZone: null }),
  setCanvasActive: (canvasActive) => set((s) => (s.canvasActive === canvasActive ? s : { canvasActive })),
  openContact: (contact) => set({ contact }),
}));

/**
 * Nilai animasi per frame. Sengaja di luar state React: GSAP menulisnya dan
 * render loop membacanya tanpa re-render.
 */
export const motion = {
  /** 0 → tampak depan, 1 → toko terbuka dari atas. Diatur oleh enterShop. */
  stage: 0,
  /** Sisa dari versi lama dengan adegan penutup; sekarang selalu 0. */
  finale: 0,
  /** 0 → 1 selama kamera berhenti di area yang dipilih. */
  focus: 0,
};
