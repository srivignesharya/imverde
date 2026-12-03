# ImVerde — /analyze · /results · /dashboard

**Made by IMV.**

The three app pages that turn an electricity bill into a carbon score and a rupee-ranked
savings plan, built to drop into the existing ImVerde codebase.

Everything runs **without credentials** (demo mode) and upgrades itself the moment you add a
`GEMINI_API_KEY` and Supabase env vars.

```bash
npm install
npm run dev        # http://localhost:3000
```

---

## Art direction — A · Ledger (adopted)

The brief moved in two rounds. v1 (card-and-ring SaaS dashboard) was rejected as too basic and
too optimised; round 2 built three divergent directions over the *same* analysis. **B · Instrument**
went in first, then the call moved to **A · Ledger** — and the whole app now speaks that language.

- **Palette** — newsprint `#efebe0`, ink `#141a15`, one vermillion `#b3341c`, hairlines at 17% ink.
  No radii, no shadows, no gradients anywhere.
- **Type** — Archivo 400–800 for display and prose, IBM Plex Mono for every figure, label and
  table cell. Self-hosted, zero network requests.
- **Grammar** — a masthead with a 4px top rule, one continuous rule grid, captions in 9.5px
  tracked mono, dotted nothing, boxed score panels with a 20-cell red scale, and ledger rows
  (`No. · action · ₹/mo · kWh · CO₂ · payback`) you can tick off.
- **Restraint rule** — modelled figures say so in place: "Where the units went — modelled",
  "Projected twelve months · not measured". The register is a CEA annexure, not a pitch.

B · Instrument and C · Ground truth are archived at `/directions` (chooser) and
`/directions/{instrument,ground}` — reference spreads only, not merged in. The archived spreads use
the round-1 specimen (373 kWh / 305.9 kg / score 48); the live demo seed is a different household
(TGSPDCL, 298 kWh / 244.4 kg / score 57). Each is internally consistent; they are not the same bill.

## What's in here

| Route | What it does |
| --- | --- |
| `/` | Cover — headline, the arithmetic in four steps, the four constants, the three sections as a contents table, method notes |
| `/analyze` | Submit a bill: occupants stepper, state/DISCOM select, ruled fields, corner-free dropzone, four-stage reader, "use a sample bill" canvas generator, last specimen on file |
| `/results` | The report: "298 units. 244 kilos of carbon." headline, boxed performance index with a 20-cell red scale, four figures, modelled load table with share bars, reading notes + twelve-month bars, and the ranked ledger split into *no capital required* and *capital and billing* with a payback column and engagement ticks |
| `/dashboard` | Household ledger: latest index, four figures, units/spend/carbon trend with value labels, benchmark bars, engagement totals, first three actions, every specimen on file, CSV export |
| `/directions` | Archived A/B/C comparison. Not part of the product. |

Supporting pieces:

```
src/
  app/
    page.tsx                        # cover
    analyze/page.tsx                # intake
    results/page.tsx                # the report
    dashboard/page.tsx              # the ledger
    directions/                     # archived art-direction spreads
    api/analyze/extract/route.ts    # Gemini extraction endpoint
  components/  Masthead.tsx  BillIntake.tsx  Logo.tsx  DirectionBack.tsx
  styles/ledger.css                 # the whole ledger language (rules, tables, rows, fields)
  lib/
    extraction.ts   # Gemini Flash call, normalisation, deterministic sample extractor
    carbon.ts       # CEA factor, log score curve, per-person intensity math
    actions.ts      # India-specific savings catalogue (parametric on the bill)
    analyze.ts      # composes extraction + metrics + actions + shortlist
    load-profile.ts # modelled circuit split (season × household size × BEE/DISCOM shares)
    store.ts        # localStorage persistence + React hooks (demo mode)
    format.ts       # INR / kWh / kg / date formatting
    supabase/       # browser/server clients + persistence helpers
supabase/schema.sql # profiles · analyses · actions_log · bills bucket · RLS
```

## The math (all in `src/lib/`)

- **CO₂** = units × **0.82 kg CO₂/kWh** (CEA CO₂ Baseline Database).
- **Intensity** = kWh ÷ days ÷ household size — scores are per person per day, so a
  5-person family isn't punished for a bigger bill.
- **Score** = `100 − 30·log₂(intensity / 1.2)`, clamped 4–100:
  efficient home (1.2 kWh/person/day) → 100, India average (2.4) → 70,
  AC-heavy 4.0 → 48. Grades A+ / A / B / C / D.
- **Actions** are expressed as *fractions of the user's own bill*, then capped, so a 90-unit
  bill is never told it can save 300 units. Each action carries kWh, ₹, kg CO₂, upfront
  cost, payback, and a `basis` string explaining exactly how the number was derived.
- **Top 3** deliberately excludes capital-heavy retrofits (solar ≥ ₹20k) — those live in the
  long list with payback worked out.

## Environment

Copy `.env.example` → `.env.local`:

```bash
GEMINI_API_KEY=…            # optional; without it the API returns deterministic demo figures
GEMINI_MODEL=gemini-2.0-flash
NEXT_PUBLIC_SUPABASE_URL=…  # optional; without it the app runs on localStorage
NEXT_PUBLIC_SUPABASE_ANON_KEY=…
```

### Graceful degradation

- No `GEMINI_API_KEY` → `mockExtraction()` returns stable, plausible numbers and the UI shows an
  amber "Demo figures" banner. Same file in, same numbers out — good for demos and tests.
- Gemini failure → the route catches, falls back to demo numbers, and pushes a warning into
  `extraction.warnings` so the user is told in-line instead of hitting an error page.
- No Supabase → `lib/store.ts` persists to `localStorage` and seeds five months of demo history
  on first visit. Add Supabase and wire `auth.getUser()` into `persistAnalysisRemote()` (already
  written in `lib/supabase/persist.ts`) to switch to Postgres.

## Notes for the rest of the build

1. **Auth gate.** `/analyze`, `/results`, `/dashboard` assume a signed-in user; wrap them in
   `middleware.ts` redirecting to `/auth?next=…`. `persistAnalysisRemote(analysis, userId)` is
   ready to call after `saveAnalysis()`.
2. **Storage lifecycle.** The route parses in memory only — nothing is written to the `bills`
   bucket. If you later stage files for retries, upload to `bills/<user_id>/<file>` (RLS enforces
   the folder) and delete right after extraction; the pg_cron block in `schema.sql` is the backstop.
3. **Animation budget.** Almost none, on purpose: the ledger is a printed object. Only the
   upload progress bar and hover states move; `prefers-reduced-motion` kills even those.
4. **Fonts** are self-hosted in `src/fonts/*.woff2` via `next/font/local` (Archivo 400–800 +
   IBM Plex Mono), declared once in the root layout as `--f-archivo` / `--f-plex`, so no external
   requests and no layout shift.
5. **Design tokens** live as CSS variables in `globals.css` (paper only: `--canvas`, `--surface`,
   `--line`, `--content`, `--muted`, `--accent`). The page language lives in
   `src/styles/ledger.css` under a `.ld` scope — never as inline `<style>` inside a server
   component, which breaks hydration (`>` re-escapes to `&gt;`).
6. **Tests worth writing first:** `computeMetrics` (period math, leap months), `scoreFromIntensity`
   (curve anchors), `normalizeExtraction` (DD/MM/YYYY parsing, missing fields), `sumPotential`
   (45% cap).

## Attribution — made by IMV

The credit is part of the product, not just the repo. It appears in the masthead of every page
(`ImVerde | Made by IMV`), in the closing colophon rule at the foot of `/`, `/analyze`,
`/results` and `/dashboard`, in the document metadata (`authors`, `creator`, `publisher`,
`openGraph.siteName`, `made-by`), in the clipboard summary, in the CSV export (a `made_by`
column, file named `imverde-imv-ledger.csv`), and on the generated sample bill
("Sample bill generated by ImVerde (made by IMV) for demo purposes only.").

## Verified

`npx tsc --noEmit` passes; `npm run build` is clean (10 routes); `/`, `/analyze`, `/results`,
`/dashboard`, `/directions` return 200; upload → extraction → results → dashboard round-trip
works end-to-end in a headless browser at 1440@2x and 390px, with no console or hydration
errors. Screenshots live in `screens/`.
