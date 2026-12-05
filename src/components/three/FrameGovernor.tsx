'use client';
/**
 * Decides when the canvas renders. The canvas runs with frameloop="demand"; this
 * component asks for frames:
 *   - every display frame while something is happening (the camera is moving, the
 *     pointer moved, an area or tour step changed, the window resized), and for
 *     two seconds after, so damped transitions can finish;
 *   - IDLE_FPS frames per second otherwise, enough for the slow ambient motion
 *     (pulsing highlight, wall screens, swaying sign) without keeping the GPU busy.
 *
 * It also owns two other costs:
 *   - shadows: the shop never moves, so the shadow map is drawn once and only
 *     redrawn while the shop doors open (motion.stage changing);
 *   - quality: while busy it watches the real frame time, and if the device cannot
 *     keep up it first lowers the pixel ratio, then switches to low-power mode.
 */
import * as THREE from 'three';
import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { motion, useExperience } from '@/lib/store';

const IDLE_FPS = 10;
const BUSY_AFTER_ACTIVITY_MS = 2000;
const SLOW_FRAME_MS = 34;
const SAMPLE = 45;

export function FrameGovernor({ onSlow }: { onSlow: () => void }) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;

    let raf = 0;
    let lastRender = 0;
    let lastActivity = performance.now();
    let lastStage = motion.stage;
    const lastCam = new THREE.Matrix4().copy(camera.matrixWorld);
    let prevT = 0;
    let sum = 0;
    let count = 0;
    let cooldownUntil = performance.now() + 4000;

    const poke = () => {
      lastActivity = performance.now();
    };
    const unsub = useExperience.subscribe((s, p) => {
      if (s.activeZone !== p.activeZone || s.hoverZone !== p.hoverZone || s.tourStep !== p.tourStep || s.phase !== p.phase || s.lowPower !== p.lowPower) poke();
      if (s.lowPower !== p.lowPower) gl.shadowMap.needsUpdate = true;
    });
    const events = ['pointermove', 'pointerdown', 'wheel', 'keydown', 'resize'] as const;
    events.forEach((e) => window.addEventListener(e, poke, { passive: true }));

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);

      const camMoved = !lastCam.equals(camera.matrixWorld);
      if (camMoved) {
        lastCam.copy(camera.matrixWorld);
        poke();
      }
      if (motion.stage !== lastStage) {
        lastStage = motion.stage;
        gl.shadowMap.needsUpdate = true; 
        poke();
      }

      const busy = t - lastActivity < BUSY_AFTER_ACTIVITY_MS;
      if (!busy && t - lastRender < 1000 / IDLE_FPS) {
        prevT = 0;
        return;
      }

      if (busy && prevT && t > cooldownUntil) {
        sum += t - prevT;
        if (++count >= SAMPLE) {
          if (sum / count > SLOW_FRAME_MS) {
            onSlow();
            cooldownUntil = t + 4000;
          }
          sum = 0;
          count = 0;
        }
      }
      prevT = busy ? t : 0;
      lastRender = t;
      invalidate();
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      unsub();
      events.forEach((e) => window.removeEventListener(e, poke));
      gl.shadowMap.autoUpdate = true;
    };
  }, [gl, camera, invalidate, onSlow]);

  return null;
}
