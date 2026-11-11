'use client';
import dynamic from 'next/dynamic';
import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from '@/lib/gsap';
import { detectGraphics } from '@/lib/hooks';
import { motion, useExperience } from '@/lib/store';
import { Loader } from './ui/Loader';
import { Navbar } from './ui/Navbar';
import { ProgressRail } from './ui/ProgressRail';
import { ContactDialog } from './ui/ContactDialog';
import { Stage } from './sections/Stage';
import { Features } from './sections/Features';
import { Workflow } from './sections/Workflow';
import { Benefits } from './sections/Benefits';
import { FinalCTA } from './sections/FinalCTA';

// Heavy parts load on their own: the 3D scene (three.js) and the dashboard (Recharts).
const ShopCanvas = dynamic(() => import('./three/ShopCanvas'), { ssr: false });
const Reporting = dynamic(() => import('./sections/Reporting'), {
  ssr: false,
  loading: () => (
    <section className="bg-char-950">
      <div className="shell py-32">
        <div className="h-[36rem] animate-pulse rounded-md bg-char-850" role="status" aria-label="Loading the reporting dashboard" />
      </div>
    </section>
  ),
});

export default function Experience() {
  const root = useRef<HTMLDivElement>(null);
  const webgl = useExperience((s) => s.webgl);
  const setWebgl = useExperience((s) => s.setWebgl);

  useEffect(() => {
    const g = detectGraphics();
    setWebgl(g.webgl, g.softwareOnly);
  }, [setWebgl]);

  // Scroll choreography: everything scroll-driven on the page is wired up here.
  useGSAP(
    () => {
      if (webgl === null) return;
      const { setPhase, selectZone, setCanvasActive, setActiveSection } = useExperience.getState();
      const reduced = prefersReducedMotion();
      const scrub = reduced ? true : 0.9;
      const visible = { stage: true, finale: false };
      const syncCanvas = () => setCanvasActive(visible.stage || visible.finale);
      const phaseAt = (p: number) => (p < 0.08 ? 'hero' : p < 0.8 ? 'travel' : 'explore');

      // Hero → Explore: scroll position drives the camera path.
      const stage = gsap.timeline({
        scrollTrigger: {
          trigger: '#stage',
          start: 'top top',
          end: 'bottom bottom',
          scrub,
          // refresh() also fires onUpdate, so only follow scroll while the stage is on screen
          onUpdate: (self) => visible.stage && setPhase(phaseAt(self.progress)),
        },
      });
      stage.fromTo(motion, { stage: 0 }, { stage: 1, duration: 1, ease: 'none' }, 0);
      stage.to('.hero-copy', { autoAlpha: 0, y: -50, duration: 0.09, ease: 'none' }, 0.012);

      // Final scene: the shop closes up and the camera pulls back to the street.
      gsap.fromTo(motion, { finale: 0 }, { finale: 1, ease: 'none', scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'bottom bottom', scrub } });

      // Only render 3D while it can be seen.
      ScrollTrigger.create({
        trigger: '#stage',
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => {
          visible.stage = self.isActive;
          syncCanvas();
          // Once the stage has scrolled away the shop is no longer explorable: drop the selection and the markers.
          if (self.isActive) setPhase(phaseAt(stage.scrollTrigger?.progress ?? 0));
          else {
            selectZone(null);
            setPhase('travel');
          }
        },
      });
      ScrollTrigger.create({ trigger: '#contact', start: 'top bottom', end: 'bottom top', onToggle: (self) => { visible.finale = self.isActive; syncCanvas(); } });

      // Where the visitor is, for the navigation and the progress rail.
      ScrollTrigger.create({ trigger: '#stage', start: 'top center', end: 'bottom center', onUpdate: (self) => self.isActive && setActiveSection(self.progress < 0.5 ? 'home' : 'explore') });
      ['features', 'workflow', 'reporting', 'about', 'contact'].forEach((id) => {
        ScrollTrigger.create({ trigger: `#${id}`, start: 'top center', end: 'bottom center', onToggle: (self) => self.isActive && setActiveSection(id) });
      });
      gsap.fromTo('.progress-fill', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.2 } });

      return () => {
        motion.stage = 0;
        motion.finale = 0;
      };
    },
    { scope: root, dependencies: [webgl], revertOnUpdate: true },
  );

  // Section heights change as lazy sections arrive; keep ScrollTrigger's measurements current.
  useEffect(() => {
    let frame = 0;
    let height = document.documentElement.scrollHeight;
    const observer = new ResizeObserver(() => {
      const next = document.documentElement.scrollHeight;
      if (Math.abs(next - height) < 2) return;
      height = next;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    observer.observe(document.body);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={root}>
      <Loader />
      <div className="fixed inset-0 z-0">
        {webgl === true && <ShopCanvas />}
        {webgl === false && <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,#2a1114_0%,#161312_55%,#0f0d0c_100%)]" />}
      </div>
      <Navbar />
      <ProgressRail />
      <main className="pointer-events-none relative z-10">
        <Stage />
        <Features />
        <Workflow />
        {/* A stable wrapper owns the id: the lazy section swaps its placeholder for the real thing, and scroll tracking must not lose its target. */}
        <div id="reporting" className="pointer-events-auto">
          <Reporting />
        </div>
        <Benefits />
        <FinalCTA />
      </main>
      <ContactDialog />
    </div>
  );
}
