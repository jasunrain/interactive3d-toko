'use client';
import { useEffect, useState } from 'react';
import { site } from '@/config/site';
import { workflowSteps } from '@/config/workflow';
import { zoneById } from '@/config/zones';
import { useExperience } from '@/lib/store';
import { goToTourStep, prefersReducedMotion } from '@/lib/gsap';
import { BackIcon, CloseIcon, NextIcon, PauseIcon, PlayIcon } from './icons';

/** Lama setiap langkah saat tur berjalan otomatis. */
const STEP_MS = 7000;

/**
 * Tur terpandu: kamera berpindah dari area ke area mengikuti alur kerja,
 * dengan satu keterangan per langkah di bawah layar.
 */
export function TourBar() {
  const step = useExperience((s) => s.tourStep);
  const [playing, setPlaying] = useState(true);
  const last = workflowSteps.length - 1;

  // Tur baru selalu dimulai dalam keadaan berjalan, kecuali pengunjung memilih gerak minimal.
  const active = step !== null;
  useEffect(() => {
    if (active) setPlaying(!prefersReducedMotion());
  }, [active]);

  useEffect(() => {
    if (step === null || !playing) return;
    if (step >= last) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => goToTourStep(step + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [step, playing, last]);

  useEffect(() => {
    if (step === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') goToTourStep(null);
      else if (e.key === 'ArrowRight') goToTourStep(Math.min(last, step + 1));
      else if (e.key === 'ArrowLeft') goToTourStep(Math.max(0, step - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, last]);

  if (step === null) return null;
  const s = workflowSteps[step];
  const atEnd = step === last;

  return (
    <section
      aria-label={`Tur: langkah ${step + 1} dari ${workflowSteps.length}`}
      className="panel pointer-events-auto absolute inset-x-3 bottom-3 rounded-md px-5 pb-4 pt-4 min-[700px]:inset-x-auto min-[700px]:bottom-6 min-[700px]:left-1/2 min-[700px]:w-[40rem] min-[700px]:-translate-x-1/2 min-[700px]:px-6"
      style={{ animation: 'panel-in 0.5s var(--ease-out-quint) both' }}
    >
      <div className="flex items-center justify-between gap-4">
        <p className="text-[0.8125rem] text-cream-mute">
          <span className="font-semibold text-gold-soft">Langkah {step + 1}</span> dari {workflowSteps.length} · {zoneById[s.zone].area}
        </p>
        <button type="button" className="-mr-2 grid h-9 w-9 place-items-center text-cream-dim hover:text-cream" aria-label="Akhiri tur" onClick={() => goToTourStep(null)}>
          <CloseIcon />
        </button>
      </div>

      <div className="mt-2 flex gap-1" aria-hidden>
        {workflowSteps.map((w, i) => (
          <span key={w.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-line">
            <span
              key={i === step ? `${step}-${playing}` : undefined}
              className="block h-full origin-left bg-gold-soft"
              style={
                i < step ? undefined
                : i === step && playing && !atEnd ? { animation: `tour-fill ${STEP_MS}ms linear both` }
                : { transform: i === step ? 'scaleX(1)' : 'scaleX(0)' }
              }
            />
          </span>
        ))}
      </div>

      <div aria-live="polite">
        <h3 key={s.id} className="mt-3 text-[1.45rem] leading-tight">{s.title}</h3>
        <p className="mt-1 text-[0.9375rem] text-cream-dim">{s.detail}</p>
        <p className="mt-2 text-[0.8125rem] text-cream-mute">
          {site.tour.recorded}: <span className="text-cream">{s.record}</span>
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <button type="button" className="btn btn-quiet !min-h-10 !px-3" aria-label="Langkah sebelumnya" disabled={step === 0} onClick={() => goToTourStep(step - 1)}>
          <BackIcon />
        </button>
        {!atEnd && (
          <button type="button" className="btn btn-quiet !min-h-10 !px-3" aria-label={playing ? 'Jeda tur' : 'Lanjutkan tur otomatis'} onClick={() => setPlaying((p) => !p)}>
            {playing ? <PauseIcon width={14} height={14} /> : <PlayIcon width={14} height={14} />}
          </button>
        )}
        <span className="flex-1" />
        {atEnd ? (
          <button type="button" className="btn btn-primary !min-h-10" onClick={() => goToTourStep(null)}>Selesai, jelajahi sendiri</button>
        ) : (
          <button type="button" className="btn btn-primary !min-h-10" onClick={() => goToTourStep(step + 1)}>
            Lanjut <NextIcon />
          </button>
        )}
      </div>
    </section>
  );
}
