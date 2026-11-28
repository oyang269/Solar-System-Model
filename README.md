# Study Apps Monorepo

- [Solar System Explorer](solar-system/) is the standalone 3D orbital map.
- [Nexora](study-hub/) includes six Kindergarten–Year 12 subject tracks, study-material imports, the Nessie tutor, ambient audio and the Mission HQ arena. The companion [Django auth project](study-hub/DJANGO_AUTH_README.md) runs locally with SQLite or a Neon development branch.

## Vercel

Import the same repository into two Vercel projects. Choose the **Other** framework preset for both projects and leave the build command blank. Set **Root Directory** to `solar-system` for the explorer and `study-hub` for the hub. Deploy the explorer first, then confirm its public HTTPS URL in `SOLAR_SYSTEM_URL` at the top of `study-hub/script.js` before deploying the hub.

## Local preview

Open either folder's `index.html` directly or serve the repository root with `python3 -m http.server 8000` and visit `/solar-system/` or `/study-hub/`. With the URL left blank, the Science lab tries the sibling explorer in local previews. The deployed hub keeps the lesson and quiz available while the live URL is being configured.
