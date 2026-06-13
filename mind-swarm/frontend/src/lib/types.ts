// UI-facing subset of the backend domain model. Kept in sync with
// backend/src/domain/types.ts (the API returns these shapes verbatim).

export interface GroundedClaim {
    text: string;
    sourceType: 'contribution' | 'kb_source';
    sourceIds: string[];
}

export interface DissentFlag {
    text: string;
    contributionIndex: number;
}

export interface KBSourceRef {
    sourceId: string;
    locator: string | null;
}

export interface ConfidenceBreakdown {
    colleagueAgreement: number;
    evidenceStrength: number;
    guidelineSupport: number;
    validatedCaseSimilarity: number;
    note: string;
}

export interface IDLensFindings {
    stewardship: string[];
    resistanceAware: string[];
    sourceControl: string[];
    drugInteractions: string[];
    doseAdjustment: string[];
    transplantTimeline: string[];
    microInterpretation: string[];
}

export interface SubspecialtySection {
    subspecialty: string;
    contributionId: string;
    summary: string;
}

export interface Synthesis {
    id: string;
    caseId: string;
    version: number;
    mode: 'kb_grounded_seed' | 'single_contributor' | 'swarm';
    label: string;
    recommendation: string;
    groundedClaims: GroundedClaim[];
    subspecialtySections: SubspecialtySection[] | null;
    interInputConflicts: string[];
    dissentFlag: DissentFlag | null;
    confidenceScore: number;
    confidenceBreakdown: ConfidenceBreakdown;
    idLenses: IDLensFindings;
    kbSourcesUsed: KBSourceRef[];
    sourceContributionIds: string[];
    guidelineCurrencyWarning: string | null;
    triggeredBy: string;
    validatedBy: string | null;
    validatedAt: string | null;
}

export interface EvidenceItem {
    citation: string;
    kbSourceId: string | null;
    url: string | null;
}

export interface CorrectionNote {
    id: string;
    authorId: string;
    text: string;
    createdAt: string;
}

export interface Contribution {
    id: string;
    caseId: string;
    colleagueId: string;
    body: string;
    evidence: EvidenceItem[];
    isStrongDissent: boolean;
    dissentStakes: 'low' | 'high' | null;
    peerEndorsements: string[];
    conflictDisclosed: boolean;
    conflictNote: string | null;
    correctionNotes: CorrectionNote[];
    provenanceWeight: number | null;
}

export interface CaseEntity {
    id: string;
    ownerId: string;
    caseType: string;
    title: string;
    status: string;
    urgency: string;
    routedTo: string[];
    kbConsent: boolean;
    kbOptOut: boolean;
}

export interface OutcomeNote {
    id: string;
    outcome: string;
    standardizedText: string;
    freeTextAddendum: string | null;
}

export interface CaseBundle {
    case: CaseEntity;
    contributions: Contribution[];
    synthesis: Synthesis | null;
    outcome: OutcomeNote | null;
}
