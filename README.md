# OpsLens---https://opslens-web-pfn3.vercel.app/

**See how your work really flows.**

OpsLens is a browser-based process-mining tool for campuses and businesses: upload an event log CSV and get the real process map, bottlenecks, rework loops and automation opportunities.

Built for the _Campus & Industries | Build Smarter Ecosystems_ hackathon.

- Live demo: https://opslens-web-pfn3.vercel.app/
- Repository: https://github.com/mbhangem-ui/Opslens

## Problem

Every campus and business runs on processes nobody can actually see: applications bounce between desks, orders get re-packed, tickets loop between teams. Teams usually optimize the diagram on the wall instead of the workflow that really happens.

## Chosen verticals

Both: **Campus** and **Industry**. One product, two moods switched from the UI (`Campus` / `Industry`), each with its own vocabulary and sample logs.

## Solution

1. **Upload** an event log (case id, activity, timestamp, optional resource) as CSV.
2. **Discover** the real process from the data - not from assumptions.
3. **Diagnose** bottlenecks, rework loops and the variants that cost the most time.
4. **Automate** the steps worth automating, with an estimated time saved.

Everything runs client-side: no backend, no database, and no data leaves the browser.

## Approach

- A small deterministic mining engine in TypeScript (directly-follows graph, variants, waiting/service times, rework detection, automation heuristics).
- Sample datasets for both moods so the demo works without an account or a real ERP export.
- A landing page with a "calm vault" design system: dark frame, pale stage, notched tabs, measured motion, marquee and interactive service cards.

## Technology stack

- Next.js 16 (App Router) + React + TypeScript
- Plain CSS with design tokens (`--u` layout unit, container queries)
- Lenis smooth scroll, React Flow process map, Recharts
- Vitest for tests
- Deployed on Vercel

## Status

Landing page and a working analyzer are implemented: upload a CSV (or use the built-in Campus/Industry sample logs), and get a process map, KPIs, bottlenecks, rework and automation candidates. Report export, the what-if simulator and richer case views are in progress.

## Development

```bash
npm install
npm run dev    # http://localhost:3000
npm test       # Vitest
npm run build
```

Local notes (Windows): scripts run Webpack instead of Turbopack because this machine's Application Control policy blocks Next's native SWC binary; the WASM SWC fallback is used automatically. In PowerShell, run npm via `cmd /c "npm ..."` if `npm.ps1` is blocked.

## Project structure

- `app/` - pages, layout and global styles
- `components/landing/` - landing sections, hooks and motion helpers
- `lib/` - shared domain logic and mode configuration
- `directives/` - project SOP and living spec
- `execution/` - deterministic scripts (sample data, mining checks)
- `.tmp/` - intermediates (never committed)

## Assumptions

- Event logs are CSV files with a case id, an activity and a timestamp; the resource column is optional.
- Timestamps can be unordered and duplicated; the engine normalizes them per case.
- Demo data is synthetic and clearly labeled; no real company or student data is shipped.

## Evaluation map

| Criterion | How OpsLens addresses it |
| --- | --- |
| **Code quality** | TypeScript strict, ESLint (`eslint-config-next` core-web-vitals + TS), small typed modules (`lib/mining.ts`, hooks, motion helpers), comments on non-obvious decisions. |
| **Security** | 100% client-side (no server, database or secrets), security headers, CSV input validation and row skipping, no `dangerouslySetInnerHTML`, `npm audit` clean. |
| **Efficiency** | Static pages, single rAF loops, IntersectionObserver-driven motion, memoized graph layout, the process map is loaded on demand. |
| **Testing** | Vitest: mining engine, CSV parsing and timestamp formats, sample logs end-to-end, modes and motion math (`npm test`). |
| **Accessibility** | Semantic landmarks, keyboard-operable cards and toggles, `aria-pressed`, `prefers-reduced-motion` support; Lighthouse accessibility 100 on the landing and the analyzer. |
| **Problem statement alignment** | A real problem in both Campus and Industry verticals, one switchable product, deployable Next.js web app, public repo with this README. |
