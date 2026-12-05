'use client';
import * as THREE from 'three';
import { Component, useCallback, useEffect, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { useProgress } from '@react-three/drei';
import { KitProvider, palette } from './kit';
import { Shell } from './Shell';
import { DisplayCounter, Cashier, CustomerArea, PrepArea, StorageRoom, Office, AnalyticsRoom } from './Areas';
import { CameraRig } from './CameraRig';
import { Lighting } from './Lighting';
import { ZoneLayer } from './ZoneLayer';
import { Static } from './Static';
import { FrameGovernor } from './FrameGovernor';
import { Warmup } from './Warmup';
import { preloadModels } from './GLBProp';
import { useExperience } from '@/lib/store';
import { debugParam, useCompactNow, useReducedMotion } from '@/lib/hooks';

preloadModels();

/**
 * Reports model download progress to the page loader. Mounting this component also
 * means the 3D code itself has finished downloading, so the loader moves on from
 * its first stage here.
 */
function ProgressBridge() {
  const { progress, active, total, loaded } = useProgress();
  useEffect(() => {
    const { setLoad, setModelsReady, modelsReady } = useExperience.getState();
    if (modelsReady) return;
    // total 0 and nothing active: the models were already loaded (or there are none)
    if (!active && loaded >= total) {
      setLoad('warmup', 0);
      setModelsReady(true);
    } else {
      setLoad('models', total > 0 ? loaded / total : progress / 100);
    }
  }, [progress, active, total, loaded]);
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
  // Highest pixel ratio we render at. Most laptop screens are 1.25-1.5; going higher costs a lot of GPU for little gain.
  const [maxDpr, setMaxDpr] = useState(1.5);
  useEffect(() => setMaxDpr(compact ? 1.25 : 1.5), [compact]);
  // Called by FrameGovernor when frames are too slow: lower the resolution first, then switch to low power.
  const onSlow = useCallback(() => {
    setMaxDpr((d) => {
      if (d > 1) return 1;
      setLowPower(true);
      return d;
    });
  }, [setLowPower]);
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
        frameloop={canvasActive ? 'demand' : 'never'}
        style={{ touchAction: 'pan-y' }}
        onCreated={({ gl, scene, camera }) => {
          // handy when profiling: __shopRenderer.info.render shows draw calls and triangles
          Object.assign(window, { __shopRenderer: gl, __shopScene: scene, __shopCamera: camera });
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
        {/* Renders only when needed, keeps shadows static, and steps quality down on slow devices. */}
        <FrameGovernor onSlow={onSlow} />
        <Warmup />
        <KitProvider>
          <Lighting compact={compact || lowPower} />
          <Shell />
          <Static>
            <DisplayCounter />
            <Cashier />
            <CustomerArea />
            <PrepArea />
            <StorageRoom lite={compact || reducedMotion} />
            <Office />
            <AnalyticsRoom lite={reducedMotion || lowPower} />
          </Static>
          <ZoneLayer compact={compact} />
        </KitProvider>
        <CameraRig compact={compact} reducedMotion={reducedMotion} />
      </Canvas>
    </CanvasBoundary>
  );
}
