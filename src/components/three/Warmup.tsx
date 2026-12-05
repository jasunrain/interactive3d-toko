'use client';
/**
 * Loading, part two. Downloading is quick (the models are about 180 KB); the slow
 * part on a laptop GPU is what happens before the first frame can be drawn:
 * merging the static meshes, compiling every shader, uploading textures and
 * drawing the shadow map. Left to the first visible frame, that work froze the
 * camera flight for a second or more. Here it happens behind the loader, and
 * each step reports progress.
 *
 *   models loaded → modelsReady (Static merges)   → 25 %
 *   gl.compileAsync (parallel shader compile)     → 80 %
 *   one full render (textures, buffers, shadows)  → done
 */
import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { useExperience } from '@/lib/store';

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

export function Warmup() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const modelsReady = useExperience((s) => s.modelsReady);

  useEffect(() => {
    if (!modelsReady) return;
    let cancelled = false;
    const { setLoad } = useExperience.getState();
    (async () => {
      // let Suspense finish mounting the models and Static do its merge
      await nextFrame();
      await nextFrame();
      if (cancelled) return;
      setLoad('warmup', 0.25);
      try {
        await gl.compileAsync(scene, camera);
      } catch {
        // compileAsync is an optimisation; the first render compiles anything left
      }
      if (cancelled) return;
      setLoad('warmup', 0.8);
      await nextFrame();
      gl.shadowMap.needsUpdate = true;
      gl.render(scene, camera);
      await nextFrame();
      if (!cancelled) setLoad('done', 1);
    })();
    return () => {
      cancelled = true;
    };
  }, [modelsReady, gl, scene, camera]);

  return null;
}
