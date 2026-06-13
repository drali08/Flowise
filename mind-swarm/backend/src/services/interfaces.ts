// ─────────────────────────────────────────────────────────────────────────────
// AI-layer service interfaces (Build Spec v2.0 §12).
//
// "AI layer (behind internal interfaces, prompts in versioned config)."
// Deterministic stub implementations live alongside; real implementations
// (Claude for synthesis/de-id/outcome text, pgvector for retrieval) implement
// these same interfaces and are selected by config. Nothing above this seam
// knows which is in use.
// ─────────────────────────────────────────────────────────────────────────────

import type {
    Case,
    ConfidenceBreakdown,
    Contribution,
    IDLensFindings,
    KBSource,
    KBSourceRef,
    Outcome,
    RedactedCase,
    Synthesis
} from '../domain/types.ts';

export interface DeidentificationService {
    // §6 step 2 — patient-safety critical. Produces the ONLY representation a
    // colleague or model may see. // VALIDATE: quality is reviewed by a human.
    redact(c: Case): Promise<RedactedCase>;
    // Final audit gate (Acceptance #10): assert no identifying strings survive.
    auditNoIdentifiers(payload: unknown, knownIdentifiers: string[]): { clean: boolean; leaks: string[] };
}

export interface RoutingService {
    // §6 step 3 — sub-specialty match over verified, gated colleagues.
    selectColleagues(c: RedactedCase, candidates: RoutingCandidate[]): RoutingDecision;
}

export interface RoutingCandidate {
    userId: string;
    subspecialties: import('../domain/types.ts').IDSubspecialty[];
    isOnline: boolean;
    verified: boolean;
    ndaAccepted: boolean;
    conflictDisclosed: boolean;
}

export interface RoutingDecision {
    targetSubspecialties: import('../domain/types.ts').IDSubspecialty[];
    orderedColleagueIds: string[]; // urgent → online first (§6 step 5)
    excluded: { userId: string; reason: string }[]; // gate failures (§6 step 6)
}

export interface RetrievalService {
    // §8.2 — RAG over the curated, versioned corpus. Only `curated` sources are
    // ever returned (Acceptance #7). Real impl: pgvector similarity search.
    retrieve(query: RetrievalQuery, curatedSources: KBSource[]): RetrievedSource[];
}

export interface RetrievalQuery {
    redacted: RedactedCase;
    contributionTexts: string[];
}

export interface RetrievedSource {
    source: KBSource;
    locator: string | null;
    relevance: number; // 0..1
}

export interface SynthesisInput {
    redacted: RedactedCase;
    contributions: Contribution[];
    retrieved: RetrievedSource[];
    version: number;
    triggeredBy: Synthesis['triggeredBy'];
    similarValidatedCaseScore: number; // 0..1, feeds confidence (§7.2.4 / Phase 3)
}

export interface SynthesisService {
    // §7.2 — composed EXCLUSIVELY from contributions + cited KB sources.
    // Throws if zero grounded sources (Acceptance #2). Every claim is provenance
    // -logged to a contributionId or KBSource id.
    synthesize(input: SynthesisInput): Omit<Synthesis, keyof import('../domain/types.ts').Entity | 'caseId' | 'validatedBy' | 'validatedAt'>;
}

export interface ConfidenceService {
    // §7.2.4 — 0..100 signal, NOT a probability of clinical correctness.
    compute(args: {
        contributions: Contribution[];
        retrieved: RetrievedSource[];
        similarValidatedCaseScore: number;
    }): { score: number; breakdown: ConfidenceBreakdown };
}

export interface StandardizedOutcomeService {
    // §9.1 — 3–5 context-aware standardized statements per outcome class.
    options(c: Case, outcome: Outcome): { id: string; text: string }[];
}

export interface IDLensService {
    // §11 — structured reasoning aids surfaced on every synthesis.
    analyze(args: { redacted: RedactedCase; contributions: Contribution[] }): IDLensFindings;
}

export interface AIServices {
    deid: DeidentificationService;
    routing: RoutingService;
    retrieval: RetrievalService;
    synthesis: SynthesisService;
    confidence: ConfidenceService;
    outcome: StandardizedOutcomeService;
    lenses: IDLensService;
}

export type { KBSourceRef };
