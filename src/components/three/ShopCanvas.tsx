'use client';
import * as THREE from 'three';
import { Component, useEffect, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor, useProgress } from '@react-three/drei';
import { KitProvider, palette } from './kit';
import { Shell } from './Shell';
import { DisplayCounter, Cashier, CustomerArea, PrepArea, StorageRoom, Office, AnalyticsRoom } from './Areas';
import { CameraRig } from './CameraRig';
import { Lighting } from './Lighting';
import { ZoneLayer } from './ZoneLayer';
import { preloadModels } from './GLBProp';
import { useExperience } from '@/lib/store';
import { debugParam, useCompactNow, useReducedMotion } from '@/lib/hooks';

preloadModels();

/** Reports model download progress to the page loader (kept out of the main bundle on purpose). */
function ProgressBridge() {
  const { progress, active, total, loaded } = useProgress();
  const setLoadProgress = useExperience((s) => s.setLoadProgress);
  useEffect(() => {
    setLoadProgress(total > 0 && !active && loaded >= total ? 100 : Math.min(99, Math.round(progress)));
  }, [progress, active, total, loaded, setLoadProgress]);
  return null;
}

/** If anything inside the canvas throws, switch the site to the 2D floor plan instead of a blank page. */
class CanvasBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error('[shop] 3D scene failed, falling back to the floor plan.', error);
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function ShopCanvas() {
  const compact = useCompactNow();
  const reducedMotion = useReducedMotion();
  const canvasActive = useExperience((s) => s.canvasActive);
  const setWebgl = useExperience((s) => s.setWebgl);
  const lowPower = useExperience((s) => s.lowPower);
  const setLowPower = useExperience((s) => s.setLowPower);
  const [maxDpr, setMaxDpr] = useState(1.75);
  useEffect(() => setMaxDpr(compact ? 1.5 : 1.75), [compact]);
  // `?dpr=0.5` pins the pixel ratio (used by the smoke test on software renderers).
  const pinned = Number(debugParam('dpr')) || 0;
  const dpr: number | [number, number] = pinned > 0 ? pinned : lowPower ? 0.75 : [1, maxDpr];

  return (
    <CanvasBoundary onError={() => setWebgl(false)}>
      <ProgressBridge />
      <Canvas
        shadows={compact ? false : 'percentage'}
        dpr={dpr}
        camera={{ fov: compact ? 46 : 36, near: 0.2, far: 220, position: [-2.4, 2, 22] }}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
        frameloop={canvasActive ? 'always' : 'never'}
        style={{ touchAction: 'pan-y' }}
        onCreated={({ gl }) => {
          // handy when profiling: __shopRenderer.info.render shows draw calls and triangles
          (window as unknown as { __shopRenderer?: THREE.WebGLRenderer }).__shopRenderer = gl;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setWebgl(false);
          });
        }}
      >
        <color attach="background" args={[palette.night]} />
        <fog attach="fog" args={[palette.night, 42, 130]} />
        {/* Step down if the device cannot hold the frame rate: first the pixel ratio, then shadows and resolution. */}
        <PerformanceMonitor onDecline={() => (maxDpr > 1 ? setMaxDpr(1) : setLowPower(true))} onFallback={() => setLowPower(true)} flipflops={2} />
        <KitProvider>
          <Lighting compact={compact || lowPower} />
          <Shell />
          <DisplayCounter />
          <Cashier />
          <CustomerArea />
          <PrepArea />
          <StorageRoom lite={compact || reducedMotion} />
          <Office />
          <AnalyticsRoom lite={reducedMotion} />
          <ZoneLayer compact={compact} />
        </KitProvider>
        <CameraRig compact={compact} reducedMotion={reducedMotion} />
      </Canvas>
    </CanvasBoundary>
  );
}
