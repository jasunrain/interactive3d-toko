'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsap';
import { useExperience, type LoadStage } from '@/lib/store';
import { site } from '@/config/site';

/**
 * Bagian bar untuk setiap tahap loading. Tahap "engine" (mengunduh three.js) dan
 * "warmup" (compile shader) tidak punya kemajuan yang bisa diukur di tengah jalan,
 * jadi bar merayap pelan menuju ujung bagiannya selama menunggu, lalu langsung
 * melompat saat tahap benar-benar selesai. Bar tidak pernah terlihat macet.
 */
const RANGE: Record<LoadStage, [number, number]> = {
  check: [0, 4],
  engine: [4, 40],
  models: [40, 70],
  warmup: [70, 99],
  done: [100, 100],
};

const LABEL: Record<LoadStage, string> = {
  check: 'Memeriksa browser',
  engine: 'Memuat mesin 3D',
  models: 'Mengunduh model toko',
  warmup: 'Menyiapkan grafis',
  done: 'Membuka pintu',
};

/** Batas waktu: loader tidak pernah menahan pengunjung lebih dari ini. */
const GIVE_UP_MS = 25000;

export function Loader() {
  const webgl = useExperience((s) => s.webgl);
  const stage = useExperience((s) => s.loadStage);
  const progress = useExperience((s) => s.loadProgress);
  const ready = useExperience((s) => s.ready);
  const setReady = useExperience((s) => s.setReady);
  const [gone, setGone] = useState(false);
  const [shown, setShown] = useState(0);
  const el = useRef<HTMLDivElement>(null);

  const flat = webgl === false;
  const done = flat || stage === 'done';

  useEffect(() => {
    const t = setTimeout(() => setReady(true), GIVE_UP_MS);
    return () => clearTimeout(t);
  }, [setReady]);

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setReady(true), 350);
    return () => clearTimeout(t);
  }, [done, setReady]);

  // The displayed number: at least the real progress, and creeping towards 90 % of
  // the current stage's range while that stage has nothing to report.
  const stageStart = useRef({ stage, at: 0 });
  useEffect(() => {
    if (gone) return;
    let raf = 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const st = useExperience.getState();
      const key: LoadStage = st.webgl === false ? 'done' : st.loadStage;
      if (stageStart.current.stage !== key) stageStart.current = { stage: key, at: t };
      const [lo, hi] = RANGE[key];
      const real = lo + (hi - lo) * st.loadProgress;
      const creep = lo + (hi - lo) * 0.9 * (1 - Math.exp(-(t - stageStart.current.at) / 2500));
      const target = Math.max(real, creep);
      setShown((prev) => {
        const next = prev + (target - prev) * 0.12;
        return Math.abs(next - prev) < 0.05 ? prev : Math.max(prev, next);
      });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [gone]);

  useEffect(() => {
    if (!ready || !el.current) return;
    const tl = gsap.timeline({ onComplete: () => setGone(true) });
    tl.to(el.current, { autoAlpha: 0, duration: prefersReducedMotion() ? 0.01 : 0.8, ease: 'power2.inOut' });
    return () => {
      tl.kill();
    };
  }, [ready]);

  if (gone) return null;
  const pct = done ? 100 : Math.min(99, Math.floor(shown));
  const label = flat ? 'Menyiapkan denah toko' : LABEL[stage];
  return (
    <div ref={el} className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-char-950 px-8" role="status" aria-live="polite">
      <p className="font-display text-[clamp(1.6rem,3vw,2.4rem)] text-cream">{site.brand}</p>
      <div className="loader-track relative mt-8 h-[2px] w-[min(18rem,70vw)] overflow-hidden bg-line" aria-hidden>
        <div className="h-full origin-left bg-gold-soft" style={{ transform: `scaleX(${(done ? 100 : shown) / 100})` }} />
      </div>
      <p className="note mt-4 flex w-[min(18rem,70vw)] justify-between gap-4">
        <span>{label}</span>
        <span className="tabular-nums" aria-hidden>{pct}%</span>
      </p>
    </div>
  );
}
