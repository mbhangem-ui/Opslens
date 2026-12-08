# OpsLens

**See how your work really flows.** OpsLens is a browser-based process-mining tool for campuses and businesses: upload an event log CSV and get the real process map, bottlenecks, rework loops and automation opportunities.

Built for the _Campus & Industries | Build Smarter Ecosystems_ hackathon.

## Status

Early scaffold. Landing page, upload flow and mining dashboard are in progress.

## Tech stack

- Next.js (App Router) + React + TypeScript
- Plain CSS with design tokens
- Lenis smooth scroll, React Flow process map, Recharts
- Deployed on Vercel

## Development

```bash
npm install
npm run dev
```

Local notes (Windows): scripts run Webpack instead of Turbopack because this machine's Application Control policy blocks Next's native SWC binary; the WASM SWC fallback is used automatically. In PowerShell, run npm via `cmd /c "npm ..."` if `npm.ps1` is blocked.
