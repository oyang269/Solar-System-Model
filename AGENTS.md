# Study Apps Monorepo

- Deploy `solar-system/` and `study-hub/` as separate static projects. Each owns its HTML, CSS and JavaScript entry points and has no build step or shared runtime assets.
- Nexora is the buildless learning platform in `study-hub/`. Use an indigo interface, readable themes, and keyboard-accessible subject navigation.
- Organize all six K–Y12 subjects into subtopic folders. Science keeps an inline astronomy simulator. Use age-banded explanations, interactive models, question variants, and copyable Django mastery examples.
- Store imported notes per browser account, subject, and subtopic. Generate extractive summaries, flashcards, and quiz questions locally. Treat every note as text and never send note contents to online services.
- Nessie retrieves imported notes and built-in lessons before offering a Wikimedia search. Only explicit web-enabled questions are sent to Wikipedia. Show source citations, a bounded thinking indicator, and honest offline/no-match states.
- Mission HQ retains daily and milestone missions. Rock–Paper–Scissors costs 100 Coins, refunds draws, and awards a collectible egg on a win. Persist pending round outcomes once to avoid duplicate charges or rewards. Keep per-account progress, XP and pet buffs in browser storage.
- Generate curated low-pass ambient arrangements with Web Audio. Play imported audio using temporary object URLs and release them when replaced or signed out.
- Static authentication stays a browser-local demo. The separate Django companion uses database-backed users, sessions and authenticator-app TOTP. Use `.env.local` for an isolated Neon development branch, with SQLite fallback and isolated SQLite test settings. Keep secrets and CLI context out of Git and the Vercel deploy.
- Preserve the public `SOLAR_SYSTEM_URL` in `study-hub/script.js` and keep the inline Science simulator and standalone explorer independently deployable.

## Solar System Explorer

- Keep the website buildless. The entry point in `solar-system/` is `index.html` with relative links to `style.css` and `script.js`. Use native HTML, CSS and JavaScript and keep art procedural.
- Use a deep-space #05070d backdrop, a twinkling canvas starfield, restrained glass controls, readable contrast and keyboard-accessible planet selection. Respect reduced-motion preferences.
- Explorer View compresses diameters and orbital distances independently. True Scale Preview uses one pixels-per-kilometre factor for the Sun, mean planet diameters and orbital radii. Labels and hit targets are interface overlays and retain readable screen dimensions.
- Render textured spheres and rings as depth-tested 3D geometry with a rotatable orthographic camera. Orthographic projection keeps the true-scale size conversion independent of depth. Keep the projected orbit paths and accessible screen-space controls aligned with the camera.
- Model circular, coplanar orbits using mean Sun distances and relative orbital periods. Use illustrative starting phases and omit axial rotation and ephemeris calculations. Surface artwork should depict recognizable features without implying photographic fidelity or current atmospheric conditions.
- Each planet record includes name, classification, display color, mean diameter in km, mean Sun distance in million km, representative temperature in Celsius, moon count and major examples, signed sidereal rotation in hours, orbital period in Earth days, initial phase, Explorer radius and descriptive copy. Derive Fahrenheit, AU, Earth-diameter ratios and converted periods in the UI. Date volatile moon counts and link to sources.
