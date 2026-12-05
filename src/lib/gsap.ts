import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { motion, useExperience } from './store';
import { workflowSteps } from '@/config/workflow';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(useGSAP);
  // Ikuti waktu nyata walau frame lambat, supaya loader dan transisi selesai tepat waktu di perangkat lemah.
  gsap.ticker.lagSmoothing(0);
}

export { gsap, useGSAP };

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Posisi kamera di jalur saat toko terbuka penuh (lihat PATH di CameraRig). */
const OPEN = 0.86;

const flightTime = (seconds: number) => (prefersReducedMotion() || useExperience.getState().webgl === false ? 0.01 : seconds);

/**
 * Kamera terbang dari depan toko ke dalam. Dijalankan otomatis begitu loader selesai.
 * `then` dijalankan setelah toko terbuka; panggilan kedua selama penerbangan hanya
 * menambah `then`, tidak memulai ulang animasinya.
 */
let pending: (() => void)[] = [];
export function enterShop(then?: () => void) {
  const s = useExperience.getState();
  if (s.phase === 'explore') {
    then?.();
    return;
  }
  if (then) pending.push(then);
  if (s.phase === 'travel') return;
  s.setPhase('travel');
  gsap.to(motion, {
    stage: OPEN,
    duration: flightTime(3.4),
    ease: 'power2.inOut',
    overwrite: true,
    onComplete: () => {
      useExperience.getState().setPhase('explore');
      const queued = pending;
      pending = [];
      queued.forEach((fn) => fn());
    },
  });
}

/** Membuka langkah tur ke-`step` (atau menghentikan tur dengan null). */
export function goToTourStep(step: number | null) {
  const s = useExperience.getState();
  if (step === null) {
    s.setTour(null);
    return;
  }
  const i = Math.max(0, Math.min(workflowSteps.length - 1, step));
  s.setTour(i, workflowSteps[i].zone);
}

/** Memulai tur dari langkah pertama, menunggu kamera selesai masuk jika perlu. */
export function startTour() {
  enterShop(() => goToTourStep(0));
}
