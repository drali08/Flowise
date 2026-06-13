# Spec Compliance Map — Build Spec v2.0

How this implementation satisfies the specification, plus the open decisions
(`// SPEC-GAP`) and human-sign-off points (`// VALIDATE`).

## Acceptance Criteria (§14 — Definition of Done)

All 12 are exercised by `backend/test/acceptance.test.ts` (run `npm test` in
`backend/`). Status: **12/12 passing.**

| # | Criterion | Where enforced | Test block |
|---|---|---|---|
| 1 | Raw identified content never in colleague/model payload | `DeidentificationService.redact`; only `RedactedCase` is ever served (`getRedactedCaseForColleague`) | §14.1 |
| 2 | Every claim maps to ≥1 source; zero-source synthesis impossible | `SynthesisService.synthesize` throws on no sources; recommendation built from `groundedClaims` | §14.2 |
| 3 | Synthesis cites specific KB sources w/ version/date | `kbSourcesUsed` → `KBSource.version`/`publishedDate` | §14.3 |
| 4 | 2-input → one Swarm box; 0–1 → labeled KB-grounded seed | `mode`/`label` via `synthesisStateForInputCount`; one latest synthesis | §14.4 |
| 5 | High-stakes strong dissent → exact flag w/ input #; low-stakes → none | `DissentFlag` exact string, 1-based index | §14.5 |
| 6 | `accepted` ≠ close; only outcome closes; disclaimer shown | `acceptForUse` (→ `awaiting_outcome`), `fileOutcome` (→ `closed`); disclaimer in recommendation + audit | §14.6 |
| 7 | Non-curated never used; retired stops influencing | `RetrievalService` filters `reviewStatus==='curated'`; `setKBReviewStatus('retired')` | §14.7 |
| 8 | `guidelineCurrencyWarning` on stale/superseded | `currencyWarning()` (STALE_YEARS, `supersededByVersion`) | §14.8 |
| 9 | Proven-wrong: correctedTag + errorDownweights + viewLog notify | `fileProvenWrong` | §14.9 |
| 10 | KB entries contain no original identifiers | archive uses redacted projections + `auditNoIdentifiers` gate | §14.10 |
| 11 | No-consent / opt-out never enters KB or retrieval | `fileOutcome` archives only if `kbConsent && !kbOptOut` | §14.11 |
| 12 | No payment/escrow/payout code path | source-tree scan assertion | §14.12 |

## Lifecycle & engines

- **§5 State machine** — `domain/stateMachine.ts` (legal transitions, hard rules,
  collection windows). Every transition is audited.
- **§6 Routing** — `services/routing.ts` (sub-specialty match, gates, urgent
  online-first ordering, `needsAnotherSubspecialty` re-open).
- **§7 Synthesis** — `services/synthesis.ts` (one decisive recommendation,
  provenance log, dissent flag, inter-input conflicts, confidence, ID lenses,
  currency warning). Modes per §7.1; presentation per §7.4 (`frontend`).
- **§8 KB & RAG** — curated-only retrieval, versioned/dated sources, validation
  loop promotes `validated_case` sources (`archiveToKB`).
- **§9 Outcomes/disputes/corrections** — standardized outcome text, re-synthesis,
  correction notes, self-healing proven-wrong flow.
- **§10 Privacy/safety** — de-id before routing, NDA + conflict gates, append-only
  audit, consent-gated KB inclusion.
- **§11 ID lenses** — `services/idLenses.ts` (stewardship, resistance, source
  control, DDIs w/ transplant emphasis, dose adjustment, transplant timeline,
  micro interpretation).
- **Phases 1–3** — Phase 1 core; Phase 2 disputes/corrections/endorsements/
  provenance/currency; Phase 3 local antibiogram in KB, transplant interaction/
  timeline lens, validated-case similarity feeding confidence, KB analytics.

## `// VALIDATE` — human sign-off points

- **De-identification quality** (`services/deidentification.ts`,
  `services/interfaces.ts`, `domain/types.ts`): patient-safety critical. The
  stub over-redacts and raises `residualRiskFlags`; a validated clinical de-id
  pipeline **with human review** must replace/augment it before real use.
- **Synthesis groundedness** (real `SynthesisService`): the Claude system prompt
  must forbid ungrounded claims and outputs must be post-validated against the
  zero-ungrounded-claim invariant already enforced here.
- **Medico-legal alignment** (§10.4): e-consult/documentation framing must be
  aligned to the deploying institution's expectations.

## `// SPEC-GAP` — deferred/defaulted decisions

- **Proven-wrong filing & adjudication** (`app/MindSwarmService.ts`): default
  implemented — owner or any contributing colleague may file; validator
  adjudicates (`adjudicatedBy` set when filer is validator/admin).
- **Outcome reminders → auto-archive** (§9.1): `outcomeUnverified` flag exists
  on `OutcomeNote`; the reminder scheduler (7/30/90d) and final auto-archive job
  is not wired (no scheduler in this offline build).
- **Proprietary reference licensing** (§8.1) and **BAA coverage** (§12): external/
  contractual; not code.
- **IRB/QI pathway** (§10.6): institutional process; not code.

## Deliberately out of scope (locked by spec)

- **No payments / escrow / payout** — verified absent by test §14.12.
- **No marketplace, no public access** — closed, invitation-only network.
