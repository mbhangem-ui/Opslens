# OpsLens — Project Directive (v0.1)

> Living SOP. Update it whenever we learn something (API limits, edge cases, better flows). Never create or overwrite directives extemporaneously.

## Goal

Build and deploy **OpsLens** for the hackathon "Campus & Industries | Build Smarter Ecosystems": process mining for small organizations. Upload an event log CSV, discover the *real* workflow, surface bottlenecks / rework / variants, suggest automation, export a report. One Next.js app with two moods: **Campus** and **Industry**.

## Hard constraints (from Challenge.md)

- Functional website built with React/Next, deployed with a public link.
- Public GitHub repo, **one branch only**, repo **< 10 MB**.
- README.md: problem, chosen vertical, solution, approach, tech stack, assumptions.
- Git + GitHub configured **before** development. Max 2 submission attempts.

## Product

Fully client-side: no backend, no database, no data leaves the browser (privacy selling point).

### Dual mode (one deployment, switcher in the UI)

| | Campus | Industry |
|---|---|---|
| Vocabulary | students, applications, requests | orders, tickets, cases |
| Sample logs | placements, admissions, library/IT requests | order-to-delivery, support tickets, loan applications |
| Accent emphasis | lilac / butter | indigo / butter |

Mode persists in `localStorage`.

### Screens

1. **Landing** (design: see below): hero, marquee of log sources, 3 service cards, CTA into the app.
2. **Upload**: drag & drop CSV, auto-detect columns, inline mapping fixer, preview table, sample dataset chips.
3. **Dashboard**: KPI cards, process map (React Flow), bottleneck ranking, rework loops.
4. **Tabs**: Variants table, Cases explorer, Automation opportunities (+ what-if simulator).
5. **Export**: one-page Markdown/print report (KPIs, map snapshot, top bottlenecks, automation list).

## CSV contract

- Required columns: case ID, activity, timestamp. Optional: resource.
- Auto-detect delimiter (`,` `;` `\t`), BOM, quoted fields, encoding fallback.
- Timestamp formats: ISO 8601, `dd/mm/yyyy[ hh:mm]`, `yyyy-mm-dd hh:mm`, Excel serials.
- Unparseable rows: counted, shown with examples, user chooses drop or fix.

## Mining engine (client-side TypeScript, Web Worker)

- Sort per case by timestamp; drop exact duplicate (case, activity, timestamp) events.
- **DFG**: nodes = activities; edges = directly-follows with counts, avg/median waiting time.
- **Variants**: activity sequence per case; group and rank; happy path = most frequent.
- **KPIs**: cases, events, activities, avg/median lead time, rework rate, throughput.
- **Bottlenecks**: edge wait × frequency score; per-activity service time.
- **Rework**: repeated activities, self-loops, cycles (Tarjan SCC).
- **Automation candidates**: heuristic from volume, repetition, waiting time, rule-based names.
- **What-if simulator**: change activity duration → recompute estimated lead time.
- **Layout**: layered DAG, back-edges routed to avoid spaghetti; aggregate rare activities into "Other".

## Design system (Nightward brief as DNA)

- Tokens: page `#fcfcfc`, frame `#100c20`, stage `#e8e8e8`, ink `#141123`, lilac `#a9a5f3`, indigo `#9898ea`, butter `#f8ec9e`, muted `#5d5b66`, soft `#b7b5c6`.
- Inter only, via `next/font`.
- Layout unit `--u`: desktop `contentWidth / 1440` set in JS; ≤820 px `min(width/390, 1.5px)`.
- Hero: dark frame + pale stage, tab notches, concave fillets.
- Motion: title slide 530 ms (18 linear WAAPI keyframes), marquee 90u px/s, card rise stagger 0/333/667 ms, hover crossfade .57 s with `linear()` easing.
- Lenis 1.1.13 smooth scroll (`lerp .067`) driven by a single rAF loop.
- Playful touches: token traveling process edges, bottleneck edge pulsing red then "healing" green, spring mode pills.
- `prefers-reduced-motion`: no Lenis, no entrances, no marquee, instant crossfades.
- Self-made CSS/SVG visuals only: no remote videos, no CDN dependencies at runtime.

## Architecture (3-layer, per AGENTS.md)

- `directives/` — SOPs (this file).
- `execution/` — deterministic scripts (sample log generator, mining math checks).
- `.tmp/` — intermediates, gitignored.
- App code at repo root (Next.js App Router + plain CSS with custom properties).

## Edge cases to handle

Empty file; header-only; wrong delimiter; BOM; quoted fields; file > 10 MB (warn); duplicate rows; missing columns; invalid timestamps; unsorted events; single-event cases; one activity; cycles; non-ASCII case IDs; zero-variance durations.

UI: loading skeletons, empty states, error boundaries, no-results states, keyboard focus, aria-pressed on toggles.

## Deployment

- Vercel production deployment → public link.
- GitHub repo public, single `main` branch.

## Improvement log (living)

- **Toolchain**: ESLint 10 + `eslint-config-next` (core-web-vitals + TS). TypeScript is pinned to 6.0.3 because typescript-eslint doesn't support TS 7 yet. Scripts: `npm run lint`, `npm test`, `npm run build`.
- **Analyzer v1 built** at `/analyze`: CSV upload with auto column detection, built-in Campus/Industry sample logs (try + download), client-side mining engine (`lib/mining.ts`: DFG, variants, KPI, bottlenecks, rework, automation heuristics), React Flow process map, KPI cards, bottleneck/automation panels and variant table. Sample data is deterministic (`lib/sample-logs.ts`). 25 Vitest tests cover motion math, modes, parsing/mining and the sample logs end-to-end.
- **React Flow gotcha**: custom nodes need explicit `<Handle>` elements or edges silently fail to render. Keep the attribution (hiding it requires a Pro license).
- **Landing v1 built** with the Nightward design DNA adapted to OpsLens: dark frame + pale stage with notched tabs and concave fillets, `--u` layout unit, measured WAAPI motion (title slide, staggered card rise), 90u/s marquee, butter hover crossfade on cards, Campus/Industry mood pills persisted in `localStorage`, self-made gradient/process-graph hero art (no remote videos), Lenis smooth scroll, reduced-motion support.
- **Quality gate**: Lighthouse on the landing returns Accessibility 100, Best Practices 100, SEO 100. Re-run after every major UI change.
- **Testing**: Vitest wired up (`npm test`), covering motion keyframe math and mode config.
- **Windows dev machine**: Application Control policy blocks Next's native SWC binary (`next-swc.win32-x64-msvc.node`). Fix: WASM SWC fallback + Webpack. Scripts use `next dev --webpack` / `next build --webpack`. If the WASM registry lookup fails, set `$env:npm_config_registry = "https://registry.npmjs.org/"`. If Next claims the WASM package "is not installed", delete the empty `node_modules/next/wasm` folder and rebuild.
- **PowerShell**: `npm.ps1` is blocked by execution policy. Use `cmd /c "npm ..."` (or `npm.cmd`).
- **Git**: not on PATH; bundled with GitHub Desktop at `%LOCALAPPDATA%\GitHubDesktop\app-3.7.2\resources\app\git\cmd\git.exe`.
- **Next 16 generates `AGENTS.md`** at the repo root on `next dev`; commit it with the work so the tree stays clean.
- **Launch video (brag)**: the `/brag-slim` skill from latent-spaces/brag is installed at `.agents/skills/brag-slim` (opencode discovers it). `brag-output/` is gitignored - never commit the video (repo must stay < 10 MB). FFmpeg 9.1 is installed via winget (not on the old PATH; find it under `%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg_*`). Gotchas learned: the in-app browser throttles rAF/timers when its window is occluded (measure rAF first - `tabs.focus` helps only briefly), so drive canvas capture with MessageChannel macrotasks + `captureStream(0)`/`requestFrame`; browser downloads cap at ~5 MiB (split recordings); 1080p capture drops ~25% of frames here, 720p ~5%, so record 720p and upscale/conform with ffmpeg.
