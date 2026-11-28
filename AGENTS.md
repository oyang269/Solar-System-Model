# Study Apps Monorepo

- Deploy `solar-system/` and `study-hub/` as separate static projects. Each owns its HTML, CSS and JavaScript entry points and has no build step or shared runtime assets.
- Nexora is the buildless learning platform in `study-hub/`. Use an indigo interface, readable themes, and keyboard-accessible subject navigation.
- Adapt six subject tracks from Kindergarten to Year 12. Use age-banded concepts with year-level practice variations. Nessie is a built-in, subject-aware tutor with no external AI service.
- Track per-account year, checklist, Pomodoro state, Coins, XP, goal claims, eggs and pets in browser storage. Award lesson and quiz XP once per year and subject activity. Pet perks modify XP or provide quiz help. The leaderboard ranks accounts on the current browser.
- Static authentication is a browser-local demo with duplicate username checks and a temporary six-digit verification step. Use the separate `study-hub/django_auth_backend/` for local server-side Django auth testing. The static client does not connect to Django.
- Preserve the public `SOLAR_SYSTEM_URL` in `study-hub/script.js` and keep the inline Science simulator and standalone explorer independently deployable.

## Solar System Explorer

- Keep the website buildless. The entry point in `solar-system/` is `index.html` with relative links to `style.css` and `script.js`. Use native HTML, CSS and JavaScript and keep art procedural.
- Use a deep-space #05070d backdrop, a twinkling canvas starfield, restrained glass controls, readable contrast and keyboard-accessible planet selection. Respect reduced-motion preferences.
- Explorer View compresses diameters and orbital distances independently. True Scale Preview uses one pixels-per-kilometre factor for the Sun, mean planet diameters and orbital radii. Labels and hit targets are interface overlays and retain readable screen dimensions.
- Render textured spheres and rings as depth-tested 3D geometry with a rotatable orthographic camera. Orthographic projection keeps the true-scale size conversion independent of depth. Keep the projected orbit paths and accessible screen-space controls aligned with the camera.
- Model circular, coplanar orbits using mean Sun distances and relative orbital periods. Use illustrative starting phases and omit axial rotation and ephemeris calculations. Surface artwork should depict recognizable features without implying photographic fidelity or current atmospheric conditions.
- Each planet record includes name, classification, display color, mean diameter in km, mean Sun distance in million km, representative temperature in Celsius, moon count and major examples, signed sidereal rotation in hours, orbital period in Earth days, initial phase, Explorer radius and descriptive copy. Derive Fahrenheit, AU, Earth-diameter ratios and converted periods in the UI. Date volatile moon counts and link to sources.
