// ─────────────────────────────────────────────────────────────────────────────
// Mind Swarm — ID Edition · Domain Model (Build Spec v2.0 §4)
//
// Faithful TypeScript port of the locked schemas. All entities carry id /
// createdAt / updatedAt via the `Entity` base. Written in erasable-syntax-only
// TS (string-literal unions instead of enums) so it runs under Node's native
// type stripping with zero build step. Real persistence (Postgres + pgvector)
// and real AI swap in behind the repository / service interfaces, not here.
// ─────────────────────────────────────────────────────────────────────────────

export interface Entity {
    id: string;
    createdAt: string; // ISO-8601 — JSON-friendly; Date semantics preserved at the edges
    updatedAt: string;
}

// ─── Users & Credentials ─────────────────────────────────

export type UserRole = 'member' | 'validator' | 'admin'; // a member may own and contribute

export interface User extends Entity {
    role: UserRole;
    email: string;
    displayName: string;
}

export type VerificationStatus = 'pending' | 'verified' | 'rejected' | 'suspended';

export type IDSubspecialty =
    | 'general_id'
    | 'clinical_microbiology'
    | 'transplant_id'
    | 'immunocompromised_host'
    | 'antimicrobial_stewardship'
    | 'hiv'
    | 'mycology'
    | 'mycobacteria_tb'
    | 'virology'
    | 'opat'
    | 'bone_joint'
    | 'endocarditis_cied'
    | 'cns_infection'
    | 'tropical_travel'
    | 'infection_prevention';

export const ALL_SUBSPECIALTIES: IDSubspecialty[] = [
    'general_id',
    'clinical_microbiology',
    'transplant_id',
    'immunocompromised_host',
    'antimicrobial_stewardship',
    'hiv',
    'mycology',
    'mycobacteria_tb',
    'virology',
    'opat',
    'bone_joint',
    'endocarditis_cied',
    'cns_infection',
    'tropical_travel',
    'infection_prevention'
];

export interface Credential {
    type: string; // e.g. "MD", "PhD", "Board-Cert ID", "FRCPath"
    issuer: string;
    documentRef: string; // encrypted storage pointer
    verifiedBy: string | null; // admin/validator userId (manual, invitation-based)
    verifiedAt: string | null;
}

export interface ConflictDisclosure {
    note: string;
    disclosedAt: string;
}

export interface ContributionRecord {
    // NON-MONETARY. recognition + learning only.
    caseCount: number;
    endorsementsReceived: number;
    correctionsAppended: number;
    errorDownweights: number; // from proven-wrong cases; affects synthesis weight only
}

export interface MemberProfile {
    userId: string;
    credentials: Credential[]; // verified before activation
    idSubspecialties: IDSubspecialty[];
    institution: string | null;
    seniorityYears: number;
    verificationStatus: VerificationStatus;
    isOnline: boolean; // for urgent routing only (no premium)
    ndaAcceptedAt: string | null; // confidentiality agreement gate
    conflictDisclosures: ConflictDisclosure[];
    contributionRecord: ContributionRecord;
}

// ─── Case (ID-tuned intake) ──────────────────────────────

export type CaseType =
    | 'diagnostic_dilemma'
    | 'antimicrobial_selection'
    | 'stewardship_deescalation'
    | 'micro_result_interpretation' // pathogen vs contaminant, MIC, mechanism
    | 'transplant_id_consult'
    | 'opat_planning'
    | 'duration_of_therapy'
    | 'source_control_question'
    | 'infection_prevention_query'
    | 'outbreak_cluster';

export type ImmuneStatus = 'immunocompetent' | 'immunocompromised' | 'unknown';
export type Urgency = 'standard' | 'urgent';
export type SusceptibilityInterpretation = 'S' | 'I' | 'R' | 'unknown';

export interface TransplantContext {
    organType: string; // SOT type or HSCT (allo/auto)
    timeSinceTransplant: string; // e.g. "<1mo", "1-6mo", ">6mo"
    netImmunosuppression: string | null; // agents, intensity
    prophylaxis: string[]; // CMV, PJP, antifungal, etc.
    rejectionTreatmentRecent: boolean;
}

export interface Susceptibility {
    agent: string;
    mic: string | null;
    interpretation: SusceptibilityInterpretation;
}

export interface MicrobiologyResult {
    specimenType: string;
    organism: string | null;
    gramStain: string | null;
    susceptibilities: Susceptibility[];
    resistanceMechanism: string | null; // e.g. "ESBL", "KPC", "MRSA", "VRE"
    isLikelyContaminant: boolean | null;
}

export interface HostContext {
    immuneStatus: ImmuneStatus;
    transplant?: TransplantContext | null;
    relevantComorbidities: string[]; // free text, de-identified
    renalFunction: string | null; // for dosing (e.g., "eGFR ~30")
    hepaticFunction: string | null;
    allergies: string[]; // esp. beta-lactam/penicillin
    devicesHardware: string[]; // lines, prosthetics, CIED, grafts
}

export interface Attachment {
    id: string;
    label: string;
    storageRef: string; // encrypted object storage pointer
    redacted: boolean;
}

export type CaseStatus =
    | 'draft'
    | 'routing' // de-identifying + dispatching
    | 'collecting' // colleagues contributing
    | 'seed_synthesis' // 0-1 inputs: KB-grounded draft for owner
    | 'synthesizing' // 2+ inputs: full swarm synthesis
    | 'delivered' // output shown to owner
    | 'in_revision' // re-synthesis / swarm expansion requested
    | 'validated' // validator signed off
    | 'accepted' // owner acknowledged for use (≠ validation, ≠ closed)
    | 'awaiting_outcome' // outcome note not yet filed
    | 'closed' // outcome filed; archived to KB if consented
    | 'corrected'; // closed case later proven wrong (retro tag)

export interface Case extends Entity {
    ownerId: string;
    caseType: CaseType;
    title: string; // de-identified
    clinicalQuestion: string[]; // explicit question(s)

    hostContext: HostContext;

    syndrome: string | null;
    suspectedSource: string | null;
    microbiology: MicrobiologyResult[];
    priorAntimicrobials: string[];
    imagingLabsSummary: string | null;

    attachments: Attachment[];
    urgency: Urgency;
    redactedVersionId: string; // what colleagues actually see
    kbConsent: boolean; // owner consent to KB inclusion
    kbOptOut: boolean; // sensitive-case opt-out
    status: CaseStatus;

    // Routing bookkeeping (§6)
    routedTo: string[]; // colleague userIds the redacted case was dispatched to
    collectionWindowClosesAt: string | null;
}

// The de-identified projection that is the ONLY case representation a colleague
// or model is ever allowed to see (Acceptance Criteria #1).
export interface RedactedCase extends Entity {
    caseId: string;
    caseType: CaseType;
    title: string;
    clinicalQuestion: string[];
    hostContext: HostContext;
    syndrome: string | null;
    suspectedSource: string | null;
    microbiology: MicrobiologyResult[];
    priorAntimicrobials: string[];
    imagingLabsSummary: string | null;
    urgency: Urgency;
    redactionReport: RedactionReport;
}

export interface RedactionReport {
    redactedSpans: { field: string; category: string; replacement: string }[];
    audited: boolean;
    residualRiskFlags: string[]; // // VALIDATE: surfaced for human review
}

// ─── Contributions ───────────────────────────────────────

export type DissentStakes = 'low' | 'high' | null;

export interface EvidenceItem {
    citation: string;
    kbSourceId: string | null; // ideally KB-linked
    url: string | null;
}

export interface CorrectionNote {
    id: string;
    authorId: string;
    text: string;
    createdAt: string;
}

export interface Contribution extends Entity {
    caseId: string;
    colleagueId: string;
    body: string; // full text, always shown to owner
    evidence: EvidenceItem[];
    isStrongDissent: boolean;
    dissentStakes: DissentStakes;
    peerEndorsements: string[]; // colleagueIds of swarm peers endorsing
    conflictDisclosed: boolean;
    conflictNote: string | null;
    needsAnotherSubspecialty: IDSubspecialty | null;
    correctionNotes: CorrectionNote[];
    provenanceWeight: number | null; // 0..1, synthesis-weighting + recognition ONLY (non-monetary)
}

// ─── Synthesis ───────────────────────────────────────────

export type GroundedSourceType = 'contribution' | 'kb_source';

export interface GroundedClaim {
    text: string;
    sourceType: GroundedSourceType;
    sourceIds: string[]; // contributionId(s) or KBSource id(s)
}

export interface SubspecialtySection {
    subspecialty: IDSubspecialty | 'general';
    contributionId: string;
    summary: string;
}

export interface DissentFlag {
    // EXACT format (§7.3): "⚠ One contributor raises a significant concern — see input #N."
    text: string;
    contributionIndex: number; // the 1-based input # referenced in the text
}

export interface KBSourceRef {
    sourceId: string;
    locator: string | null; // section/page
}

export type SynthesisTrigger = 'initial' | 'expert_flag' | 'owner_clarification' | 'swarm_expansion';

export interface Synthesis extends Entity {
    caseId: string;
    version: number;
    mode: 'kb_grounded_seed' | 'single_contributor' | 'swarm'; // §7.1 label
    recommendation: string; // ONE decisive recommendation
    groundedClaims: GroundedClaim[]; // every claim → source(s)
    subspecialtySections: SubspecialtySection[] | null; // multi-input cases
    interInputConflicts: string[]; // explicit conflict flags
    dissentFlag: DissentFlag | null;
    confidenceScore: number; // 0..100, always displayed (§7.2.4)
    confidenceBreakdown: ConfidenceBreakdown; // explainability for the signal
    idLenses: IDLensFindings; // §11 structured reasoning aids surfaced
    kbSourcesUsed: KBSourceRef[]; // cited guideline/reference versions
    sourceContributionIds: string[];
    guidelineCurrencyWarning: string | null; // set if a cited source may be outdated
    triggeredBy: SynthesisTrigger;
    validatedBy: string | null; // validator userId
    validatedAt: string | null;
    label: string; // human-facing label, e.g. "KB-grounded draft — awaiting colleague review"
}

export interface ConfidenceBreakdown {
    colleagueAgreement: number; // 0..1
    evidenceStrength: number; // 0..1
    guidelineSupport: number; // 0..1
    validatedCaseSimilarity: number; // 0..1
    note: string; // "Signal only — not a probability the advice is clinically correct."
}

// §11 ID-specific lenses, surfaced on every synthesis.
export interface IDLensFindings {
    stewardship: string[]; // spectrum, IV→PO, de-escalation, AWaRe, duration, allergy de-label
    resistanceAware: string[]; // organism + MIC + mechanism reasoning; ineffective-agent flags
    sourceControl: string[]; // drainage / device removal / debridement prompts
    drugInteractions: string[]; // high-stakes DDIs incl. transplant emphasis
    doseAdjustment: string[]; // renal/hepatic dosing from hostContext
    transplantTimeline: string[]; // net immunosuppression / time-since-transplant reasoning
    microInterpretation: string[]; // contaminant-vs-pathogen reasoning
}

// ─── Knowledge Base ──────────────────────────────────────

export type KBSourceKind =
    | 'society_guideline'
    | 'reference_text'
    | 'primary_literature'
    | 'local_antibiogram'
    | 'validated_case';

export type KBReviewStatus = 'curated' | 'pending_review' | 'retired';

export interface KBSource extends Entity {
    kind: KBSourceKind;
    title: string;
    publisher: string; // e.g. "IDSA", "AST IDCOP", "ECIL", "CDC", "WHO"
    version: string; // edition / year
    publishedDate: string | null;
    reviewStatus: KBReviewStatus;
    curatedBy: string | null; // validator userId
    embeddingRef: string; // vector index pointer
    jurisdictionScope: string | null; // global / regional / institutional
    supersededByVersion: string | null; // §8.3 known successor edition → currency warning
    // Searchable content for the deterministic retrieval stub (real impl: pgvector).
    content: string;
    keywords: string[];
    subspecialties: IDSubspecialty[];
}

// ─── Outcome & Corrections ───────────────────────────────

export type Outcome = 'resolved' | 'improved' | 'unchanged' | 'worsened' | 'unknown';

export interface OutcomeNote extends Entity {
    caseId: string;
    ownerId: string;
    outcome: Outcome;
    standardizedTextId: string; // chosen from AI-generated options
    standardizedText: string;
    freeTextAddendum: string | null;
    followUpAt: string | null; // outcomes in ID often resolve later
    filedAt: string;
    outcomeUnverified: boolean; // §9.1 — set when archived after final reminder w/o outcome
}

export interface CorrectionRecord {
    provenWrongAt: string;
    explanation: string;
    downweightedColleagueIds: string[];
    notifiedUserIds: string[];
    filedBy: string;
    adjudicatedBy: string | null; // validator
}

export interface LibraryEntry extends Entity {
    caseId: string;
    anonymizedCase: Record<string, unknown>; // ALL identifiers stripped (audited)
    anonymizedContributions: Record<string, unknown>[];
    finalSynthesis: Record<string, unknown>;
    outcome: Outcome;
    kbSourcesUsed: KBSourceRef[];
    correctedTag: boolean;
    correctionRecord: CorrectionRecord | null;
    viewLog: string[]; // userIds, for correction notification
    kbSourceId: string; // the validated_case KBSource this entry became (§8.4)
}

// ─── Audit (§10.7) ───────────────────────────────────────

export type AuditEventType =
    | 'deidentification'
    | 'state_transition'
    | 'synthesis_version'
    | 'source_citation'
    | 'validation_signoff'
    | 'kb_archive'
    | 'correction'
    | 'access';

export interface AuditEvent extends Entity {
    type: AuditEventType;
    caseId: string | null;
    actorId: string | null;
    detail: Record<string, unknown>;
    at: string;
}
