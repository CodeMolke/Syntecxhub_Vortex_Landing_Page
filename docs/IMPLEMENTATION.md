# Roadmap and acceptance criteria

Inspection: original six source/assets files comprise a dependency-free single page. Reusable SVG, fictional concept positioning, form, color selection and native navigation are retained in the redesign. Weaknesses: duplicated CSS overrides, monolithic scripts, hue rotation changes tires/glass, no genuine 3D, fixed loading timer, no tests. No external asset licenses were supplied.

1. Foundation: semantic static page, eight chapters, design tokens; no blank page when JS or WebGL fails.
2. Experience: dynamically imported original procedural Three.js car, six stylized environment presets, material customization, orbit/keyboard camera controls, state history and persistence.
3. Labs: explicitly illustrative engine and airflow diagrams; consistent RPM-derived dashboard. No unsupported mechanical realism claims.
4. Extras: photo export, original synthesized audio off by default; lazy optional arcade demonstration.
5. Hardening: production build, Node unit tests, browser interaction/viewport checks where tools support them, deployment docs.

Acceptance: all links resolve, no horizontal overflow at 320/390/768/1440 widths; configurator controls alter their real meshes; URL roundtrip and undo/redo pass; invalid form blocks review; confirmation never transmits PII; import failures retain SVG; animation respects reduced motion and page visibility. Initial HTML/CSS/app JS target below 100 KB gzip excluding lazy 3D. These are budgets, not claimed Lighthouse measurements.
