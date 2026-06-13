// ─────────────────────────────────────────────────────────────────────────────
// ConfidenceService — deterministic stub (§7.2.4).
//
// 0..100 signal from four inputs: colleague agreement, evidence strength/recency,
// guideline support, and similarity to past validated cases. ALWAYS displayed,
// and ALWAYS framed as a signal — never a probability the advice is clinically
// correct. The breakdown is returned for explainability in the UI.
// ─────────────────────────────────────────────────────────────────────────────

import type { ConfidenceBreakdown, Contribution } from '../domain/types.ts';
import type { ConfidenceService, RetrievedSource } from './interfaces.ts';

const NOTE = 'Signal only — reflects colleague agreement, evidence, and guideline support. NOT a probability that the advice is clinically correct.';

function clamp01(n: number): number {
    return Math.max(0, Math.min(1, n));
}

export class StubConfidenceService implements ConfidenceService {
    compute(args: { contributions: Contribution[]; retrieved: RetrievedSource[]; similarValidatedCaseScore: number }): {
        score: number;
        breakdown: ConfidenceBreakdown;
    } {
        const { contributions, retrieved, similarValidatedCaseScore } = args;

        // ── Colleague agreement ──
        // More contributors raises it; a high-stakes strong dissent and unresolved
        // peer endorsement spread lowers it. With 0 inputs (KB-only seed), agreement
        // is undefined → neutral-low.
        let colleagueAgreement: number;
        if (contributions.length === 0) {
            colleagueAgreement = 0.4; // KB-grounded seed: no colleague concurrence yet
        } else {
            const base = Math.min(1, 0.5 + (contributions.length - 1) * 0.15);
            const highStakesDissent = contributions.some((c) => c.isStrongDissent && c.dissentStakes === 'high');
            const endorsementSignal = contributions.reduce((acc, c) => acc + Math.min(c.peerEndorsements.length, 3), 0);
            const endorseBoost = Math.min(0.2, endorsementSignal * 0.05);
            colleagueAgreement = clamp01(base + endorseBoost - (highStakesDissent ? 0.25 : 0));
        }

        // ── Evidence strength/recency ──
        // Weighted by retrieval relevance and the recency of cited sources.
        const evidenceStrength = retrieved.length === 0 ? 0.2 : clamp01(retrieved.reduce((acc, r) => acc + r.relevance * recencyFactor(r), 0) / retrieved.length + 0.1);

        // ── Guideline support ──
        const guidelineHits = retrieved.filter((r) => r.source.kind === 'society_guideline' && r.relevance > 0.2).length;
        const guidelineSupport = clamp01(guidelineHits === 0 ? 0.15 : 0.4 + guidelineHits * 0.2);

        // ── Validated-case similarity (Phase 3) ──
        const validatedCaseSimilarity = clamp01(similarValidatedCaseScore);

        const breakdown: ConfidenceBreakdown = {
            colleagueAgreement: round2(colleagueAgreement),
            evidenceStrength: round2(evidenceStrength),
            guidelineSupport: round2(guidelineSupport),
            validatedCaseSimilarity: round2(validatedCaseSimilarity),
            note: NOTE
        };

        // Weighted blend → 0..100.
        const score = Math.round(
            100 * clamp01(0.4 * colleagueAgreement + 0.25 * evidenceStrength + 0.25 * guidelineSupport + 0.1 * validatedCaseSimilarity)
        );

        return { score, breakdown };
    }
}

function recencyFactor(r: RetrievedSource): number {
    const d = r.source.publishedDate ? new Date(r.source.publishedDate) : null;
    if (!d || Number.isNaN(d.getTime())) return 0.8;
    const years = (Date.now() - d.getTime()) / (365 * 24 * 3600 * 1000);
    if (years <= 3) return 1;
    if (years <= 6) return 0.85;
    if (years <= 10) return 0.65;
    return 0.45;
}

function round2(n: number): number {
    return Math.round(n * 100) / 100;
}
