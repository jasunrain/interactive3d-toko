'use client';
import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import { detectGraphics } from '@/lib/hooks';
import { useExperience } from '@/lib/store';
import { enterShop } from '@/lib/gsap';
import { Loader } from './ui/Loader';
import { TopBar } from './ui/TopBar';
import { AreaNav } from './ui/AreaNav';
import { ZonePanel } from './ui/ZonePanel';
import { TourBar } from './ui/TourBar';
import { FloorPlan } from './ui/FloorPlan';
import { ContactDialog } from './ui/ContactDialog';

// three.js dimuat terpisah supaya tampilan pertama tidak menunggunya.
const loadCanvas = () => import('./three/ShopCanvas');
const ShopCanvas = dynamic(loadCanvas, { ssr: false });

/**
 * Seluruh situs adalah satu layar: toko 3D di belakang, lapisan antarmuka di depan.
 * Tidak ada scroll. Kamera masuk sendiri setelah loading; pengunjung memilih area atau mengikuti tur.
 */
export default function Experience() {
  const webgl = useExperience((s) => s.webgl);
  const phase = useExperience((s) => s.phase);
  const setWebgl = useExperience((s) => s.setWebgl);
  const setCanvasActive = useExperience((s) => s.setCanvasActive);
  const setLowPower = useExperience((s) => s.setLowPower);
  const ready = useExperience((s) => s.ready);

  useEffect(() => {
    const g = detectGraphics();
    // Mulai unduh kode 3D sekarang juga, jangan tunggu render berikutnya.
    if (g.webgl) {
      useExperience.getState().setLoad('engine');
      void loadCanvas();
    } else {
      useExperience.getState().setLoad('done', 1);
    }
    setWebgl(g.webgl, g.softwareOnly);
    // Tanpa akselerasi GPU penuh: tetap 3D, tapi langsung mode ringan (tanpa bayangan, resolusi rendah).
    if (g.softwareOnly) setLowPower(true);
  }, [setWebgl, setLowPower]);

  // Begitu loader selesai, kamera langsung terbang masuk ke toko. Tidak perlu klik.
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => enterShop(), 500);
    return () => clearTimeout(t);
  }, [ready]);

  // Berhenti merender saat tab tidak terlihat.
  useEffect(() => {
    const sync = () => setCanvasActive(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, [setCanvasActive]);

  const flat = webgl === false;
  const exploring = phase === 'explore';

  return (
    <div className="fixed inset-0 overflow-hidden">
      <Loader />
      <div className="absolute inset-0 z-0">
        {webgl === true && <ShopCanvas />}
        {flat && <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,#2a1114_0%,#161312_55%,#0f0d0c_100%)]" />}
      </div>

      <main className="pointer-events-none absolute inset-0 z-10">
        {flat && (
          <div className={`absolute inset-0 flex items-center justify-center pt-24 transition-opacity duration-700 min-[900px]:pl-64 ${exploring ? 'pointer-events-auto opacity-100' : 'opacity-25'}`}>
            <FloorPlan interactive={exploring} />
          </div>
        )}
        <AreaNav />
        <ZonePanel />
        <TourBar />
      </main>

      <TopBar />
      <ContactDialog />
    </div>
  );
}
