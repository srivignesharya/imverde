# Publishing ImVerde

The app is a Next.js 14 App Router project with **no database, no auth and no external assets** — fonts are self-hosted, the only server-side dependency is Google's Gemini API. That makes it about as cheap and simple to host as a web app gets: one deploy, one env var, done.

The repo is already deploy-ready (verified: `npm run build` clean, production smoke test passed). Below is the whole path, in order.

---

## 0. Decide one thing first: is it a product or a demo?

The reader is Gemini. Without a key, uploads return **demo figures** (the app says so loudly in an amber strip on the results page, and `/api/health` reports `engine: "demo"`).

| | Without `GEMINI_API_KEY` | With it |
|---|---|---|
| Uploads | deterministic mock numbers | the bill is actually read |
| Honest? | yes — clearly labelled | yes |
| Worth publishing? | as a design preview only | as the product |

**Get a key:** <https://aistudio.google.com/apikey> → create → copy. Free tier exists and is rate-limited; billing-enabled keys are cheap per bill (one bill image is a couple of thousand tokens — pennies per hundred bills at current Flash pricing; put a budget alert on the Google Cloud project anyway).

> **Model churn is real.** `gemini-2.0-flash` — the model this app shipped with — **has been retired** and now answers `404 NOT_FOUND`. That failure looks exactly like a working demo, which is why `extraction.ts` now walks a short list (`GEMINI_MODEL`, then `gemini-2.5-flash`, then `gemini-flash-latest`), retries once on a transient 503, disables "thinking" tokens so the JSON can't be truncated, and reports which model actually answered. `GEMINI_MODEL` defaults to `gemini-2.5-flash`.

---

## 1. Push the code to GitHub

```bash
cd /home/user/imverde
git init                       # if it isn't a repo yet
git add -A
git commit -m "ImVerde v0.1 — Ledger"
gh repo create imverde --private --source=. --push
# or: create the repo on github.com and `git remote add origin … && git push -u origin main`
```

`node_modules`, `.next` and `.env*` are already ignored. `screens/`, `analysis/` and `test/` are source-only and never served — keep them (they're the audit trail) or delete them, nothing breaks.

---

## 2. Deploy to Vercel (recommended for Next.js)

### Via the dashboard
1. <https://vercel.com/new> → **Import Git Repository** → pick `imverde`.
2. Framework is detected as **Next.js**; leave build commands alone (`npm run build`).
3. **Environment Variables** → add:

| Name | Value | Needed? |
|---|---|---|
| `GEMINI_API_KEY` | your key | yes, for a real product |
| `GEMINI_MODEL` | `gemini-2.0-flash` | optional (default) |
| `NEXT_PUBLIC_SITE_URL` | `https://your-domain` (can add after the domain) | yes, for OG/robots/sitemap |
| `EXTRACT_RATE_LIMIT` | `10` (per IP per 10 min) | optional |
| `EXTRACT_DAILY_BUDGET` | `1000` (process-wide daily cap) | optional |

4. Optional but worth it for Indian traffic: **Project → Settings → Functions → Region → Mumbai (`bom1`)**.
5. **Deploy.** First build takes ~1–2 minutes.

### Via the CLI
```bash
cd /home/user/imverde
npx vercel link            # create/link the project
npx vercel env add GEMINI_API_KEY production
npx vercel env add NEXT_PUBLIC_SITE_URL production
npx vercel --prod
```

You get `https://imverde.vercel.app`. Every `git push` to `main` redeploys.

---

## 3. Add a domain (optional, ~₹800–1,200/year)

1. Buy `imverde.in` / `imverde.app` (Namecheap, Cloudflare, BigRock, GoDaddy — any).
2. **Vercel → Settings → Domains → Add** `imverde.in` and `www.imverde.in`.
3. At your registrar, either point the nameservers at Vercel, **or**:
   - `A` record `@` → `76.76.21.21`
   - `CNAME` record `www` → `cname.vercel-dns.com`
4. Wait for DNS (minutes to a few hours; Vercel issues the TLS certificate automatically).
5. Set `NEXT_PUBLIC_SITE_URL=https://imverde.in` in Vercel and redeploy, so canonical URLs, `robots.txt`, `sitemap.xml` and the share card all use the real domain.

---

## 4. Post-deploy smoke test (2 minutes, do this every deploy)

```bash
BASE=https://your-domain

curl -s $BASE/api/health            # {"engine":"gemini","live":true,...} ← both matter
curl -s -o /dev/null -w '%{http_code}\n' $BASE/            # 200
curl -s -o /dev/null -w '%{http_code}\n' $BASE/directions  # 404  (archive is dev-only, by design)
curl -s -o /dev/null -w '%{http_code}\n' $BASE/robots.txt  # 200
```

Then in a browser, on a phone as well as a desktop:
1. `/` → cover loads, fonts render (Archivo headline, Plex Mono figures).
2. `/analyze` → **Try the sample bill** → results appear. Check the footer strip: it must **not** say "Demo specimen" if the key is set.
3. Numbers sanity: the results headline's kg CO₂ should equal units × 0.675, and the ledger's ₹/month column should add up to the "N actions · ₹X/mo" in the section header. (This is exactly what `test/ui.mjs` asserts locally.)
4. Upload a real bill photo of your own → check units and payable match the paper.
5. `/privacy` renders and the colophon link works.

---

## 4b. Every model you set must be probed, not assumed

`/api/health` returns:

```json
{ "engine": "gemini", "model": "gemini-2.5-flash", "candidates": [...], "live": true,
  "detail": "usable: gemini-2.5-flash, gemini-flash-latest" }
```

`engine` = a key exists. `live` = that key can reach a model that still exists. If `live` is false, every upload will fall back to demo figures and the results page will say so — check this field first whenever "the reader stopped working".

**Verified on 4 Nov 2026 against a live key:** a rendered TGSPDCL bill (312 kWh, ₹2,413, 01–30 Sep 2026) read **3/3 attempts** as `gemini-2.5-flash`, units `312`, amount `2413`, period `2026-09-01 → 2026-09-30`, confidence `0.9`, no warnings. Gemini Flash does return `503 high demand` under load; the retry + model fallback absorbs it, and if all of it fails the page now says *"Figures on this page are not from your bill"* rather than the misleading *"no API key configured"*.

## 5. What is already handled

- **Abuse control** — `/api/analyze/extract` is a paid proxy, so it has a per-IP sliding window (10 / 10 min) and a process-wide daily ceiling, both env-tunable. Rejected uploads don't consume the allowance. Note the honest limitation: on serverless each instance counts separately, so this stops casual abuse and runaway loops, not a determined attacker. If you ever need hard limits, swap the body of `src/lib/rate-limit.ts` for Upstash Redis — the call site doesn't change.
- **Upload limits** — 10 MB cap, PDF/JPG/PNG/WEBP/HEIC only, field clamping, 60 s function budget.
- **No storage** — bills are read in memory, analyses live in the visitor's `localStorage`. Nothing to leak, nothing to back up, no DPDP data-controller obligations beyond what `/privacy` states.
- **Privacy page** — `/privacy` explains the data flow and every constant in the maths. Linked from the colophon on every page.
- **SEO/sharing** — `metadataBase`, OpenGraph + Twitter card with `public/og.png` (1200×630), favicon at `src/app/icon.svg`, `robots.txt` and `sitemap.xml` generated from `NEXT_PUBLIC_SITE_URL`.
- **Dev-only surfaces** — the `/directions` archive and its tab 404 in a production build (verified against `next start`), so nothing stale or off-message ships.
- **No external requests** — fonts are local, no analytics, no CDN scripts. Fast on a 3G phone and it works with a strict CSP.

---

## 6. Costs, realistically

| Item | Cost |
|---|---|
| Vercel Hobby | ₹0 (fine for this: static pages + one function; Hobby is non-commercial) |
| Vercel Pro | ~$20/mo — needed the moment you charge money or want team/analytics features |
| Domain | ₹800–1,200/yr |
| Gemini Flash | free tier covers a demo; paid is cents per hundred bills — set a Cloud budget alert |
| Database | **₹0** — there isn't one |

If you outgrow Hobby's non-commercial terms but don't want Vercel Pro: the app runs unchanged on any Node 20 host (Railway, Render, Fly.io, a ₹400/mo VPS) with `npm run build && npm start`. There is no serverless-specific code.

---

## 7. Before you tell anyone about it

- [ ] `/api/health` says `gemini`
- [ ] One real bill of your own reads correctly (units, amount, period)
- [ ] The demo strip is gone from `/results`
- [ ] Ledger column adds to the header figure
- [ ] Mobile 390 px: no horizontal scroll, How panels readable
- [ ] `/privacy` reachable from the footer of every page
- [ ] `NEXT_PUBLIC_SITE_URL` matches the live domain (check the share card in WhatsApp/X)
- [ ] Google Cloud budget alert set on the project that owns the Gemini key

## 7b. Rotate the key you already have

The key was pasted into a chat message, so treat it as exposed: create a fresh key in AI Studio, put **that** one in Vercel (`GEMINI_API_KEY`), and delete the old one from the AI Studio console. It is never written into the repo — `.env.local` is git-ignored and the only tracked env file is `.env.example` with empty values (verified: `git ls-files | grep .env` → `.env.example`).

## 8. Known gaps to fix in v0.2 (unchanged by deployment)

- No way to **delete** a stored analysis from the UI (clearing site data works; a button is better).
- Household size can be edited after the fact, but the region cannot.
- No auth — deliberate. Add it only when history needs to cross devices or you start charging (see the reasoning in this session's notes).
- `test/run.ts` is not yet wired to CI. `npm run test:corpus` runs the 2,400-bill audit in ~1.4 s; a GitHub Action calling it would catch a regression on every push.
