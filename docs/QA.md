# QA report

Environment: Windows; installed Microsoft Edge in headless mode through Playwright; local Vite server; no CPU/network throttling. Desktop reference viewport 1440×1000. Mobile reference 390×900.

- Node unit tests: **6 passed, 0 failed**. URL validation/roundtrip, prices, history branching, form validation, blocked/corrupt storage, deterministic bounded telemetry.
- Playwright browser checks: **12 passed**, recorded in `browser-results.json`. Covers controls/history/persistence/comparison, all six environments and technical views including carbon shader compilation, PNG export, invalid/valid multi-step form, settings/reduced motion, lazy arcade, mobile navigation, fallback and normal console.
- Widths checked for document overflow: **320, 375, 390, 430, 768, 1024, 1440, 1920, 2560**. No document horizontal overflow in this run.
- Forced WebGL failure: static SVG and material/configuration state remained usable. The deliberately failed WebGL creation may emit browser diagnostics; the normal rendering session had **0 application exceptions and 0 console errors**.
- Screenshots generated and visually inspected: desktop, mobile, active showroom. Mobile title size refined after inspection. Full-page QA scrolls through reveal sections before capture.
- Production build: Vite succeeds. Build emits independent main, showroom, audio and arcade chunks. Final initial HTML/CSS/JS: approximately **22.06 KB gzip** (8.14 + 5.74 + 8.18). Optional showroom: **140.10 KB gzip**; audio 0.42 KB; arcade 1.21 KB. Vite build completed in **2.44 seconds** on this host. These are build output measurements, not network or Web Vitals measurements.

No Lighthouse audit, field Web Vitals, physical phone/GPU test or full WCAG conformance audit was performed. Do not interpret the byte budget or headless rendering test as a Lighthouse score. WebGPU, real HDR photography and advanced optical effects are outside the implemented scope; see README limitations.


## Supplied artwork integration verification

The four supplied PNG files are now copied under `assets/images/` and referenced by the hero, static showroom and four-item gallery. Lightbox source switching, keyboard navigation, zoom reset and successful image decoding were verified in installed headless Edge. Updated browser suite: **13 checks passed**. Nine-width overflow checks still pass. Full-resolution originals total approximately 7.88 MB; only the 2.10 MB hero is prioritized, while gallery/showroom assets are lazy-loaded. The intro now waits only for the hero so secondary images are not forced into the initial load. This changes the previous byte budget: image transfer must be included separately from gzip HTML/CSS/JS.

## Live Server 3D loading repair

Reproduced the failure: raw source imports use bare `three` package specifiers that plain static servers cannot resolve. Added a source-only import map pointing to installed local Three.js modules/addons; Vite strips the map during production bundling. Regression test `tests/diagnose-3d.mjs` passed on both unbundled static HTTP serving and Vite: visible canvas, actual screenshot change after rotation, environment and paint updates, zero normal console errors. The fallback is now removed only after a synchronous successful first render; failed startup releases an initialized scene and offers actionable retry feedback. Back/forward-cache page navigation preserves its live scene.

## IGNITION verification

- `npm test`: **8 passed** (6 configuration/state tests plus 2 pure wheel-acceleration/timeline tests).
- `node tests/ignition-browser.mjs`: **11 checks passed** in installed headless Edge on Windows. Verified actual rendered axle rotation, stationary caliper, GPU smoke peak, camera dolly, full automatic completion, renderer disposal, inert/focus restoration, once-per-session behavior, replay/Escape, mobile skip/layout, reduced-motion no-WebGL path, missing image/module auto-completion, unsupported WebGL fallback, context-loss recovery and opt-in audio toggle.
- `node tests/visual.mjs`: existing **13 website checks passed**, including configuration, gallery, reservation, downloads, viewport overflow and normal console errors.
- `node tests/diagnose-3d.mjs`: source Live Server style serving and Vite showroom render/rotation/material checks pass.
- Latest sampled desktop intro intervals: **17.17 ms mean across 166 valid intervals**, 150 smoke particles. Measured with requestAnimationFrame/performance.now during local headless Edge rendering; startup and intervals >=150 ms are excluded. This is not a complete frame-time distribution or a 60 FPS guarantee on physical devices. Mobile limits smoke to 48 particles and DPR to 1; desktop caps DPR at 1.5.
- Production build passed in **2.88 s**. Separate intro wheel code: **3.32 KB gzip**, opt-in intro audio **0.72 KB gzip**. Shared Three.js/RoomEnvironment chunk **134.05 KB gzip**, reused by the showroom. Campaign PNG image transfer remains separate.
- Screenshots inspected: `ignition-wheel.png`, `ignition-burnout.png`, `ignition-mobile.png`, `ignition-fallback.png`. Refined tyre tread, smoke sizing and portrait wheel distance after visual review. Fixed a CSS BOM exposed when adding the import so existing root font/design tokens remain applied.

Limitations: wheel is original stylized procedural geometry; vehicle reveal/launch uses animated supplied artwork and CSS tunnel streaks. No photorealistic GLB, scientific burnout model or full 3D moving-car tunnel shot is claimed. No unrelated website chapters were redesigned; the hero headline and entrance animations follow the IGNITION request.
