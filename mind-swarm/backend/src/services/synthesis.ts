// ─────────────────────────────────────────────────────────────────────────────
// SynthesisService — deterministic stub ("Megamind", §7).
//
// Composes ONE decisive recommendation EXCLUSIVELY from human contributions +
// cited KB sources. Two invariants are enforced in code, not just prompt:
//   • Zero grounded sources ⇒ synthesis is impossible (throws). (Acceptance #2)
//   • The recommendation prose is assembled FROM groundedClaims, so no sentence
//     can exist without a mapped contributionId or KBSource id. (No ungrounded
//     AI medical claims — Principle 1.)
//
// The real implementation swaps this for a Claude call whose system prompt
// forbids ungrounded claims and whose output is post-validated against the same
// invariants. The ID lenses (§11), confidence (§7.2.4), dissent flag (§7.3),
// inter-input conflict flags, and guideline-currency warning (§8.3) are all
// produced here so every synthesis carries them.
// ─────────────────────────────────────────────────────────────────────────────

import type { Entity, GroundedClaim, KBSourceRef, Synthesis } from '../domain/types.ts';
import type { ConfidenceService, IDLensService, RetrievedSource, SynthesisInput, SynthesisService } from './interfaces.ts';

export const STALE_YEARS = 5; // §8.3 staleness threshold (configurable later)

type SynthesisDraft = Omit<Synthesis, keyof Entity | 'caseId' | 'validatedBy' | 'validatedAt'>;

export class StubSynthesisService implements SynthesisService {
    private confidence: ConfidenceService;
    private lenses: IDLensService;
    constructor(confidence: ConfidenceService, lenses: IDLensService) {
        this.confidence = confidence;
        this.lenses = lenses;
    }

    synthesize(input: SynthesisInput): SynthesisDraft {
        const { redacted, contributions, retrieved, version, triggeredBy, similarValidatedCaseScore } = input;

        // ── Invariant: no synthesis without a grounded source (Acceptance #2). ──
        if (contributions.length === 0 && retrieved.length === 0) {
            throw new Error('Synthesis requires ≥1 grounded source (a colleague input or a cited KB source). A synthesis with zero sources cannot exist.');
        }

        const ordered = [...contributions].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        const mode: Synthesis['mode'] = ordered.length >= 2 ? 'swarm' : ordered.length === 1 ? 'single_contributor' : 'kb_grounded_seed';
        const label =
            mode === 'kb_grounded_seed'
                ? 'KB-grounded draft — awaiting colleague review'
                : mode === 'single_contributor'
                  ? 'Single-contributor synthesis (+ KB grounding) — awaiting further colleague review'
                  : 'Swarm synthesis';

        // ── Build grounded claims (the provenance log). ──
        const groundedClaims: GroundedClaim[] = [];

        // (a) KB-grounded claims, weighted toward guidelines.
        const sortedRetrieved = [...retrieved].sort((a, b) => guidelineRank(b) - guidelineRank(a) || b.relevance - a.relevance);
        for (const r of sortedRetrieved.slice(0, 4)) {
            groundedClaims.push({
                text: `Per ${r.source.publisher} — ${r.source.title} (${r.source.version}): ${snippet(r.source.content)}`,
                sourceType: 'kb_source',
                sourceIds: [r.source.id]
            });
        }

        // (b) Contribution-grounded claims, weighted by provenanceWeight, dissent last.
        const weighted = [...ordered].sort((a, b) => (b.provenanceWeight ?? 0.5) - (a.provenanceWeight ?? 0.5));
        for (const c of weighted) {
            const lead = c.isStrongDissent ? 'Dissenting input' : 'Colleague input';
            groundedClaims.push({
                text: `${lead}: ${snippet(c.body)}`,
                sourceType: 'contribution',
                sourceIds: [c.id]
            });
            // KB-linked evidence cited by the colleague reinforces the same claim.
            for (const e of c.evidence) {
                if (e.kbSourceId) {
                    const last = groundedClaims[groundedClaims.length - 1];
                    if (!last.sourceIds.includes(e.kbSourceId)) {
                        last.sourceType = 'contribution';
                        last.sourceIds.push(e.kbSourceId);
                    }
                }
            }
        }

        // ── ONE decisive recommendation, assembled from grounded claims only. ──
        const recommendation = buildRecommendation(mode, weighted.length, groundedClaims);

        // ── Sub-specialty sections (multi-input). CaseService enriches the actual
        //    sub-specialty from the contributor profile; here we key by contribution. ──
        const subspecialtySections =
            ordered.length >= 2
                ? ordered.map((c) => ({ subspecialty: 'general' as const, contributionId: c.id, summary: snippet(c.body, 220) }))
                : null;

        // ── Inter-input conflict flags (§7.2.3). ──
        const interInputConflicts = detectConflicts(ordered);

        // ── Dissent flag (§7.3): first high-stakes strong dissent, 1-based input #. ──
        let dissentFlag: Synthesis['dissentFlag'] = null;
        const dissentIdx = ordered.findIndex((c) => c.isStrongDissent && c.dissentStakes === 'high');
        if (dissentIdx >= 0) {
            const n = dissentIdx + 1;
            dissentFlag = { text: `⚠ One contributor raises a significant concern — see input #${n}.`, contributionIndex: n };
        }

        // ── ID lenses (§11). ──
        const idLenses = this.lenses.analyze({ redacted, contributions: ordered });

        // ── Confidence (§7.2.4). ──
        const { score: confidenceScore, breakdown: confidenceBreakdown } = this.confidence.compute({
            contributions: ordered,
            retrieved,
            similarValidatedCaseScore
        });

        // ── Guideline-currency warning (§8.3). ──
        const guidelineCurrencyWarning = currencyWarning(retrieved);

        const kbSourcesUsed: KBSourceRef[] = retrieved.map((r) => ({ sourceId: r.source.id, locator: r.locator }));
        const sourceContributionIds = ordered.map((c) => c.id);

        return {
            version,
            mode,
            recommendation,
            groundedClaims,
            subspecialtySections,
            interInputConflicts,
            dissentFlag,
            confidenceScore,
            confidenceBreakdown,
            idLenses,
            kbSourcesUsed,
            sourceContributionIds,
            guidelineCurrencyWarning,
            triggeredBy,
            label
        };
    }
}

function guidelineRank(r: RetrievedSource): number {
    return r.source.kind === 'society_guideline' ? 1 : 0;
}

function snippet(text: string, max = 320): string {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (clean.length <= max) return clean;
    const cut = clean.slice(0, max);
    const lastStop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('; '));
    return (lastStop > max * 0.5 ? cut.slice(0, lastStop + 1) : cut) + ' …';
}

function buildRecommendation(mode: Synthesis['mode'], inputCount: number, claims: GroundedClaim[]): string {
    const header =
        mode === 'kb_grounded_seed'
            ? 'Integrated recommendation (KB-grounded draft — no colleague inputs yet):'
            : mode === 'single_contributor'
              ? 'Integrated recommendation (one colleague input + KB grounding):'
              : `Integrated recommendation (synthesis of ${inputCount} colleague inputs + KB grounding):`;

    // Every line is a grounded claim → the recommendation cannot contain an
    // ungrounded sentence. Citation markers reference source IDs for traceability.
    const lines = claims.map((c, i) => `${i + 1}. ${c.text} [${c.sourceType === 'kb_source' ? 'KB' : 'input'}:${c.sourceIds.join(',')}]`);

    const tail =
        'Decision-support only — the treating clinician remains fully accountable. ' +
        'Confirm organism/spectrum, dose for organ function, route, duration, source control, and follow-up against the cited sources and the full inputs below.';

    return [header, ...lines, '', tail].join('\n');
}

// Lightweight directional-conflict detection between inputs (§7.2.3).
function detectConflicts(contributions: { id: string; body: string }[]): string[] {
    const conflicts: string[] = [];
    const narrow = /\b(de-?escalat|narrow|step ?down|stop|discontinu|shorten)\b/i;
    const broaden = /\b(broaden|escalat|add coverage|empiric|widen|extend duration)\b/i;
    for (let i = 0; i < contributions.length; i++) {
        for (let j = i + 1; j < contributions.length; j++) {
            const a = contributions[i];
            const b = contributions[j];
            const aN = narrow.test(a.body);
            const aB = broaden.test(a.body);
            const bN = narrow.test(b.body);
            const bB = broaden.test(b.body);
            if ((aN && bB) || (aB && bN)) {
                conflicts.push(`Inputs #${i + 1} and #${j + 1} diverge on therapeutic direction (narrow/de-escalate vs broaden/escalate) — reconcile before acting.`);
            }
        }
    }
    return conflicts;
}

function currencyWarning(retrieved: RetrievedSource[]): string | null {
    const stale: string[] = [];
    for (const r of retrieved) {
        if (r.source.supersededByVersion) {
            stale.push(`${r.source.publisher} ${r.source.title} — a newer edition (${r.source.supersededByVersion}) exists.`);
            continue;
        }
        if (r.source.publishedDate) {
            const years = (Date.now() - new Date(r.source.publishedDate).getTime()) / (365 * 24 * 3600 * 1000);
            if (years > STALE_YEARS) stale.push(`${r.source.publisher} ${r.source.title} (${r.source.version}) — older than ${STALE_YEARS} years; verify currency.`);
        }
    }
    if (stale.length === 0) return null;
    return `Guideline-currency caution: ${stale.join(' ')}`;
}
