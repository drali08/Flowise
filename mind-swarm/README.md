# Mind Swarm — Infectious Diseases & Clinical Microbiology Edition

A private, **invitation-only** clinical reasoning and knowledge-synthesis tool
for a trusted network of infectious-diseases physicians, clinical
microbiologists, and transplant-ID specialists.

> Implementation of **Build Specification v2.0** (No-Payment, Single-Field
> Clinical Instance). **No payments. No marketplace. No public access.**

## 📱 Ships as a fully-offline Android app (APK)

The primary deliverable is an **installable Android APK that runs entirely
on-device** — the whole reasoning engine and knowledge base execute inside the
app. **No server, no cloud, no GitHub, no network at runtime.** Cases persist to
device storage and survive restarts.

- **How it works:** the same pure-TypeScript core (`backend/src`) that powers the
  server runs inside the app's WebView (bundled by Vite via the `@core` alias),
  with state snapshotted to device storage through `@capacitor/preferences`.
  See [`OFFLINE_ARCHITECTURE.md`](./OFFLINE_ARCHITECTURE.md).
- **Build the APK:** the turnkey path — on your own macOS/Linux machine, run
  `cd mind-swarm/frontend && bash ../scripts/build-apk.sh`. It auto-installs a
  local Android SDK (no Android Studio needed), builds, and drops the APK in
  your `~/Downloads` as `MindSwarmID-debug.apk`. Manual / Android Studio /
  signed-release steps are in [`BUILD_APK.md`](./BUILD_APK.md) (use the Android
  Studio path on Windows).
- **App id / name:** `com.mindswarm.id` · "Mind Swarm ID".

> Note: building the `.apk` requires the Android SDK + Android Gradle deps from
> Google's Maven the first time. In restricted networks/sandboxes those Google
> endpoints can be blocked, so the final `gradle assembleDebug` must run on a
> normal-internet machine (local or CI). Everything up to that point is done.

A member brings a real, **de-identified** case. The tool routes it to invited
colleagues. AI **synthesizes their inputs** into one decisive recommendation,
**grounded in and cross-referenced against a curated, citable ID knowledge
base**, with dissent preserved and a confidence signal shown. A validator signs
off. Validated, outcome-linked cases enrich the knowledge base.

**AI is connective tissue, not author.** Every synthesized claim maps to a
colleague input or a cited KB source. No ungrounded AI medical claims, ever. The
treating clinician remains fully accountable.

---

## What's here

```
mind-swarm/
├── backend/      Node + TypeScript. Domain model, services, lifecycle, HTTP API, tests.
│   └── src/
│       ├── domain/        §4 schemas, §5 state machine, utils
│       ├── services/      AI layer behind interfaces (§12): de-id, routing,
│       │                  retrieval/RAG, synthesis, confidence, outcome, ID lenses
│       ├── repositories/  persistence seam (in-memory now; Postgres+RLS later)
│       ├── app/           MindSwarmService — orchestration + every hard rule
│       ├── api/           zero-dependency HTTP API
│       ├── audit/         append-only audit log (§10.7)
│       └── seed/          starter curated KB (§13 Phase 1)
│   └── test/     acceptance.test.ts — one block per §14 criterion (all 12 pass)
└── frontend/     React + TypeScript + Tailwind. Locked output presentation (§7.4).
```

## Design seams (stubs now, real later — as scoped)

The AI layer and persistence sit **behind internal interfaces** (`§12`). This
build ships deterministic, dependency-free implementations so the whole system
runs and the acceptance criteria are testable offline. Swapping in the real
implementations is a localized change — nothing above the seam changes:

| Seam | Now (this build) | Later |
|---|---|---|
| `RetrievalService` | keyword/term overlap over the seeded KB | **pgvector** similarity over embedded, versioned sources |
| `SynthesisService` | deterministic, provenance-logged composition | **Claude** call, citation-enforced, same invariants post-validated |
| `DeidentificationService` | aggressive rule-based redaction + residual-risk flags | clinical NER de-id **+ human review queue** (`// VALIDATE`) |
| Repositories | in-memory (`createMemoryRepositories`) | **PostgreSQL** with row-level security |

Selection happens in `backend/src/app/bootstrap.ts` and
`backend/src/services/index.ts`.

---

## Run it

Requires **Node ≥ 22.6** (uses native TypeScript type-stripping — no build step
for the backend).

```bash
# Backend API + a seeded demo network/case
cd backend
npm start            # → http://localhost:4000  (prints demo ids)
npm test             # → 12/12 acceptance criteria (§14)

# Frontend (after `npm install` in frontend/)
cd ../frontend
npm install
npm run dev          # → http://localhost:5173  (proxies /api → :4000)
```

Paste the demo `caseId` / `ownerId` / `validatorId` / `colleagueId` the backend
prints into the UI's session-identities panel, then drive the lifecycle.

### API quick tour

```bash
curl localhost:4000/health
curl -X POST localhost:4000/cases/<caseId>/contributions \
  -H 'Content-Type: application/json' \
  -d '{"colleagueId":"<id>","body":"De-escalate to meropenem; confirm stent source control."}'
curl -X POST localhost:4000/cases/<caseId>/synthesize -d '{"triggeredBy":"initial"}'
curl localhost:4000/cases/<caseId>            # full bundle: case + inputs + synthesis + outcome
curl localhost:4000/cases/<caseId>/audit      # append-only audit trail
```

---

## Non-negotiable principles — where they live

1. **Humans reason; AI synthesizes and cites.** `SynthesisService` throws on
   zero grounded sources; the recommendation prose is assembled *from*
   `groundedClaims`, so no sentence can exist without a mapped source.
2. **Treating clinician is accountable.** Disclaimer on every output and recorded
   at acceptance (`acceptForUse`). `accepted` ≠ validation ≠ closure.
3. **Patient privacy is absolute.** De-identification before any colleague/model
   access; the redacted projection is the *only* representation they ever see.
4. **Dissent is preserved.** High-stakes strong dissent → the exact quiet line
   (`§7.3`); low-stakes stays in the full input list.
5. **Credentialed, invitation-only.** Routing gates on verification + NDA +
   conflict disclosure.
6. **Guideline currency matters.** `guidelineCurrencyWarning` fires on stale or
   superseded cited sources.
7. **The validated, outcome-linked KB is the asset.** `closed` + consent + no
   opt-out promotes a case into the KB as a `validated_case` source; proven-wrong
   self-heals it.

See [`SPEC_COMPLIANCE.md`](./SPEC_COMPLIANCE.md) for the full criterion-by-criterion
map and the catalogue of `// SPEC-GAP` / `// VALIDATE` markers.

---

## Safety, compliance, and scope notes

- **De-identification is the most safety-critical step and is `// VALIDATE`.**
  The rule-based stub deliberately over-redacts (over-redaction is safe; missed
  identifiers are not) and flags residual risk for human review. It is **not** a
  substitute for a validated clinical de-id pipeline + human sign-off.
- **No payments** anywhere — enforced by an acceptance test that scans the source
  tree for payment/escrow/payout integrations.
- HIPAA-aligned handling (encryption in transit/at rest, access logging, BAAs)
  is a deployment concern flagged in the spec; this build keeps the audit trail
  and privacy gates that make it achievable.
- This is **peer decision support** (e-consult / curbside model), never decision
  authority and never a substitute for the bedside team.
