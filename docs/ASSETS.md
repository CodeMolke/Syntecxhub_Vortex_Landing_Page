# Asset attribution

- `assets/car.svg`: supplied in the user's original repository, retained unchanged. No external provenance or license declaration was provided. Confirm redistribution rights before publishing the inherited artwork under a new license.
- `assets/favicon.svg`, `assets/social.svg`: original geometric/vector artwork created for this project; no external imagery used.
- Procedural vehicle, environment arrangements, carbon texture/weave shader, cockpit/engine/airflow diagrams: generated directly from original project code. They are stylized concept visualizations, not licensed production-car models or accurate mechanical CAD.
- Engine audio: original Web Audio oscillator synthesis. No audio recordings or third-party sound files.
- Fonts: installed system Arial/Helvetica/sans-serif stack. No font files redistributed.
- Three.js and its bundled RoomEnvironment/OrbitControls: MIT, see `node_modules/three/LICENSE` and upstream https://github.com/mrdoob/three.js . RoomEnvironment is generated geometry used for environment lighting; no remote HDR asset is loaded.
- Vite: MIT, see package license. Playwright testing library: Apache-2.0. All dependency licenses remain in their respective npm packages.
- No hotlinked automotive imagery, fabricated asset URLs, remote models or private API keys.

## User-supplied GODMODE campaign images

Copied without modification from the four PNGs explicitly supplied for integration:

- `assets/images/vortex-godmode-profile.png` — Vortex V12 Godmode Hypercar.png; carbon side profile.
- `assets/images/vortex-red-neon-rear.png` — VORTEX V12 Hypercar in Red Neon.png; rear signature.
- `assets/images/vortex-neon-garage-front.png` — Vortex V12 in the Neon Garage.png; front view.
- `assets/images/vortex-beyond-speed.png` — Vortex V12_ Beyond Speed.png; campaign three-quarter image.

Source: user-provided files. No external source or license was asserted. These are presented as concept artwork; the separate procedural Three.js vehicle is unchanged. All four are used in the gallery/lightbox; Beyond Speed is the hero/social image and Neon Garage is the static showroom preview. Original files are preserved; gallery and showroom previews use lazy loading.

## IGNITION assets and effects

The tyre, forged spoke assembly, brake disc, stationary caliper, instanced tread, hub emblem, smoke/spark shader systems and fallback SVG are original procedural/code-created visuals. The existing Three.js MIT RoomEnvironment supplies generated studio reflections. The full-vehicle transition reuses the user-supplied `vortex-beyond-speed.png`; the entire car artwork is never used as the spinning wheel. Intro audio uses original oscillator and deterministic filtered-noise synthesis. No additional external models, music, textures, fonts or asset licenses were introduced.
