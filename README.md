# The Digital Butchery

An immersive 3D product showcase: visitors walk into a butcher shop, and each area of the shop opens one module of the application. Built with Next.js, React Three Fiber, GSAP and Recharts, and exported as a static site.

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
| `npm run test:smoke` | End-to-end test of `./out` in headless Chrome (56 checks, screenshots in `./test-results`) |
| `npm run models:generate` | Regenerates the GLB props in `public/models` |
| `npm run models:fetch` | Downloads the CC0 asset pack into `public/models/pack` (see "3D models") |

## What is real and what is sample content

Read this before showing the site to anyone.

- **Restock Recommendation is documented.** Its method comes from the project's own study, *Sistem Pendukung Keputusan Persediaan Daging Menggunakan Metode Simple Additive Weighting (SAW)*: the five criteria, benefit/cost types, the 30/25/20/15/10 weights and the 1 to 5 rating scales are copied from its tables into `src/config/restock.ts`. The site marks this module "From your SAW study".
- **The other six modules are sample content.** No other product documentation or screenshots were available, so Product, Transaction, Inventory, Customer, Administration and Reporting follow the generic mapping from the brief. The site labels them "Sample content".
- **Every dashboard figure is demo data**, generated from a fixed seed in `src/data/demo.ts`. The restock ranking runs the real method on those demo figures, because the data table in the study is still empty.
- **The brand name, contact address and UI mockups are placeholders.**

When the real content is in, set `demoContent: false` in `src/config/site.ts` and the sample labels disappear.

## Changing the content

All copy lives in `src/config`. The 3D scene never needs to change for a content edit.

| File | Holds |
| --- | --- |
| `src/config/site.ts` | Brand, hero and CTA copy, navigation, contact address, locale and currency, the `demoContent` switch |
| `src/config/features.ts` | The modules: name, problem, how it works, capabilities, benefits, example workflow, screenshots |
| `src/config/zones.ts` | The clickable areas of the shop: footprint, marker, camera position, and which module each one opens |
| `src/config/workflow.ts` | The seven steps of the business workflow |
| `src/config/benefits.ts` | The five benefits |
| `src/config/restock.ts` | SAW criteria, weights, rating scales and the ranking function |
| `src/config/models.ts` | Which GLB file each 3D prop uses |
| `src/data/demo.ts` | Demo products and the generated sales series behind the dashboard |

**Real screenshots.** Put images in `public/screens/` and add them to a module in `features.ts`:

```ts
screenshots: [{ src: 'screens/products.png', alt: 'Product list' }],
```

The illustrative mockup for that module is replaced automatically.

**Real data.** The dashboard only calls `summarize`, `inventory`, `transactionsInRange` and `restockInputs` from `src/data/demo.ts`. Keep those signatures, replace their bodies with calls to your API, and the charts and KPIs need no changes.

**Contact form.** Set `contact.endpoint` in `site.ts` to a URL that accepts a JSON POST and the form submits there. While it is empty, the form builds a message the visitor can copy or open in their email app, and says clearly that nothing was sent.

## Project structure

```
src/
  app/                    Next.js app router: layout, page, global styles
  components/
    Experience.tsx        Page shell and all scroll choreography (GSAP ScrollTrigger)
    three/                The 3D shop
      ShopCanvas.tsx        Canvas, quality tiers, error boundary
      CameraRig.tsx         One camera: scroll path, area focus, pointer parallax
      Shell.tsx             Building, shopfront, roof, cutaway
      Areas.tsx             The eight areas and their furniture
      ZoneLayer.tsx         Click volumes, highlight frames, markers, spotlight
      GLBProp.tsx           GLTFLoader wrapper with fallbacks
      Lighting.tsx, kit.tsx Lights, shared geometry, materials, textures
    sections/             Stage (hero + explore), Features, Workflow, Reporting, Benefits, FinalCTA
    reporting/            Report panels and chart building blocks (Recharts)
    ui/                   Navbar, progress rail, loader, area panel, floor plan, contact dialog, mockups
  config/                 All content (see above)
  data/demo.ts            Demo data
  lib/                    Store (zustand), GSAP setup, formatting, hooks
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

- The 3D scene and the dashboard are separate lazy chunks; the first paint does not wait for three.js or Recharts.
- One shadow-casting light on desktop, none on phones. Shared geometry and materials keep GPU resources low.
- The canvas stops rendering whenever no 3D scene is on screen.
- If the frame rate drops, the pixel ratio is lowered first, then shadows and two fill lights are switched off.
- Phones get a simplified scene, touch chips instead of pointer navigation, and shorter markers.
- `prefers-reduced-motion` removes camera flights, parallax and entrance animations.
- Without WebGL, or when the browser can only render WebGL in software, the shop is shown as an interactive 2D floor plan built from the same zone configuration. If the 3D scene throws or the WebGL context is lost, the site switches to the floor plan instead of going blank.

Debug switches, for testing: `?webgl=off` forces the floor plan, `?webgl=force` runs 3D even on a software renderer, `?dpr=0.5` pins the pixel ratio. In the console, `__shopRenderer.info.render` shows draw calls and triangles.

## Testing

`npm run test:smoke` builds nothing; it serves `./out` and drives it in headless Chrome. It checks page load and console errors, that all GLB models load, the hero fly-in, all eight areas and their panels, a real click on the 3D counter, previous/next and Escape, every navigation item, the persistent "Shop view" button, feature tabs, the workflow steps, every report with date, category, legend, tooltip and table controls, the restock weights, the contact dialog, the mobile layout at 390 px (menu, touch chips, no sideways scrolling), the no-WebGL floor plan, and reduced motion.

It uses software WebGL so it also runs on machines without a GPU. That makes it a test of behaviour, not of frame rate: check smoothness on real hardware.

Set `CHROME_PATH` if Chrome is not found automatically.

## Licences

Fonts: Bodoni Moda and Instrument Sans (SIL Open Font License), bundled through Fontsource, no external requests. The recommended asset pack is CC0.
