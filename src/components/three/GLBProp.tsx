'use client';
import { Component, Suspense, use, useMemo, type ReactNode } from 'react';
import { useGLTF } from '@react-three/drei';
import type { ThreeElements } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { models, modelUrl, usePack, type ModelKey, allModelUrls } from '@/config/models';

type GroupProps = Omit<ThreeElements['group'], 'children'>;

/**
 * Some hosts cannot serve .glb files. For those, `npm run build:embedded` ships the
 * models inside a script (window.__INLINE_MODELS, file name → base64) and they are
 * parsed with GLTFLoader straight from memory instead of being fetched.
 */
const inlineModel = (file: string): string | undefined =>
  typeof window === 'undefined' ? undefined : (window as unknown as { __INLINE_MODELS?: Record<string, string> }).__INLINE_MODELS?.[file];

const parsed = new Map<string, Promise<GLTF>>();
function parseInline(file: string, base64: string) {
  let job = parsed.get(file);
  if (!job) {
    // report to the loading manager so the page loader shows real progress for these too
    const id = `inline:${file}`;
    THREE.DefaultLoadingManager.itemStart(id);
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    job = new GLTFLoader().parseAsync(bytes.buffer, '').finally(() => THREE.DefaultLoadingManager.itemEnd(id));
    parsed.set(file, job);
  }
  return job;
}

function Model({ url, ...props }: { url: string } & GroupProps) {
  const { scene } = useGLTF(url);
  return <SceneCopy scene={scene} {...props} />;
}

function InlineModel({ file, base64, ...props }: { file: string; base64: string } & GroupProps) {
  const { scene } = use(parseInline(file, base64));
  return <SceneCopy scene={scene} {...props} />;
}

function SceneCopy({ scene, ...props }: { scene: THREE.Object3D } & GroupProps) {
  // Each placement gets its own copy of the node tree; geometry and materials stay shared.
  const object = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    return clone;
  }, [scene]);
  return <primitive object={object} {...props} />;
}

class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn('[shop] A 3D model failed to load, using the fallback instead.', error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * A GLB prop loaded with GLTFLoader. If the asset-pack version is enabled but
 * missing, it falls back to the generated prop; if that fails too, nothing is drawn
 * and the rest of the shop carries on.
 */
export function GLBProp({ model, ...props }: { model: ModelKey } & GroupProps) {
  const file = models[model].file;
  const base64 = inlineModel(file);
  if (base64) {
    return (
      <ModelBoundary fallback={null}>
        <Suspense fallback={null}>
          <InlineModel file={file} base64={base64} {...props} />
        </Suspense>
      </ModelBoundary>
    );
  }
  const local = (
    <ModelBoundary fallback={null}>
      <Suspense fallback={null}>
        <Model url={modelUrl(model, true)} {...props} />
      </Suspense>
    </ModelBoundary>
  );
  if (!usePack) return local;
  return (
    <ModelBoundary fallback={local}>
      <Suspense fallback={null}>
        <Model url={modelUrl(model)} {...props} />
      </Suspense>
    </ModelBoundary>
  );
}

export const preloadModels = () => {
  const embedded = Object.values(models).filter((m) => inlineModel(m.file));
  if (embedded.length) embedded.forEach((m) => void parseInline(m.file, inlineModel(m.file)!).catch(() => {}));
  else allModelUrls().forEach((url) => useGLTF.preload(url));
};
