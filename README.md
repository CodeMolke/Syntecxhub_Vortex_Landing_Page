# VORTEX V12 — GODMODE

An original fictional automotive experience for **Syntecxhub Project 2: Landing Page Website**. No car is for sale and no real reservation is created.

## Run

Requires Node.js 20.19+ or 22.12+ and npm.

```sh
npm install
npm run dev
```

Open the printed localhost URL. On Windows PowerShell use `npm.cmd` if script execution policy blocks `npm.ps1`. This Vite version needs a server; opening index.html directly is unsupported.

```sh
npm test
npm run build
npm run preview
```

## Implemented experience

- Responsive editorial landing page, eight conceptual chapters, native scrolling, keyboard navigation, active section and scroll progress.
- IGNITION opening: mechanical 3D wheel/tyre burnout with stationary caliper, instanced tread, GPU smoke/sparks, radial spoke-blur shader, camera dolly, supplied campaign-art reveal, tunnel light trails and coordinated hero entrance. Skippable, once per session, replayable from Settings, optional original audio and layered SVG fallback. Core-image/engine readiness is based on actual promises, with failed-asset recovery.
- Lazy Three.js showroom: original stylized procedural car, PBR/clearcoat, local generated environment reflections, shadows, original carbon weave texture/shader, six procedural stylized environment presets.
- Manual orbit/zoom, keyboard-accessible rotation buttons, camera reset, fullscreen, auto rotation, quality presets and adaptive pixel density. Offscreen and background rendering suspension; resource disposal and context-loss fallback/retry.
- Ten colors, five finishes, five wheel treatments, five calipers, five clearly identified CSS interior previews, carbon aero package. These control model materials/geometry or labeled previews.
- Configuration undo/redo, randomize, reset, eight saved builds, reload persistence, share URL, downloadable specification, comparison of current versus latest saved build, fictional USD estimate.
- Solid, transparent, wireframe, blueprint and exploded **concept** views. These do not represent validated mechanical engineering.
- Interactive twelve-cylinder diagram, RPM-derived dashboard and power/torque curves, five driving modes, conceptual cockpit lighting, illustrative airflow with speed/density toggles.
- Optional synthesized engine audio off by default. User gesture required; RPM and master volume controls, background suspension.
- Photo capture with optional watermark, four image filters plus original, local PNG download.
- Lazy top-down arcade track with keyboard/touch input, acceleration/braking/steering, speed, simplified gear-independent motion, lap count/time, pause/reset.
- Responsive four-image GODMODE concept-art gallery, native accessible lightbox, previous/next keys and zoom.
- Client-side reservation validation, details/review/confirmation steps, local summary download. **No network form submission or PII storage.** Submit is disabled until JavaScript initializes.

## Architecture and changed files

- `index.html`: complete static semantic content and forms, dialogs, SEO metadata.
- `style.css`: centralized tokens and responsive component styling.
- `app.js`: application/event orchestration, navigation, configuration UI and reservation flow.
- `src/state.js`: pure configuration validation, history, serialization, pricing, persistence helpers and telemetry model.
- `src/showroom.js`: dynamically imported Three.js scene, car construction, materials, quality and lifecycle.
- `src/audio.js`, `src/drive.js`: independently lazy optional experiences.
- `tests/state.test.js`: six Node unit tests. `tests/visual.mjs`: twelve Playwright browser checks and screenshot capture using installed Edge.
- `assets/car.svg`: preserved supplied illustration for the airflow lab. `assets/images/`: four supplied GODMODE artworks used in the hero, gallery and fallback. New favicon and social artwork; `public/robots.txt`.
- `package.json`, lockfile, Vite config and `.gitignore`: reproducible build.
- `docs/`: roadmap, test report, asset attribution and QA screenshots.

## Browser QA

Start `npm run dev` in another terminal, then:

```sh
node tests/visual.mjs
```

The script uses installed Microsoft Edge. Change `channel: 'msedge'` if using another installed Chromium browser. It tests normal rendering, all environments and technical views, downloads, form flow, settings, mobile menu, viewport overflow and forced WebGL failure. Screenshot outputs are `docs/desktop.png`, `docs/mobile.png`, `docs/showroom.png`. See `docs/QA.md` for actual results and test conditions.

## Deploy

**Vercel:** import repository, select Vite, build command `npm run build`, output directory `dist`.

**Netlify:** import repository, build command `npm run build`, publish directory `dist`. No environment secrets, APIs or backend are needed. You may also upload the generated `dist` directory to any static host.

After assigning a real domain, add that absolute URL as `<link rel="canonical">`, replace Open Graph image with an absolute hosted PNG/JPEG URL and add a domain-specific sitemap. The included original SVG social artwork is not universally supported by social platforms. No fake domain or commercial Product structured data is included.

## Limitations

This is a stylized, bounded implementation of the GODMODE direction, not every experimental item in the brief. The hero uses supplied GODMODE campaign artwork; 3D is explicitly activated in the showroom. No photorealistic licensed GLB, WebGPU pipeline, validated CFD, accurate engine internals, mechanical digital twin, physical ray tracing, SSAO/DOF/bloom stack, photorealistic city/HDR downloads, scroll-controlled global 3D camera, real simulator or dealership integration is claimed. The arcade is top-down and has no cockpit/third-person camera switching. The gallery uses four user-supplied PNG concept artworks, not photographs or the interactive 3D model. No external web fonts are fetched. Photo controls are orbit, distance, exposure, environment and filters; no physical lens simulation. Storage may be blocked by the browser, in which case the session still works. The preference store persists sound volume, never an automatic audible playback state. Tests do not establish full WCAG compliance or physical-device GPU performance.

See `docs/ASSETS.md` for attribution and `docs/QA.md` for measured build output. No Lighthouse score is claimed.


## VS Code Live Server

After `npm install`, you can also open the source `index.html` using VS Code Live Server. The source HTML includes a local import map for Three.js and its addons. Keep `node_modules` in the project and use a browser with import-map and WebGL 2 support. Vite removes that development-only map from `dist/index.html`; deployed builds contain bundled dependencies and do not require node_modules on the server.

3D regression check (with Vite running): `node tests/diagnose-3d.mjs`. It creates a plain unbundled local HTTP server and verifies the showroom on both that server and Vite, including visible canvas output, camera rotation, environment and color updates.

## IGNITION intro

Refresh the page in Live Server to see the intro on the first visit of a browser session. Use **Settings → Replay Ignition Intro** to watch it again. **Skip Intro** and **Escape** immediately restore the site. Returning visitors see the lightweight hero entrance. Desktop targets six seconds; narrow/low-capability devices use a 2.6-second condensed timeline, and reduced motion uses a 220 ms brand presentation without creating WebGL.

No new dependencies were added. The intro is isolated in `src/ignition.js` (lifecycle/accessibility/readiness), `src/ignition-timeline.js` (pure timing), `src/ignition-wheel.js` (lazy Three.js scene), `src/ignition-audio.js` (opt-in synthesis) and `src/ignition.css`. Source import maps continue to support VS Code Live Server after npm install. Production Vite bundles split shared Three.js/RoomEnvironment code between intro and showroom.

The rotating geometry is an original procedural wheel, not a licensed realistic wheel asset. The vehicle reveal uses the user-supplied **Beyond Speed** image with animated camera-style framing and tunnel streaks. It is a 2.5D campaign-art transition, not a complete photorealistic vehicle driving through a modeled 3D tunnel. The smoke, spark and radial blur shaders are illustrative; physical CFD, ray-traced reflections, optical depth of field, bloom post-processing and heat refraction are not claimed. Audio consists of original harmonics and filtered noise, not a recorded V12.

Run `node tests/ignition-browser.mjs` with the Vite server running for dedicated intro QA; run `npm test` for the pure timeline/state checks. `docs/ignition-results.json` contains the last measured frame intervals and browser results. This is a headless local test, not a physical-device 60 FPS guarantee.
