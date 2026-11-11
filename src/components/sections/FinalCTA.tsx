'use client';
import { site } from '@/config/site';
import { useExperience } from '@/lib/store';
import { Heading } from '@/components/ui/Heading';

/** Closing scene. Transparent, so the 3D shop (closed up again, seen from the street) shows through. */
export function FinalCTA() {
  const openContact = useExperience((s) => s.openContact);
  return (
    <section id="contact" className="pointer-events-none relative flex min-h-[100svh] flex-col">
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-char-950 via-char-950/55 to-char-900" style={{ maskImage: 'linear-gradient(to bottom, black 0, rgba(0,0,0,0.25) 18%, rgba(0,0,0,0.25) 45%, black 100%)' }} />
      <div aria-hidden className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-char-900 to-transparent" />
      <div className="shell relative flex flex-1 flex-col justify-end pb-14 pt-40">
        <Heading title={site.cta.headline} intro={site.cta.description}>
          <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={() => openContact('demo')}>{site.cta.primary}</button>
            <button type="button" className="btn btn-ghost" onClick={() => openContact('contact')}>{site.cta.secondary}</button>
          </div>
        </Heading>

        <footer className="pointer-events-auto mt-16 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-t border-line pt-6">
          <p className="font-display text-[1.15rem] text-cream">{site.brand}</p>
          <p className="note max-w-[38rem]">
            {site.demoContent && 'Apart from the restock method, the module descriptions, the workflow wording and every dashboard figure on this site are sample content. '}
            3D props follow the conventions of the CC0 Butcher&rsquo;s Shop and Deli Counter pack from 3dassets.dev.
          </p>
        </footer>
      </div>
    </section>
  );
}
