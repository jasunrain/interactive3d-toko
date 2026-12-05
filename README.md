# The Digital Butchery

An immersive 3D product showcase on a single screen. There is no scrolling page and no intro screen: after loading, the camera walks into a butcher shop by itself, visitors click an area, and a panel explains the module of the application that lives there (the problem, how it works, what you can do, what it looks like). A guided tour moves the camera through the seven-step workflow. All copy is in Indonesian. Built with Next.js, React Three Fiber and GSAP, and exported as a static site.

## Quick start

Requires Node.js 20 or newer.

```bash
npm install
npm run dev          # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build, static export to `./out` (for hosting at the root of a domain) |
| `npm run build:static` | Same, then rewrites asset paths to be relative so `./out` works from any sub-path |
| `npm run build:embedded` | Same as `build:static`, with the GLB models embedded in a script for hosts that cannot serve `.glb` files |
| `npm start` | Serves `./out` locally |
| `npm run typecheck` | TypeScript check |
| `npm run test:smoke` | End-to-end test of `./out` in headless Chrome (43 checks, screenshots in `./test-results`) |
| `npm run models:generate` | Regenerates the GLB props in `public/models` |
| `npm run models:fetch` | Downloads the CC0 asset pack into `public/models/pack` (see "3D models") |

## What is real and what is sample content

Read this before showing the site to anyone.

- **Restock Recommendation is documented.** Its method comes from the project's own study, *Sistem Pendukung Keputusan Persediaan Daging Menggunakan Metode Simple Additive Weighting (SAW)*: the five criteria, benefit/cost types, the 30/25/20/15/10 weights and the 1 to 5 rating scales are copied from its tables into `src/config/restock.ts`. The site marks this module "Dari studi SAW Anda".
- **The other six modules are sample content.** No other product documentation or screenshots were available, so Product, Transaction, Inventory, Customer, Administration and Reporting follow the generic mapping from the brief. The site labels them "Konten contoh".
- **Every figure is demo data**, generated from a fixed seed in `src/data/demo.ts`: the mockups and the mini report in the analytics room. The restock ranking runs the real method on those demo figures, because the data table in the study is still empty.
- **The brand name, contact address and UI mockups are placeholders.**

When the real content is in, set `demoContent: false` in `src/config/site.ts` and the sample labels disappear.

## Changing the content

All copy lives in `src/config`. The 3D scene never needs to change for a content edit.

| File | Holds |
| --- | --- |
| `src/config/site.ts` | Brand, intro copy, button labels, contact address, locale and currency, the `demoContent` switch |
| `src/config/features.ts` | The modules shown in the area panels: name, summary, problem, how it works, capabilities, screenshots |
| `src/config/zones.ts` | The clickable areas of the shop: name, footprint, marker, camera position, and which modules (`featureIds`, shown as tabs) or guide each one opens |
| `src/config/workflow.ts` | The seven steps of the guided tour, each tied to an area |
| `src/config/restock.ts` | SAW criteria, weights, rating scales and the ranking function |
| `src/config/models.ts` | Which GLB file each 3D prop uses |
| `src/data/demo.ts` | Demo products and the generated sales series behind the mockups and the mini report |

**Real screenshots.** Put images in `public/screens/` and add them to a module in `features.ts`:

```ts
screenshots: [{ src: 'screens/products.png', alt: 'Product list' }],
```

The illustrative mockup for that module is replaced automatically.

**Real data.** The mini report (`src/components/ui/MiniReport.tsx`) and the mockups call `summarize`, `presetRange` and `restockInputs` from `src/data/demo.ts`. Keep those signatures, replace their bodies with calls to your API, and the components need no changes.

**Contact form.** Set `contact.endpoint` in `site.ts` to a URL that accepts a JSON POST and the form submits there. While it is empty, the form builds a message the visitor can copy or open in their email app, and says clearly that nothing was sent.

## Project structure

```
src/
  app/                    Next.js app router: layout, page, global styles
  components/
    Experience.tsx        The single screen: canvas behind, interface layers in front
    three/                The 3D shop
      ShopCanvas.tsx        Canvas, quality tiers, error boundary
      CameraRig.tsx         One camera: entry flight, area focus, tour framing, pointer parallax
      Shell.tsx             Building, shopfront, roof, cutaway
      Areas.tsx             The eight areas and their furniture
      ZoneLayer.tsx         Click volumes, highlight frames, markers, spotlight
      GLBProp.tsx           GLTFLoader wrapper with fallbacks
      Lighting.tsx, kit.tsx Lights, shared geometry, materials, textures
    ui/                   TopBar, Intro, AreaNav, ZonePanel, TourBar, MiniReport,
                          Loader, FloorPlan, ContactDialog, MockScreen
  config/                 All content (see above)
  data/demo.ts            Demo data
  lib/                    Store (zustand), GSAP setup with enterShop / leaveShop / tour, formatting, hooks
scripts/                  Model generation, asset-pack download, export rewrite, smoke test
public/models/            GLB props
```

## 3D models

The building is assembled from modular primitives that share two geometries and one material set. Props that benefit from real meshes (display trays, scale, till, crates, hanging cuts) are GLB files in `public/models`, loaded with GLTFLoader through drei's `useGLTF`, preloaded, and reported to the loading bar.

The brief recommends the CC0 [Butcher's Shop and Deli Counter](https://3dassets.dev/packs/butchers-shop-and-deli-counter) pack. The environment this site was built in could not reach that host, so the shipped GLBs are generated by `scripts/generate-models.mjs` to the same conventions (metres, +Y up, origin at the base centre). To switch to the pack:

```bash
npm run models:fetch                      # downloads the 44 models into public/models/pack
NEXT_PUBLIC_ASSET_PACK=1 npm run build
```

`src/config/models.ts` maps each prop to its pack file. If a pack file is missing or fails to load, the generated prop is used instead. **This path has not been run**, so check the scale and position of each swapped prop (`packScale` is there for adjustments) before publishing.

## Deployment

The site is a static export. Nothing runs on a server.

**Vercel** (configuration in `vercel.json`):

```bash
npx vercel --prod
```

or import the repository at vercel.com; the build command and output folder are already set.

**Netlify** (configuration in `netlify.toml`): connect the repository, or run `npx netlify deploy --prod`.

**Any static host, including sub-paths** (GitHub Pages project sites, S3, an internal server):

```bash
npm run build:static
# upload the contents of ./out
```

If the host refuses `.glb` files, use `npm run build:embedded` instead and leave the `models` folder out of the upload. The models are then parsed by GLTFLoader from a script rather than fetched.

## Performance

- **Loading in stages** (`src/components/ui/Loader.tsx`, `src/components/three/Warmup.tsx`): the loader shows four steps with a percentage: checking the browser, downloading the 3D code, downloading the models, and preparing the graphics. The last step merges the static meshes, compiles every shader with `compileAsync` and draws one frame, all behind the loader, so the first camera flight does not stutter. Steps without measurable progress creep towards their end so the bar never stands still, and a CSS sheen moves along the bar before any script has run. The loader gives up after 25 seconds.
- **Static batching** (`src/components/three/Static.tsx`): once the models have loaded, the meshes of the street, the interior and every area are merged per material. About 170 draw calls per frame instead of about 740.
- **Render on demand** (`src/components/three/FrameGovernor.tsx`): the canvas renders every display frame while the camera, the pointer or the selection changes, and for two seconds after; otherwise 10 frames per second for the ambient motion. The canvas stops when the tab is hidden.
- **Static shadows**: one shadow-casting light on desktop, none on phones. The shadow map is drawn once and redrawn only while the shop doors move.
- **Reflections only where they show**: the procedural environment map is given to metal and glass materials, not to every surface.
- **Adaptive quality**: the pixel ratio is capped at 1.5 (1.25 on phones). If frames take longer than about 34 ms while the scene is moving, the pixel ratio drops to 1, then low-power mode turns off shadows, two lights and the animated wall screens. Browsers without full GPU acceleration start in low-power mode.
- The 3D scene is a separate lazy chunk; the first paint does not wait for three.js. There is no charting library: the mini report is plain SVG.
- Phones get a simplified scene, touch chips instead of pointer navigation, and shorter markers.
- `prefers-reduced-motion` removes camera flights, parallax and entrance animations, and the guided tour does not advance by itself.
- The 3D shop is shown whenever the browser has WebGL, with no button to press. Only a browser without WebGL gets the interactive 2D floor plan built from the same zone configuration. If the 3D scene throws or the WebGL context is lost, the site switches to the floor plan instead of going blank.
- `npm run dev` runs development builds of React and three.js and compiles on demand, so it is noticeably slower than the real site. Judge smoothness with `npm run build && npm start`.

Debug switches, for testing: `?webgl=off` forces the floor plan, `?webgl=force` runs 3D at full quality even on a software renderer, `?dpr=0.5` pins the pixel ratio. In the console, `__shopRenderer.info.render` shows draw calls and triangles (`__shopScene` and `__shopCamera` are exposed too).

## Testing

`npm run test:smoke` builds nothing; it serves `./out` and drives it in headless Chrome. It checks page load and console errors, that all GLB models load, that the page never scrolls, the automatic fly-in, all eight areas and their panels (problem, how it works, capabilities, visual), the module tabs in the cold room, the mini report, a real click on the 3D counter, previous/next and Escape, the guided tour (manual steps, arrow keys, autoplay, finish), the brand link back to the whole shop, the contact dialog, the mobile layout at 390 px (touch chips, panel, tour caption), the no-WebGL floor plan, and reduced motion.

It uses software WebGL so it also runs on machines without a GPU. That makes it a test of behaviour, not of frame rate: check smoothness on real hardware.

Set `CHROME_PATH` if Chrome is not found automatically.

## Licences

Fonts: Bodoni Moda and Instrument Sans (SIL Open Font License), bundled through Fontsource, no external requests. The recommended asset pack is CC0.
