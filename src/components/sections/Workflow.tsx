'use client';
import { useRef, useState } from 'react';
import { workflowSteps } from '@/config/workflow';
import { zoneById } from '@/config/zones';
import { site } from '@/config/site';
import { gsap, ScrollTrigger, useGSAP, scrollToSection } from '@/lib/gsap';
import { useCompact, useReducedMotion } from '@/lib/hooks';
import { useExperience } from '@/lib/store';
import { Heading, DemoNote } from '@/components/ui/Heading';
import { PlayIcon, ShopIcon } from '@/components/ui/icons';

const n = workflowSteps.length;

function showInShop(zone: (typeof workflowSteps)[number]['zone']) {
  scrollToSection('explore');
  window.setTimeout(() => useExperience.getState().selectZone(zone), 700);
}

/**
 * The business workflow as order tickets on a butcher's rail.
 * Desktop: the section pins and scrolling moves through the seven stages.
 * Phones and reduced-motion: the same tickets as a plain vertical sequence.
 */
export function Workflow() {
  const compact = useCompact();
  const reduced = useReducedMotion();
  const pinned = !compact && !reduced;
  const [active, setActive] = useState(0);
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);

  useGSAP(
    () => {
      if (!pinned) {
        if (!reduced) gsap.fromTo('.wf-fill-v', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.wf-list', start: 'top 70%', end: 'bottom 60%', scrub: 0.5 } });
        return;
      }
      const setFill = gsap.quickSetter('.wf-fill', 'scaleX');
      trigger.current = ScrollTrigger.create({
        trigger: '.wf-pin',
        start: 'top top',
        end: '+=2200',
        pin: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          setFill(self.progress);
          setActive(Math.min(n - 1, Math.floor(self.progress * n * 0.9999)));
        },
      });
      return () => {
        trigger.current = null;
      };
    },
    { scope: root, dependencies: [pinned, reduced], revertOnUpdate: true },
  );

  const goTo = (i: number) => {
    const st = trigger.current;
    if (!st) return setActive(i);
    gsap.to(window, { scrollTo: st.start + ((i + 0.5) / n) * (st.end - st.start), duration: 0.8, ease: 'power2.inOut', overwrite: true });
  };
  const play = () => {
    const st = trigger.current;
    if (!st) return;
    gsap.fromTo(window, { scrollTo: st.start + 2 }, { scrollTo: st.end - 2, duration: 9, ease: 'none', overwrite: true });
  };

  const step = workflowSteps[active];

  return (
    <section id="workflow" ref={root} className="pointer-events-auto relative bg-char-850">
      {pinned ? (
        <div className="wf-pin flex h-screen flex-col justify-center overflow-hidden">
          <div className="shell">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <Heading title={site.workflow.title} />
              <button type="button" className="btn btn-quiet mb-1" onClick={play}>
                <PlayIcon width={14} height={14} /> Play the sequence
              </button>
            </div>

            {/* the rail */}
            <div className="relative mt-[clamp(1.5rem,4vh,3rem)]">
              <div className="h-[5px] rounded-full bg-char-700" />
              <div className="wf-fill absolute inset-x-0 top-0 h-[5px] origin-left scale-x-0 rounded-full bg-gradient-to-r from-burgundy-bright to-gold-soft" />
              <ol className="mt-[22px] grid grid-cols-7 gap-3">
                {workflowSteps.map((s, i) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      className="wf-ticket min-h-[6.2rem]"
                      data-state={i === active ? 'active' : i < active ? 'done' : 'todo'}
                      aria-current={i === active ? 'step' : undefined}
                      onClick={() => goTo(i)}
                    >
                      <span className="wf-num block">{i + 1}</span>
                      <span className="mt-2 block text-[0.875rem] font-semibold leading-tight">{s.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            {/* detail for the active stage */}
            <div key={step.id} className="mt-[clamp(2rem,5vh,3.5rem)] grid gap-8 min-[1000px]:grid-cols-12" style={{ animation: 'panel-in 0.5s var(--ease-out-quint) both' }} aria-live="polite">
              <div className="min-[1000px]:col-span-7">
                <p className="text-[0.875rem] font-medium text-gold-soft">Step {active + 1} of {n}</p>
                <h3 className="h-chapter mt-2 text-cream">{step.title}</h3>
                <p className="lede mt-3">{step.detail}</p>
              </div>
              <dl className="grid content-start gap-4 border-l border-line pl-6 text-[0.9375rem] min-[1000px]:col-span-4 min-[1000px]:col-start-9">
                <div>
                  <dt className="note">Where it happens</dt>
                  <dd>
                    <button type="button" className="link inline-flex items-center gap-2" onClick={() => showInShop(step.zone)}>
                      <ShopIcon width={15} height={15} /> {zoneById[step.zone].area}
                    </button>
                  </dd>
                </div>
                <div>
                  <dt className="note">What the application records</dt>
                  <dd className="text-cream">{step.record}</dd>
                </div>
              </dl>
            </div>
            <DemoNote>The sequence follows the brief. The wording of each step is a placeholder until the documented workflow is added in <code className="text-cream">src/config/workflow.ts</code>.</DemoNote>
          </div>
        </div>
      ) : (
        <div className="shell py-[clamp(4.5rem,11vh,8rem)]">
          <Heading title={site.workflow.title} intro={site.workflow.intro}>
            <DemoNote>The sequence follows the brief. The wording of each step is a placeholder.</DemoNote>
          </Heading>
          <ol className="wf-list relative mt-12 space-y-4 pl-8">
            <div aria-hidden className="absolute bottom-2 left-[7px] top-2 w-[3px] rounded-full bg-char-700" />
            <div aria-hidden className={`wf-fill-v absolute bottom-2 left-[7px] top-2 w-[3px] origin-top rounded-full bg-gradient-to-b from-burgundy-bright to-gold-soft ${reduced ? '' : 'scale-y-0'}`} />
            {workflowSteps.map((s, i) => (
              <li key={s.id} className="relative rounded-sm border border-line bg-char-800 p-5">
                <span aria-hidden className="absolute -left-[29px] top-6 h-[11px] w-[11px] rounded-full border-2 border-gold-soft bg-char-850" />
                <div className="flex items-baseline gap-4">
                  <span className="font-display text-[1.6rem] leading-none text-gold-soft">{i + 1}</span>
                  <h3 className="font-display text-[1.35rem] leading-tight text-cream">{s.title}</h3>
                </div>
                <p className="mt-2 text-cream-dim">{s.detail}</p>
                <p className="note mt-3">{zoneById[s.zone].area}. Records: {s.record.toLowerCase()}.</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
