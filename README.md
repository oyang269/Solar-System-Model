# Study Apps Monorepo

- [Solar System Explorer](solar-system/) is the standalone 3D orbital map.
- [Student Study Hub](study-hub/) includes a Pomodoro timer, study checklist, and lessons for science, math, and history.

## Vercel

Import the same repository into two Vercel projects. Choose the **Other** framework preset for both projects and leave the build command blank. Set **Root Directory** to `solar-system` for the explorer and `study-hub` for the hub. Deploy the explorer first, then paste its public HTTPS URL into `SOLAR_SYSTEM_URL` at the top of `study-hub/script.js` before deploying the hub.

## Local preview

Open either folder's `index.html` directly or serve the repository root with `python3 -m http.server 8000` and visit `/solar-system/` or `/study-hub/`. With the URL left blank, the Science lab tries the sibling explorer in local previews. The deployed hub keeps the lesson and quiz available while the live URL is being configured.
