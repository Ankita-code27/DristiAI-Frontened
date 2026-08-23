# DrishtiAI — Frontend

Explainable AI for Diabetic Retinopathy Screening in Rural India — Smart India Hackathon 2026.

This is the **frontend only**. No backend exists yet, so all data comes from a
mock API layer at `src/api/client.js` that simulates network latency and
returns realistic fake data shaped like the real backend contract.

## Stack

- React 19 + Vite
- React Router v7
- Tailwind CSS v4 (CSS-based theme, see `src/index.css`)
- lucide-react for icons

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:5173. On the login screen, enter any 10-digit number
and pick a role — auth is mocked, so any input works.

## Project structure

```
src/
├── api/client.js         # Mock API layer — THE backend contract to implement
├── components/           # Reusable UI: Button, Card, Input, Badge, Loader,
│                          #   EmptyState, ErrorMessage, Sidebar, Topbar, AppShell
├── context/               # AuthContext, LanguageContext (English/Hindi)
├── pages/                 # Login, Dashboard, NewScreening, ScreeningResults,
│                          #   Patients, PatientDetail, Reports, Settings
├── utils/format.js        # Date + severity formatting helpers
└── index.css              # Design tokens (colors, type, motion) via @theme
```

## Connecting the real backend

1. Set `VITE_API_BASE_URL` in `.env` (copy `.env.example`).
2. In `src/api/client.js`, replace each function body with a real `fetch`
   call to that base URL, keeping the same function signature and return
   shape — no other file needs to change.
3. Endpoints currently assumed (see comments in `client.js` for full shapes):
   - `POST /auth/login`
   - `GET /dashboard/summary`
   - `GET /screenings?limit=`
   - `GET /patients?query=`
   - `GET /patients/:id`
   - `POST /screenings` (image upload + AI inference — returns classification,
     confidence, Grad-CAM style heatmap regions, findings, and a recommendation)

If the real endpoints differ, flag it — don't guess field names.

## Design notes

- Palette and the retina-disc motif (login screen, loading state, results
  heatmap) are drawn directly from fundus photography, not a generic
  dashboard template — see `RetinaMark` in `components/Sidebar.jsx` and
  `ScanningLoader` in `components/Loader.jsx`.
- Type: IBM Plex Sans (UI, has Devanagari support for future Hindi text) +
  Source Serif 4 (headings).
- Built mobile-first: sidebar collapses to an off-canvas drawer under `lg`.
- Every interactive element has visible focus states; motion respects
  `prefers-reduced-motion`.

## What's not built yet

- Real authentication (OTP verification)
- PDF report export (button is present, wired to nothing)
- Reports page (empty state only — waiting on backend reporting endpoint)
- Full Hindi translation coverage (only nav labels are translated as a proof
  of concept — extend `LanguageContext.jsx`'s `STRINGS` object for more)
