# ImVerde — trust and usability pass

## Delivered
- Preserved ledger palette, typography, rules and no-account flow.
- BillReview gates saving/navigation after extraction: editable consumption, amount, provider, dates and optional printed tariff, original warnings, model confidence caveat, validation and review provenance. Calculations are rebuilt from confirmed inputs.
- Existing reports can be corrected without changing their IDs or losing action selections.
- Optional household context: existing occupants/state defaults are disclosed and collapsible. Review additionally asks AC/electric-water-heating ownership; “no” removes the matching model slice and appliance-specific recommendation. Unknown retains generic assumptions. Context survives local storage and recomputation.
- Results lead with consumption, derived carbon, and a no-capital suggested first step. Separate fact/calculation/estimate labels; appliance split no longer described as measured.
- Action details include assumptions, upfront cost, simple-payback limitations, overlap caveat, and an explicitly illustrative ±30% sensitivity range—not an empirically validated confidence interval.
- Upload guidance, retryable network/time-out errors, keyboard drop-zone fix, and accessible status/error messages. Progress stages explicitly described as illustrative, not measured percentages.
- Mobile single-column review/summary, legible input sizes and larger primary/stepper touch targets.
- Header/footer IMV links open the requested Instagram profile.

## Verification
- TypeScript and production build passed.
- Existing 2,400-bill corpus: 156,573 assertions; no blocker/high/medium failures. Existing A6 impact-label discrepancy remains: 184 / 14,621 low-severity cases.
- Playwright at desktop 1440 and mobile 390: mocked extraction → review → invalid-date rejection → correct → report → edit → reload persistence; context exclusions and Instagram URL checked, no page errors or horizontal page overflow.
- Ownership exclusions tested through both recomputeAnalysis and withHouseholdSize.
- Browser tests use mocked extraction, not a new live Gemini quality evaluation.

## Remaining release work
- Deployment still requires credentials/user action; this is a local preview, not a public production release.
- Existing Next 14.2.14 installation reports security advisories. Upgrade and regression-test before public launch; not changed as part of this UI patch.
- Savings remain modelled, not verified measurements. Broader real-bill evaluation is still required.
- No account, chatbot or gamification added. No detailed appliance-runtime questionnaire or calibrated uncertainty model added.

To reproduce: npm ci; npm run typecheck; npm run test:corpus; npm run build.
Browser regression additionally requires Playwright + Chromium, a running local server, and compiled corpus fixtures: node test/review-ui.mjs.
