# Mind Swarm — ID Edition · Full Source Code

> Build Specification v2.0 (No-Payment, Single-Field Clinical Instance).
> Closed, invitation-only clinical reasoning & knowledge-synthesis tool that
> ships as a **fully offline on-device Android app**. No payments, no
> marketplace, no public access. Generated 2026-06-13T16:06:32Z.

This single document concatenates every source file (the shared TypeScript
core, the on-device Capacitor app, tests, the authored Android resources, and
the build tooling). Generated files (node_modules, dist, Gradle wrapper, build
outputs) are excluded.

## Table of contents


**Project root**

- [`package.json`](#packagejson)
- [`.gitignore`](#gitignore)

**Backend · Domain model**

- [`backend/src/domain/types.ts`](#backend-src-domain-typests)
- [`backend/src/domain/stateMachine.ts`](#backend-src-domain-statemachinets)
- [`backend/src/domain/util.ts`](#backend-src-domain-utilts)

**Backend · Repositories (persistence seam)**

- [`backend/src/repositories/interfaces.ts`](#backend-src-repositories-interfacests)
- [`backend/src/repositories/memory/index.ts`](#backend-src-repositories-memory-indexts)

**Backend · AI services (§12 seam)**

- [`backend/src/services/interfaces.ts`](#backend-src-services-interfacests)
- [`backend/src/services/deidentification.ts`](#backend-src-services-deidentificationts)
- [`backend/src/services/routing.ts`](#backend-src-services-routingts)
- [`backend/src/services/retrieval.ts`](#backend-src-services-retrievalts)
- [`backend/src/services/idLenses.ts`](#backend-src-services-idlensests)
- [`backend/src/services/confidence.ts`](#backend-src-services-confidencets)
- [`backend/src/services/synthesis.ts`](#backend-src-services-synthesists)
- [`backend/src/services/outcome.ts`](#backend-src-services-outcomets)
- [`backend/src/services/index.ts`](#backend-src-services-indexts)

**Backend · Orchestration & audit**

- [`backend/src/app/errors.ts`](#backend-src-app-errorsts)
- [`backend/src/audit/audit.ts`](#backend-src-audit-auditts)
- [`backend/src/app/MindSwarmService.ts`](#backend-src-app-mindswarmservicets)
- [`backend/src/app/bootstrap.ts`](#backend-src-app-bootstrapts)

**Backend · Knowledge base seed**

- [`backend/src/seed/seedKB.ts`](#backend-src-seed-seedkbts)

**Backend · HTTP API & entry**

- [`backend/src/api/server.ts`](#backend-src-api-serverts)
- [`backend/src/index.ts`](#backend-src-indexts)

**Backend · Tests (acceptance §14 + offline)**

- [`backend/test/acceptance.test.ts`](#backend-test-acceptancetestts)
- [`backend/test/offline-persistence.test.ts`](#backend-test-offline-persistencetestts)

**Backend · Config**

- [`backend/package.json`](#backend-packagejson)
- [`backend/tsconfig.json`](#backend-tsconfigjson)

**App (on-device) · Config**

- [`frontend/package.json`](#frontend-packagejson)
- [`frontend/tsconfig.json`](#frontend-tsconfigjson)
- [`frontend/vite.config.ts`](#frontend-viteconfigts)
- [`frontend/capacitor.config.ts`](#frontend-capacitorconfigts)
- [`frontend/tailwind.config.js`](#frontend-tailwindconfigjs)
- [`frontend/postcss.config.js`](#frontend-postcssconfigjs)
- [`frontend/index.html`](#frontend-indexhtml)

**App (on-device) · Engine bridge**

- [`frontend/src/lib/engine.ts`](#frontend-src-lib-enginets)
- [`frontend/src/lib/types.ts`](#frontend-src-lib-typests)

**App (on-device) · Entry & shell**

- [`frontend/src/main.tsx`](#frontend-src-maintsx)
- [`frontend/src/index.css`](#frontend-src-indexcss)
- [`frontend/src/App.tsx`](#frontend-src-apptsx)

**App (on-device) · Components (locked §7.4 layout)**

- [`frontend/src/components/Disclaimer.tsx`](#frontend-src-components-disclaimertsx)
- [`frontend/src/components/ConfidenceIndicator.tsx`](#frontend-src-components-confidenceindicatortsx)
- [`frontend/src/components/IDLenses.tsx`](#frontend-src-components-idlensestsx)
- [`frontend/src/components/ContributionList.tsx`](#frontend-src-components-contributionlisttsx)
- [`frontend/src/components/SwarmInputBox.tsx`](#frontend-src-components-swarminputboxtsx)

**App (on-device) · Screens**

- [`frontend/src/screens/CasesScreen.tsx`](#frontend-src-screens-casesscreentsx)
- [`frontend/src/screens/NewCaseScreen.tsx`](#frontend-src-screens-newcasescreentsx)
- [`frontend/src/screens/CaseDetailScreen.tsx`](#frontend-src-screens-casedetailscreentsx)
- [`frontend/src/screens/ColleaguesScreen.tsx`](#frontend-src-screens-colleaguesscreentsx)
- [`frontend/src/screens/KnowledgeScreen.tsx`](#frontend-src-screens-knowledgescreentsx)
- [`frontend/src/screens/AboutScreen.tsx`](#frontend-src-screens-aboutscreentsx)

**Android project (authored/customized)**

- [`frontend/android/app/src/main/AndroidManifest.xml`](#frontend-android-app-src-main-androidmanifestxml)
- [`frontend/android/app/src/main/java/com/mindswarm/id/MainActivity.java`](#frontend-android-app-src-main-java-com-mindswarm-id-mainactivityjava)
- [`frontend/android/app/src/main/res/values/strings.xml`](#frontend-android-app-src-main-res-values-stringsxml)
- [`frontend/android/app/src/main/res/values/ic_launcher_background.xml`](#frontend-android-app-src-main-res-values-iclauncherbackgroundxml)
- [`frontend/android/app/src/main/res/drawable/ic_launcher_foreground.xml`](#frontend-android-app-src-main-res-drawable-iclauncherforegroundxml)
- [`frontend/android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml`](#frontend-android-app-src-main-res-mipmap-anydpi-v26-iclauncherxml)
- [`frontend/android/app/build.gradle`](#frontend-android-app-buildgradle)
- [`frontend/android/build.gradle`](#frontend-android-buildgradle)
- [`frontend/android/variables.gradle`](#frontend-android-variablesgradle)

**Build & CI**

- [`scripts/build-apk.sh`](#scripts-build-apksh)
- [`.github/workflows/mind-swarm-apk.yml`](#github-workflows-mind-swarm-apkyml)

---


## Project root

### `package.json`

_12 lines_

````json
{
    "name": "mind-swarm-id",
    "version": "0.1.0",
    "private": true,
    "description": "Mind Swarm — Infectious Diseases & Clinical Microbiology Edition (Build Spec v2.0). Closed, invitation-only clinical reasoning & knowledge-synthesis tool. No payments, no marketplace, no public access.",
    "workspaces": ["backend", "frontend"],
    "scripts": {
        "test": "npm test --workspace backend",
        "dev:backend": "npm run dev --workspace backend",
        "dev:frontend": "npm run dev --workspace frontend"
    }
}

````

### `.gitignore`

_9 lines_

````gitignore
node_modules/
dist/
build/
*.log
.env
.env.*
.DS_Store
.vite/
coverage/

````


## Backend · Domain model

### `backend/src/domain/types.ts`

_404 lines_

````typescript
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

````

### `backend/src/domain/stateMachine.ts`

_54 lines_

````typescript
// ─────────────────────────────────────────────────────────────────────────────
// Case Lifecycle State Machine (Build Spec v2.0 §5)
//
// Encodes the legal transitions and the four hard rules:
//  • `accepted` is acknowledgment for use only — not validation, not closure.
//  • A case archives into the KB only after `closed` AND owner consent AND no opt-out.
//  • Collection window configurable (urgent 4h / standard 72h default).
//  • Synthesis is impossible without ≥1 grounded source (enforced in SynthesisService).
// ─────────────────────────────────────────────────────────────────────────────

import type { CaseStatus } from './types.ts';

// Legal transitions per the §5 diagram. Each key lists the statuses reachable
// from it. Dispute paths (§9) allow delivered/validated → in_revision → delivered.
const TRANSITIONS: Record<CaseStatus, CaseStatus[]> = {
    draft: ['routing'],
    routing: ['collecting'],
    collecting: ['seed_synthesis', 'synthesizing'],
    seed_synthesis: ['delivered'],
    synthesizing: ['delivered'],
    delivered: ['in_revision', 'validated'],
    in_revision: ['seed_synthesis', 'synthesizing', 'delivered'],
    validated: ['accepted', 'in_revision'],
    accepted: ['awaiting_outcome'],
    awaiting_outcome: ['closed'],
    closed: ['corrected'],
    corrected: []
};

export function canTransition(from: CaseStatus, to: CaseStatus): boolean {
    return TRANSITIONS[from]?.includes(to) ?? false;
}

export class IllegalTransitionError extends Error {
    constructor(from: CaseStatus, to: CaseStatus) {
        super(`Illegal case transition: ${from} → ${to}`);
        this.name = 'IllegalTransitionError';
    }
}

export function assertTransition(from: CaseStatus, to: CaseStatus): void {
    if (!canTransition(from, to)) throw new IllegalTransitionError(from, to);
}

// Default collection windows (§5 hard rule). Configurable via env/config later.
export const COLLECTION_WINDOW_MS: Record<'standard' | 'urgent', number> = {
    urgent: 4 * 60 * 60 * 1000, // 4h
    standard: 72 * 60 * 60 * 1000 // 72h
};

// §7.1 activation: number of inputs decides seed vs swarm synthesis.
export function synthesisStateForInputCount(inputCount: number): Extract<CaseStatus, 'seed_synthesis' | 'synthesizing'> {
    return inputCount >= 2 ? 'synthesizing' : 'seed_synthesis';
}

````

### `backend/src/domain/util.ts`

_34 lines_

````typescript
// Small shared utilities. Kept dependency-free AND browser/WebView-safe so the
// exact same core runs server-side (Node) and on-device (Capacitor WebView).
// Web Crypto is global in Node ≥19 and available in any secure-context WebView
// (Capacitor serves from a localhost origin, which is a secure context).
function uuid(): string {
    const c = (globalThis as { crypto?: Crypto }).crypto;
    if (c && typeof c.randomUUID === 'function') return c.randomUUID();
    // Fallback (very old WebViews): RFC4122-ish from getRandomValues / Math.random.
    const buf = new Uint8Array(16);
    if (c && typeof c.getRandomValues === 'function') c.getRandomValues(buf);
    else for (let i = 0; i < 16; i++) buf[i] = Math.floor(Math.random() * 256);
    buf[6] = (buf[6] & 0x0f) | 0x40;
    buf[8] = (buf[8] & 0x3f) | 0x80;
    const h = [...buf].map((b) => b.toString(16).padStart(2, '0'));
    return `${h[0]}${h[1]}${h[2]}${h[3]}-${h[4]}${h[5]}-${h[6]}${h[7]}-${h[8]}${h[9]}-${h[10]}${h[11]}${h[12]}${h[13]}${h[14]}${h[15]}`;
}

export function newId(prefix: string): string {
    return `${prefix}_${uuid()}`;
}

export function nowIso(): string {
    return new Date().toISOString();
}

export function stamp<T extends { id: string; createdAt: string; updatedAt: string }>(prefix: string, partial: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): T {
    const ts = nowIso();
    return { ...(partial as object), id: newId(prefix), createdAt: ts, updatedAt: ts } as T;
}

export function touch<T extends { updatedAt: string }>(entity: T): T {
    entity.updatedAt = nowIso();
    return entity;
}

````


## Backend · Repositories (persistence seam)

### `backend/src/repositories/interfaces.ts`

_85 lines_

````typescript
// ─────────────────────────────────────────────────────────────────────────────
// Repository interfaces (persistence seam, §12).
//
// The in-memory implementation under ./memory satisfies these. A Postgres + RLS
// implementation (row-level security for role-aware visibility) drops in behind
// the same interfaces without touching services or the API layer.
// ─────────────────────────────────────────────────────────────────────────────

import type {
    AuditEvent,
    Case,
    Contribution,
    KBSource,
    LibraryEntry,
    MemberProfile,
    OutcomeNote,
    RedactedCase,
    Synthesis,
    User
} from '../domain/types.ts';

export interface CrudRepo<T extends { id: string }> {
    get(id: string): Promise<T | null>;
    list(): Promise<T[]>;
    create(entity: T): Promise<T>;
    update(entity: T): Promise<T>;
}

export interface UserRepo extends CrudRepo<User> {
    findByEmail(email: string): Promise<User | null>;
}

export interface MemberProfileRepo {
    get(userId: string): Promise<MemberProfile | null>;
    list(): Promise<MemberProfile[]>;
    upsert(profile: MemberProfile): Promise<MemberProfile>;
}

export interface CaseRepo extends CrudRepo<Case> {
    listByOwner(ownerId: string): Promise<Case[]>;
}

export interface RedactedCaseRepo extends CrudRepo<RedactedCase> {
    getByCaseId(caseId: string): Promise<RedactedCase | null>;
}

export interface ContributionRepo extends CrudRepo<Contribution> {
    listByCase(caseId: string): Promise<Contribution[]>;
}

export interface SynthesisRepo extends CrudRepo<Synthesis> {
    listByCase(caseId: string): Promise<Synthesis[]>;
    latestForCase(caseId: string): Promise<Synthesis | null>;
}

export interface KBSourceRepo extends CrudRepo<KBSource> {
    listCurated(): Promise<KBSource[]>;
}

export interface OutcomeNoteRepo extends CrudRepo<OutcomeNote> {
    getByCaseId(caseId: string): Promise<OutcomeNote | null>;
}

export interface LibraryEntryRepo extends CrudRepo<LibraryEntry> {
    getByCaseId(caseId: string): Promise<LibraryEntry | null>;
}

export interface AuditRepo {
    append(event: AuditEvent): Promise<AuditEvent>;
    list(): Promise<AuditEvent[]>;
    listByCase(caseId: string): Promise<AuditEvent[]>;
}

export interface Repositories {
    users: UserRepo;
    profiles: MemberProfileRepo;
    cases: CaseRepo;
    redactedCases: RedactedCaseRepo;
    contributions: ContributionRepo;
    syntheses: SynthesisRepo;
    kb: KBSourceRepo;
    outcomes: OutcomeNoteRepo;
    library: LibraryEntryRepo;
    audit: AuditRepo;
}

````

### `backend/src/repositories/memory/index.ts`

_200 lines_

````typescript
// ─────────────────────────────────────────────────────────────────────────────
// In-memory repository implementation.
//
// Zero external dependencies so the whole app runs and tests pass with no
// Postgres. Deep-clones on read/write to mimic a real store's isolation (no
// accidental shared-reference mutation) and to make the audit trail meaningful.
// Swap for a Postgres+RLS implementation behind ./interfaces.ts later.
// ─────────────────────────────────────────────────────────────────────────────

import type {
    AuditEvent,
    Case,
    Contribution,
    KBSource,
    LibraryEntry,
    MemberProfile,
    OutcomeNote,
    RedactedCase,
    Synthesis,
    User
} from '../../domain/types.ts';
import type {
    AuditRepo,
    CaseRepo,
    ContributionRepo,
    KBSourceRepo,
    LibraryEntryRepo,
    MemberProfileRepo,
    OutcomeNoteRepo,
    RedactedCaseRepo,
    Repositories,
    SynthesisRepo,
    UserRepo
} from '../interfaces.ts';

function clone<T>(v: T): T {
    return structuredClone(v);
}

class MemMap<T extends { id: string }> {
    protected store = new Map<string, T>();
    async get(id: string): Promise<T | null> {
        const v = this.store.get(id);
        return v ? clone(v) : null;
    }
    async list(): Promise<T[]> {
        return [...this.store.values()].map(clone);
    }
    async create(entity: T): Promise<T> {
        this.store.set(entity.id, clone(entity));
        return clone(entity);
    }
    async update(entity: T): Promise<T> {
        this.store.set(entity.id, clone(entity));
        return clone(entity);
    }
    // Persistence hooks (used by the on-device snapshot layer).
    __dump(): T[] {
        return [...this.store.values()].map(clone);
    }
    __load(items: T[]): void {
        this.store = new Map(items.map((i) => [i.id, clone(i)]));
    }
}

class MemUserRepo extends MemMap<User> implements UserRepo {
    async findByEmail(email: string): Promise<User | null> {
        const v = [...this.store.values()].find((u) => u.email.toLowerCase() === email.toLowerCase());
        return v ? clone(v) : null;
    }
}

class MemProfileRepo implements MemberProfileRepo {
    private store = new Map<string, MemberProfile>();
    async get(userId: string): Promise<MemberProfile | null> {
        const v = this.store.get(userId);
        return v ? clone(v) : null;
    }
    async list(): Promise<MemberProfile[]> {
        return [...this.store.values()].map(clone);
    }
    async upsert(profile: MemberProfile): Promise<MemberProfile> {
        this.store.set(profile.userId, clone(profile));
        return clone(profile);
    }
    __dump(): MemberProfile[] {
        return [...this.store.values()].map(clone);
    }
    __load(items: MemberProfile[]): void {
        this.store = new Map(items.map((i) => [i.userId, clone(i)]));
    }
}

class MemCaseRepo extends MemMap<Case> implements CaseRepo {
    async listByOwner(ownerId: string): Promise<Case[]> {
        return [...this.store.values()].filter((c) => c.ownerId === ownerId).map(clone);
    }
}

class MemRedactedCaseRepo extends MemMap<RedactedCase> implements RedactedCaseRepo {
    async getByCaseId(caseId: string): Promise<RedactedCase | null> {
        const v = [...this.store.values()].find((r) => r.caseId === caseId);
        return v ? clone(v) : null;
    }
}

class MemContributionRepo extends MemMap<Contribution> implements ContributionRepo {
    async listByCase(caseId: string): Promise<Contribution[]> {
        return [...this.store.values()]
            .filter((c) => c.caseId === caseId)
            .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
            .map(clone);
    }
}

class MemSynthesisRepo extends MemMap<Synthesis> implements SynthesisRepo {
    async listByCase(caseId: string): Promise<Synthesis[]> {
        return [...this.store.values()]
            .filter((s) => s.caseId === caseId)
            .sort((a, b) => a.version - b.version)
            .map(clone);
    }
    async latestForCase(caseId: string): Promise<Synthesis | null> {
        const all = await this.listByCase(caseId);
        return all.length ? all[all.length - 1] : null;
    }
}

class MemKBRepo extends MemMap<KBSource> implements KBSourceRepo {
    async listCurated(): Promise<KBSource[]> {
        return [...this.store.values()].filter((s) => s.reviewStatus === 'curated').map(clone);
    }
}

class MemOutcomeRepo extends MemMap<OutcomeNote> implements OutcomeNoteRepo {
    async getByCaseId(caseId: string): Promise<OutcomeNote | null> {
        const v = [...this.store.values()].find((o) => o.caseId === caseId);
        return v ? clone(v) : null;
    }
}

class MemLibraryRepo extends MemMap<LibraryEntry> implements LibraryEntryRepo {
    async getByCaseId(caseId: string): Promise<LibraryEntry | null> {
        const v = [...this.store.values()].find((l) => l.caseId === caseId);
        return v ? clone(v) : null;
    }
}

class MemAuditRepo implements AuditRepo {
    private events: AuditEvent[] = [];
    async append(event: AuditEvent): Promise<AuditEvent> {
        this.events.push(clone(event)); // append-only (§10.7)
        return clone(event);
    }
    async list(): Promise<AuditEvent[]> {
        return this.events.map(clone);
    }
    async listByCase(caseId: string): Promise<AuditEvent[]> {
        return this.events.filter((e) => e.caseId === caseId).map(clone);
    }
    __dump(): AuditEvent[] {
        return this.events.map(clone);
    }
    __load(items: AuditEvent[]): void {
        this.events = items.map(clone);
    }
}

export function createMemoryRepositories(): Repositories {
    return {
        users: new MemUserRepo(),
        profiles: new MemProfileRepo(),
        cases: new MemCaseRepo(),
        redactedCases: new MemRedactedCaseRepo(),
        contributions: new MemContributionRepo(),
        syntheses: new MemSynthesisRepo(),
        kb: new MemKBRepo(),
        outcomes: new MemOutcomeRepo(),
        library: new MemLibraryRepo(),
        audit: new MemAuditRepo()
    };
}

// ── Snapshot / hydrate for on-device persistence ─────────────────────────────
// The whole dataset (single-clinician, on-device) serializes to a JSON snapshot
// the app writes to device storage after each mutation, and restores on launch.
const REPO_KEYS = ['users', 'profiles', 'cases', 'redactedCases', 'contributions', 'syntheses', 'kb', 'outcomes', 'library', 'audit'] as const;

export function snapshotRepositories(repos: Repositories): Record<string, unknown[]> {
    const out: Record<string, unknown[]> = {};
    for (const key of REPO_KEYS) out[key] = (repos[key] as unknown as { __dump(): unknown[] }).__dump();
    return out;
}

export function hydrateRepositories(repos: Repositories, data: Record<string, unknown[]>): void {
    for (const key of REPO_KEYS) {
        const items = data[key];
        if (Array.isArray(items)) (repos[key] as unknown as { __load(items: unknown[]): void }).__load(items);
    }
}

````


## Backend · AI services (§12 seam)

### `backend/src/services/interfaces.ts`

_113 lines_

````typescript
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

````

### `backend/src/services/deidentification.ts`

_163 lines_

````typescript
// ─────────────────────────────────────────────────────────────────────────────
// DeidentificationService — deterministic stub (§6 step 2, §10.1).
//
// Strips names, MRNs, dates, locations, phones, emails, and other free-text
// identifiers BEFORE any colleague or model sees the case. This is the single
// most patient-safety-critical step. The real implementation will pair a
// clinical NER de-id model with this rule layer and a human review queue
// (// VALIDATE). The deterministic patterns here are intentionally aggressive:
// false positives (over-redaction) are safe; false negatives are not.
// ─────────────────────────────────────────────────────────────────────────────

import type { Case, HostContext, MicrobiologyResult, RedactedCase, RedactionReport } from '../domain/types.ts';
import type { DeidentificationService } from './interfaces.ts';
import { newId, nowIso } from '../domain/util.ts';

interface Rule {
    category: string;
    re: RegExp;
    replacement: string;
}

// Order matters — more specific patterns first.
const RULES: Rule[] = [
    { category: 'mrn', re: /\b(?:MRN|mrn|medical record(?: number)?)\s*[:#]?\s*[A-Za-z0-9-]+/g, replacement: '[MRN]' },
    { category: 'email', re: /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/g, replacement: '[EMAIL]' },
    { category: 'phone', re: /\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g, replacement: '[PHONE]' },
    { category: 'ssn', re: /\b\d{3}-\d{2}-\d{4}\b/g, replacement: '[ID]' },
    // Dates: ISO, slashed, and "Month DD, YYYY"
    { category: 'date', re: /\b\d{4}-\d{2}-\d{2}\b/g, replacement: '[DATE]' },
    { category: 'date', re: /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g, replacement: '[DATE]' },
    {
        category: 'date',
        re: /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}(?:st|nd|rd|th)?,?\s*\d{0,4}\b/gi,
        replacement: '[DATE]'
    },
    // Explicit name lead-ins: "Mr./Mrs./Ms./Dr. Smith", "patient John Doe"
    { category: 'name', re: /\b(?:Mr|Mrs|Ms|Dr|Prof)\.?\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?/g, replacement: '[NAME]' },
    {
        category: 'name',
        re: /\b(?:patient|pt\.?|name(?:d)?)\s+(?:is\s+)?[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+/g,
        replacement: 'patient [NAME]'
    },
    // General personal-name run: two+ capitalized words, optional middle initial
    // ("John Q. Patient"). Deliberately aggressive — over-redaction is safe. The
    // allowlist below spares clinical multi-word terms; organism binomials are
    // safe automatically (lowercase species won't match this pattern).
    { category: 'name', re: /\b[A-Z][a-z]+(?:\s+[A-Z]\.?)?(?:\s+[A-Z][a-z]+)+\b/g, replacement: '[NAME]' },
    // Locations: "in Springfield", "at Mercy Hospital", room numbers
    { category: 'location', re: /\broom\s*[:#]?\s*[A-Za-z0-9-]+/gi, replacement: 'room [LOC]' },
    { category: 'location', re: /\b(?:at|from|in)\s+[A-Z][a-z]+\s+(?:Hospital|Clinic|Medical Center|Memorial)\b/g, replacement: 'at [FACILITY]' }
];

// Free-text fields that pass through the rule layer.
function scrub(text: string | null, report: RedactionReport, field: string): string | null {
    if (text == null) return text;
    let out = text;
    for (const rule of RULES) {
        out = out.replace(rule.re, (m) => {
            // Spare allowlisted clinical multi-word terms from name redaction.
            if (rule.category === 'name' && isLikelyClinicalTerm(m.trim())) return m;
            report.redactedSpans.push({ field, category: rule.category, replacement: rule.replacement });
            return rule.replacement;
        });
    }
    return out;
}

function scrubArray(arr: string[], report: RedactionReport, field: string): string[] {
    return arr.map((s, i) => scrub(s, report, `${field}[${i}]`) ?? '');
}

function scrubHost(h: HostContext, report: RedactionReport): HostContext {
    return {
        ...h,
        relevantComorbidities: scrubArray(h.relevantComorbidities, report, 'hostContext.relevantComorbidities'),
        renalFunction: scrub(h.renalFunction, report, 'hostContext.renalFunction'),
        hepaticFunction: scrub(h.hepaticFunction, report, 'hostContext.hepaticFunction'),
        allergies: scrubArray(h.allergies, report, 'hostContext.allergies'),
        devicesHardware: scrubArray(h.devicesHardware, report, 'hostContext.devicesHardware'),
        transplant: h.transplant
            ? {
                  ...h.transplant,
                  netImmunosuppression: scrub(h.transplant.netImmunosuppression, report, 'hostContext.transplant.netImmunosuppression'),
                  prophylaxis: scrubArray(h.transplant.prophylaxis, report, 'hostContext.transplant.prophylaxis')
              }
            : h.transplant
    };
}

function scrubMicro(m: MicrobiologyResult[], report: RedactionReport): MicrobiologyResult[] {
    return m.map((r, i) => ({
        ...r,
        specimenType: scrub(r.specimenType, report, `microbiology[${i}].specimenType`) ?? '',
        organism: scrub(r.organism, report, `microbiology[${i}].organism`),
        gramStain: scrub(r.gramStain, report, `microbiology[${i}].gramStain`),
        resistanceMechanism: scrub(r.resistanceMechanism, report, `microbiology[${i}].resistanceMechanism`)
    }));
}

export class StubDeidentificationService implements DeidentificationService {
    redact(c: Case): Promise<RedactedCase> {
        const report: RedactionReport = { redactedSpans: [], audited: false, residualRiskFlags: [] };
        const ts = nowIso();

        const redacted: RedactedCase = {
            id: newId('redacted'),
            createdAt: ts,
            updatedAt: ts,
            caseId: c.id,
            caseType: c.caseType,
            title: scrub(c.title, report, 'title') ?? '',
            clinicalQuestion: scrubArray(c.clinicalQuestion, report, 'clinicalQuestion'),
            hostContext: scrubHost(c.hostContext, report),
            syndrome: scrub(c.syndrome, report, 'syndrome'),
            suspectedSource: scrub(c.suspectedSource, report, 'suspectedSource'),
            microbiology: scrubMicro(c.microbiology, report),
            priorAntimicrobials: scrubArray(c.priorAntimicrobials, report, 'priorAntimicrobials'),
            imagingLabsSummary: scrub(c.imagingLabsSummary, report, 'imagingLabsSummary'),
            urgency: c.urgency,
            redactionReport: report
        };

        // Residual-risk heuristic: any surviving Capitalized multi-word token that
        // is not a known clinical term is flagged for human review (// VALIDATE).
        const survivor = JSON.stringify({ ...redacted, redactionReport: undefined });
        const capRuns = survivor.match(/\b[A-Z][a-z]+\s+[A-Z][a-z]+\b/g) ?? [];
        for (const run of capRuns) {
            if (!isLikelyClinicalTerm(run)) report.residualRiskFlags.push(`Possible residual identifier: "${run}"`);
        }
        report.audited = report.residualRiskFlags.length === 0;

        return Promise.resolve(redacted);
    }

    auditNoIdentifiers(payload: unknown, knownIdentifiers: string[]): { clean: boolean; leaks: string[] } {
        const hay = JSON.stringify(payload).toLowerCase();
        const leaks = knownIdentifiers
            .filter((id) => id.trim().length >= 3)
            .filter((id) => hay.includes(id.toLowerCase()));
        return { clean: leaks.length === 0, leaks };
    }
}

const CLINICAL_ALLOWLIST = [
    'Staphylococcus aureus',
    'Escherichia coli',
    'Klebsiella pneumoniae',
    'Pseudomonas aeruginosa',
    'Candida albicans',
    'Aspergillus fumigatus',
    'Enterococcus faecium',
    'Clostridioides difficile',
    'Mycobacterium tuberculosis',
    'Gram Positive',
    'Gram Negative',
    'Blood Culture',
    'Solid Organ',
    'Bone Marrow'
];

function isLikelyClinicalTerm(run: string): boolean {
    return CLINICAL_ALLOWLIST.some((t) => t.toLowerCase() === run.toLowerCase());
}

````

### `backend/src/services/routing.ts`

_82 lines_

````typescript
// ─────────────────────────────────────────────────────────────────────────────
// RoutingService — deterministic stub (§6).
//
// Maps a redacted case to target sub-specialties, then orders verified, gated
// colleagues. Gates (NDA + conflict disclosure, verification) exclude; disclosed
// conflicts do NOT auto-exclude (§6 step 6). Urgent cases prefer online
// colleagues (§6 step 5) — ordering only, never a paid premium (no payments).
// ─────────────────────────────────────────────────────────────────────────────

import type { CaseType, IDSubspecialty, RedactedCase } from '../domain/types.ts';
import type { RoutingCandidate, RoutingDecision, RoutingService } from './interfaces.ts';

// CaseType → the sub-specialties that should see it (§6 step 3 examples).
const CASE_ROUTING: Record<CaseType, IDSubspecialty[]> = {
    diagnostic_dilemma: ['general_id', 'clinical_microbiology'],
    antimicrobial_selection: ['general_id', 'antimicrobial_stewardship'],
    stewardship_deescalation: ['antimicrobial_stewardship', 'clinical_microbiology'],
    micro_result_interpretation: ['clinical_microbiology', 'antimicrobial_stewardship'],
    transplant_id_consult: ['transplant_id', 'immunocompromised_host'],
    opat_planning: ['opat', 'antimicrobial_stewardship'],
    duration_of_therapy: ['general_id', 'antimicrobial_stewardship'],
    source_control_question: ['general_id', 'bone_joint'],
    infection_prevention_query: ['infection_prevention', 'clinical_microbiology'],
    outbreak_cluster: ['infection_prevention', 'clinical_microbiology']
};

// Syndrome keyword → additional sub-specialty, so routing reflects case content
// and not just the coarse case type.
const SYNDROME_HINTS: { re: RegExp; sub: IDSubspecialty }[] = [
    { re: /endocarditis|cied|valve|pacemaker|icd/i, sub: 'endocarditis_cied' },
    { re: /meningitis|encephalitis|cns|brain abscess/i, sub: 'cns_infection' },
    { re: /osteo|prosthetic joint|septic arthritis|discitis|hardware/i, sub: 'bone_joint' },
    { re: /tubercul|\btb\b|ntm|mycobacter/i, sub: 'mycobacteria_tb' },
    { re: /aspergill|candid|mucor|cryptococ|histoplasm|fungal|mold/i, sub: 'mycology' },
    { re: /hiv|aids|art\b/i, sub: 'hiv' },
    { re: /cmv|ebv|bk virus|respiratory virus|influenza|covid/i, sub: 'virology' },
    { re: /travel|malaria|dengue|tropical|returning traveler/i, sub: 'tropical_travel' }
];

export class StubRoutingService implements RoutingService {
    selectColleagues(c: RedactedCase, candidates: RoutingCandidate[]): RoutingDecision {
        const targets = new Set<IDSubspecialty>(CASE_ROUTING[c.caseType] ?? ['general_id']);

        const haystack = [c.title, c.syndrome ?? '', c.suspectedSource ?? '', ...c.clinicalQuestion].join(' ');
        for (const hint of SYNDROME_HINTS) if (hint.re.test(haystack)) targets.add(hint.sub);

        // Immunocompromised host always pulls in that lens.
        if (c.hostContext.immuneStatus === 'immunocompromised') targets.add('immunocompromised_host');
        if (c.hostContext.transplant) targets.add('transplant_id');

        const targetSubspecialties = [...targets];
        const excluded: RoutingDecision['excluded'] = [];
        const eligible: { id: string; online: boolean; match: number }[] = [];

        for (const cand of candidates) {
            if (!cand.verified) {
                excluded.push({ userId: cand.userId, reason: 'not verified' });
                continue;
            }
            if (!cand.ndaAccepted) {
                excluded.push({ userId: cand.userId, reason: 'confidentiality agreement not accepted' });
                continue;
            }
            if (!cand.conflictDisclosed) {
                excluded.push({ userId: cand.userId, reason: 'conflict-of-interest disclosure outstanding' });
                continue;
            }
            const match = cand.subspecialties.filter((s) => targets.has(s)).length;
            if (match === 0) continue; // simply not a routing target; not an exclusion
            eligible.push({ id: cand.userId, online: cand.isOnline, match });
        }

        // Order: better sub-specialty match first; for urgent cases, online first.
        eligible.sort((a, b) => {
            if (c.urgency === 'urgent' && a.online !== b.online) return a.online ? -1 : 1;
            if (b.match !== a.match) return b.match - a.match;
            return a.id.localeCompare(b.id);
        });

        return { targetSubspecialties, orderedColleagueIds: eligible.map((e) => e.id), excluded };
    }
}

````

### `backend/src/services/retrieval.ts`

_57 lines_

````typescript
// ─────────────────────────────────────────────────────────────────────────────
// RetrievalService — deterministic stub (§8.2 RAG seam).
//
// Real implementation: pgvector cosine similarity over embedded, versioned
// sources. This stub scores by keyword/term overlap so the pipeline is fully
// exercised and testable offline. CRITICAL INVARIANT (Acceptance #7): only
// `curated` sources are ever considered — the caller passes `listCurated()`,
// and this layer additionally asserts it, so retired / pending sources can
// never influence synthesis.
// ─────────────────────────────────────────────────────────────────────────────

import type { KBSource } from '../domain/types.ts';
import type { RetrievalQuery, RetrievalService, RetrievedSource } from './interfaces.ts';

function tokenize(s: string): string[] {
    return s
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length > 2);
}

export class StubRetrievalService implements RetrievalService {
    retrieve(query: RetrievalQuery, curatedSources: KBSource[]): RetrievedSource[] {
        const r = query.redacted;
        const queryText = [
            r.title,
            r.syndrome ?? '',
            r.suspectedSource ?? '',
            r.caseType.replace(/_/g, ' '),
            ...r.clinicalQuestion,
            ...r.priorAntimicrobials,
            ...r.microbiology.map((m) => `${m.organism ?? ''} ${m.resistanceMechanism ?? ''}`),
            ...query.contributionTexts
        ].join(' ');
        const qTokens = new Set(tokenize(queryText));

        const scored = curatedSources
            // Belt-and-suspenders: never let a non-curated source slip through.
            .filter((s) => s.reviewStatus === 'curated')
            .map((s) => {
                const kwHits = s.keywords.filter((k) => qTokens.has(k.toLowerCase())).length;
                const contentTokens = tokenize(`${s.title} ${s.content} ${s.keywords.join(' ')}`);
                const overlap = contentTokens.filter((t) => qTokens.has(t)).length;
                // Sub-specialty alignment bonus.
                const subBonus = s.subspecialties.some((sub) => qTokens.has(sub.replace(/_/g, ' '))) ? 2 : 0;
                const raw = kwHits * 3 + overlap + subBonus;
                const relevance = raw === 0 ? 0 : Math.min(1, raw / 12);
                return { source: s, locator: null as string | null, relevance, raw };
            })
            .filter((x) => x.raw > 0)
            .sort((a, b) => b.relevance - a.relevance)
            .slice(0, 6);

        return scored.map(({ source, locator, relevance }) => ({ source, locator, relevance }));
    }
}

````

### `backend/src/services/idLenses.ts`

_126 lines_

````typescript
// ─────────────────────────────────────────────────────────────────────────────
// IDLensService — deterministic stub (§11).
//
// Structured reasoning aids the synthesis MUST consider and surface. These are
// derived from the redacted case + colleague inputs (never invented medical
// claims): they flag *considerations* ("confirm source control", "azole↔CNI
// interaction") grounded in the structured data the clinicians supplied. High
// -stakes drug-interaction findings are what the dissent flag routing keys on.
// ─────────────────────────────────────────────────────────────────────────────

import type { Contribution, IDLensFindings, MicrobiologyResult, RedactedCase } from '../domain/types.ts';
import type { IDLensService } from './interfaces.ts';

// Agents that classically interact with calcineurin / mTOR inhibitors (transplant).
const AZOLES = /\b(voriconazole|posaconazole|isavuconazole|itraconazole|fluconazole|ketoconazole)\b/i;
const RIFAMYCINS = /\b(rifampin|rifampicin|rifabutin|rifapentine)\b/i;
const QT_PROLONGERS = /\b(fluoroquinolone|levofloxacin|moxifloxacin|azithromycin|clarithromycin)\b/i;
const CNI = /\b(tacrolimus|cyclosporin[e]?|sirolimus|everolimus|calcineurin|mtor)\b/i;

export class StubIDLensService implements IDLensService {
    analyze(args: { redacted: RedactedCase; contributions: Contribution[] }): IDLensFindings {
        const { redacted, contributions } = args;
        const host = redacted.hostContext;
        const corpus = [
            redacted.title,
            redacted.syndrome ?? '',
            redacted.suspectedSource ?? '',
            ...redacted.clinicalQuestion,
            ...redacted.priorAntimicrobials,
            host.transplant?.netImmunosuppression ?? '',
            host.transplant?.prophylaxis.join(' ') ?? '',
            ...contributions.map((c) => c.body)
        ].join(' ');

        const findings: IDLensFindings = {
            stewardship: [],
            resistanceAware: [],
            sourceControl: [],
            drugInteractions: [],
            doseAdjustment: [],
            transplantTimeline: [],
            microInterpretation: []
        };

        // ── Stewardship ──
        if (redacted.priorAntimicrobials.length > 0) {
            findings.stewardship.push(
                `Reassess spectrum: prior/active agents (${redacted.priorAntimicrobials.join(', ')}) — consider de-escalation and shortest effective duration once organism/susceptibilities allow.`
            );
        }
        findings.stewardship.push('Consider IV→PO switch criteria and AWaRe classification of the chosen agent.');
        if (host.allergies.some((a) => /penicillin|beta-?lactam/i.test(a))) {
            findings.stewardship.push('Penicillin/beta-lactam allergy recorded — consider allergy de-labeling assessment to widen safe options.');
        }

        // ── Resistance-aware ──
        for (const m of redacted.microbiology) {
            findings.resistanceAware.push(resistanceLine(m));
        }
        if (redacted.microbiology.length === 0) {
            findings.resistanceAware.push('No organism yet — keep empiric choice resistance-aware against local antibiogram pending cultures.');
        }

        // ── Source control ──
        if (host.devicesHardware.length > 0) {
            findings.sourceControl.push(
                `Devices/hardware present (${host.devicesHardware.join(', ')}) — explicitly evaluate need for removal/exchange; retained hardware is a classic missed source.`
            );
        }
        if (/abscess|collection|empyema|effusion|drainage|undrained/i.test(corpus)) {
            findings.sourceControl.push('Imaging/clinical signals of a drainable focus — confirm source control (drainage/debridement) is addressed.');
        }
        if (findings.sourceControl.length === 0) {
            findings.sourceControl.push('Confirm whether any drainable focus or removable device requires source control before relying on antimicrobials alone.');
        }

        // ── Drug interactions (transplant emphasis) ──
        const onCNI = CNI.test(corpus) || !!host.transplant;
        if (AZOLES.test(corpus) && onCNI) {
            findings.drugInteractions.push(
                'HIGH-STAKES: azole antifungal ↔ calcineurin/mTOR inhibitor — expect marked level elevation; pre-emptive dose reduction and level monitoring required.'
            );
        }
        if (RIFAMYCINS.test(corpus) && onCNI) {
            findings.drugInteractions.push('HIGH-STAKES: rifamycin ↔ calcineurin/mTOR inhibitor — strong induction risks sub-therapeutic immunosuppression and graft rejection.');
        }
        if (QT_PROLONGERS.test(corpus)) {
            findings.drugInteractions.push('Review additive QT-prolongation risk with the proposed agent; check baseline QTc and concomitant QT-prolongers.');
        }

        // ── Dose adjustment ──
        if (host.renalFunction) findings.doseAdjustment.push(`Renal function noted (${host.renalFunction}) — verify renal dose adjustment / avoid nephrotoxic combinations.`);
        if (host.hepaticFunction) findings.doseAdjustment.push(`Hepatic function noted (${host.hepaticFunction}) — verify hepatic dosing where relevant.`);

        // ── Transplant timeline ──
        if (host.transplant) {
            const t = host.transplant;
            findings.transplantTimeline.push(
                `${t.organType}, ${t.timeSinceTransplant} post-transplant — reason about net state of immunosuppression and timeline-typical opportunistic infections.`
            );
            findings.transplantTimeline.push(
                `Prophylaxis on board: ${t.prophylaxis.length ? t.prophylaxis.join(', ') : 'none recorded'} — reconcile against CMV/PJP/antifungal coverage and consider donor-derived infection.`
            );
            if (t.rejectionTreatmentRecent) findings.transplantTimeline.push('Recent rejection treatment intensifies immunosuppression — broaden opportunistic differential.');
        }

        // ── Micro interpretation ──
        for (const m of redacted.microbiology) {
            if (m.isLikelyContaminant === true) findings.microInterpretation.push(`${m.organism ?? 'Isolate'} from ${m.specimenType}: flagged as likely contaminant — weigh pretest probability before treating.`);
            else if (m.isLikelyContaminant === false) findings.microInterpretation.push(`${m.organism ?? 'Isolate'} from ${m.specimenType}: judged a true pathogen — treat as significant.`);
        }

        return findings;
    }
}

function resistanceLine(m: MicrobiologyResult): string {
    const parts: string[] = [];
    if (m.organism) parts.push(m.organism);
    if (m.resistanceMechanism) parts.push(`mechanism: ${m.resistanceMechanism}`);
    const resistant = m.susceptibilities.filter((s) => s.interpretation === 'R').map((s) => s.agent);
    const susceptible = m.susceptibilities.filter((s) => s.interpretation === 'S').map((s) => s.agent);
    if (resistant.length) parts.push(`resistant to ${resistant.join(', ')} (avoid these)`);
    if (susceptible.length) parts.push(`susceptible to ${susceptible.join(', ')}`);
    return parts.length ? parts.join(' — ') : `${m.specimenType}: susceptibilities pending`;
}

````

### `backend/src/services/confidence.ts`

_81 lines_

````typescript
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

````

### `backend/src/services/synthesis.ts`

_207 lines_

````typescript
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

````

### `backend/src/services/outcome.ts`

_46 lines_

````typescript
// ─────────────────────────────────────────────────────────────────────────────
// StandardizedOutcomeService — deterministic stub (§9.1).
//
// 3–5 context-aware standardized statements per outcome class, for clean,
// comparable KB data. Real impl: a Claude call seeded with the case context;
// here we template from caseType + syndrome so the options read sensibly.
// ─────────────────────────────────────────────────────────────────────────────

import type { Case, Outcome } from '../domain/types.ts';
import type { StandardizedOutcomeService } from './interfaces.ts';
import { newId } from '../domain/util.ts';

const TEMPLATES: Record<Outcome, string[]> = {
    resolved: [
        'Infection clinically and microbiologically resolved on the chosen regimen; therapy completed as planned.',
        'Source controlled and antimicrobials completed; no recurrence at follow-up.',
        'Clinical cure achieved; de-escalation/IV→PO switch tolerated through completion.'
    ],
    improved: [
        'Substantial clinical improvement on the regimen; therapy ongoing per plan.',
        'Improving trajectory (fever/inflammatory markers down); continuing current course.',
        'Partial response; regimen retained with planned reassessment.'
    ],
    unchanged: [
        'No meaningful change despite the regimen; reassessment of source/diagnosis underway.',
        'Stable but not improving; broadening differential and reviewing source control.',
        'Plateau on therapy; repeat work-up initiated.'
    ],
    worsened: [
        'Clinical deterioration on the regimen; therapy escalated/changed.',
        'Progression prompting re-imaging and source-control intervention.',
        'Worsened course; alternative diagnosis or resistance being investigated.'
    ],
    unknown: [
        'Outcome not yet determinable; awaiting follow-up data.',
        'Patient transferred/lost to follow-up; outcome unverified.',
        'Insufficient follow-up to characterize outcome at this time.'
    ]
};

export class StubStandardizedOutcomeService implements StandardizedOutcomeService {
    options(c: Case, outcome: Outcome): { id: string; text: string }[] {
        const ctx = c.syndrome ? ` (${c.syndrome})` : '';
        return TEMPLATES[outcome].map((t) => ({ id: newId('stdout'), text: t.replace(/\.$/, '') + ctx + '.' }));
    }
}

````

### `backend/src/services/index.ts`

_25 lines_

````typescript
// AI-services factory. Selecting real implementations (Claude + pgvector) later
// is a one-line change here, gated by config — nothing above this seam changes.

import type { AIServices } from './interfaces.ts';
import { StubConfidenceService } from './confidence.ts';
import { StubDeidentificationService } from './deidentification.ts';
import { StubIDLensService } from './idLenses.ts';
import { StubRetrievalService } from './retrieval.ts';
import { StubRoutingService } from './routing.ts';
import { StubStandardizedOutcomeService } from './outcome.ts';
import { StubSynthesisService } from './synthesis.ts';

export function createStubAIServices(): AIServices {
    const confidence = new StubConfidenceService();
    const lenses = new StubIDLensService();
    return {
        deid: new StubDeidentificationService(),
        routing: new StubRoutingService(),
        retrieval: new StubRetrievalService(),
        synthesis: new StubSynthesisService(confidence, lenses),
        confidence,
        outcome: new StubStandardizedOutcomeService(),
        lenses
    };
}

````


## Backend · Orchestration & audit

### `backend/src/app/errors.ts`

_14 lines_

````typescript
// Typed application errors carrying an HTTP status for the API layer.
export class AppError extends Error {
    status: number;
    constructor(status: number, message: string) {
        super(message);
        this.status = status;
        this.name = 'AppError';
    }
}

export const notFound = (what: string): AppError => new AppError(404, `${what} not found`);
export const badRequest = (msg: string): AppError => new AppError(400, msg);
export const forbidden = (msg: string): AppError => new AppError(403, msg);
export const conflict = (msg: string): AppError => new AppError(409, msg);

````

### `backend/src/audit/audit.ts`

_27 lines_

````typescript
// Append-only audit log helper (§10.7). Records de-identification, every state
// transition, synthesis version, source citation, validation sign-off, archive,
// and corrections.
import type { AuditEvent, AuditEventType } from '../domain/types.ts';
import type { AuditRepo } from '../repositories/interfaces.ts';
import { newId, nowIso } from '../domain/util.ts';

export class AuditService {
    private repo: AuditRepo;
    constructor(repo: AuditRepo) {
        this.repo = repo;
    }

    async record(type: AuditEventType, caseId: string | null, actorId: string | null, detail: Record<string, unknown>): Promise<AuditEvent> {
        const at = nowIso();
        const event: AuditEvent = { id: newId('audit'), createdAt: at, updatedAt: at, type, caseId, actorId, detail, at };
        return this.repo.append(event);
    }

    list(): Promise<AuditEvent[]> {
        return this.repo.list();
    }

    listByCase(caseId: string): Promise<AuditEvent[]> {
        return this.repo.listByCase(caseId);
    }
}

````

### `backend/src/app/MindSwarmService.ts`

_699 lines_

````typescript
// ─────────────────────────────────────────────────────────────────────────────
// MindSwarmService — application orchestration.
//
// The single place where repositories + AI services + the state machine + the
// audit log meet. Every lifecycle hard rule (§5) and privacy gate (§6/§10) is
// enforced here, above the API, so the rules hold regardless of transport.
// ─────────────────────────────────────────────────────────────────────────────

import type {
    Case,
    Contribution,
    CorrectionNote,
    Credential,
    IDSubspecialty,
    KBSource,
    LibraryEntry,
    MemberProfile,
    Outcome,
    OutcomeNote,
    RedactedCase,
    Synthesis,
    SynthesisTrigger,
    User,
    UserRole
} from '../domain/types.ts';
import type { Repositories } from '../repositories/interfaces.ts';
import type { AIServices, RoutingCandidate } from '../services/interfaces.ts';
import { AuditService } from '../audit/audit.ts';
import { COLLECTION_WINDOW_MS, assertTransition, synthesisStateForInputCount } from '../domain/stateMachine.ts';
import { newId, nowIso, stamp } from '../domain/util.ts';
import { AppError, badRequest, conflict, forbidden, notFound } from './errors.ts';

export interface Notification {
    id: string;
    userId: string;
    kind: 'correction' | 'routed' | 'info';
    caseId: string | null;
    text: string;
    createdAt: string;
    read: boolean;
}

export interface CreateCaseInput {
    ownerId: string;
    caseType: Case['caseType'];
    title: string;
    clinicalQuestion: string[];
    hostContext: Case['hostContext'];
    syndrome?: string | null;
    suspectedSource?: string | null;
    microbiology?: Case['microbiology'];
    priorAntimicrobials?: string[];
    imagingLabsSummary?: string | null;
    urgency?: Case['urgency'];
    kbConsent?: boolean;
    kbOptOut?: boolean;
}

export interface ContributionInput {
    body: string;
    evidence?: Contribution['evidence'];
    isStrongDissent?: boolean;
    dissentStakes?: Contribution['dissentStakes'];
    conflictDisclosed?: boolean;
    conflictNote?: string | null;
    needsAnotherSubspecialty?: IDSubspecialty | null;
}

export class MindSwarmService {
    private repos: Repositories;
    private ai: AIServices;
    private audit: AuditService;
    private notifications: Notification[] = [];

    constructor(repos: Repositories, ai: AIServices) {
        this.repos = repos;
        this.ai = ai;
        this.audit = new AuditService(repos.audit);
    }

    // ── Identity / membership ───────────────────────────────────────────────

    async createUser(input: { role: UserRole; email: string; displayName: string }): Promise<User> {
        const existing = await this.repos.users.findByEmail(input.email);
        if (existing) throw conflict('A user with that email already exists');
        const user = stamp<User>('user', input);
        return this.repos.users.create(user);
    }

    async upsertProfile(profile: Partial<MemberProfile> & { userId: string }): Promise<MemberProfile> {
        const user = await this.repos.users.get(profile.userId);
        if (!user) throw notFound('User');
        const existing = await this.repos.profiles.get(profile.userId);
        const merged: MemberProfile = {
            userId: profile.userId,
            credentials: profile.credentials ?? existing?.credentials ?? [],
            idSubspecialties: profile.idSubspecialties ?? existing?.idSubspecialties ?? [],
            institution: profile.institution ?? existing?.institution ?? null,
            seniorityYears: profile.seniorityYears ?? existing?.seniorityYears ?? 0,
            verificationStatus: profile.verificationStatus ?? existing?.verificationStatus ?? 'pending',
            isOnline: profile.isOnline ?? existing?.isOnline ?? false,
            ndaAcceptedAt: profile.ndaAcceptedAt ?? existing?.ndaAcceptedAt ?? null,
            conflictDisclosures: profile.conflictDisclosures ?? existing?.conflictDisclosures ?? [],
            contributionRecord: existing?.contributionRecord ?? { caseCount: 0, endorsementsReceived: 0, correctionsAppended: 0, errorDownweights: 0 }
        };
        return this.repos.profiles.upsert(merged);
    }

    // Manual, invitation-based credential verification (§3, §6).
    async verifyMember(userId: string, verifierId: string, credential: Credential): Promise<MemberProfile> {
        const profile = await this.requireProfile(userId);
        profile.credentials.push({ ...credential, verifiedBy: verifierId, verifiedAt: nowIso() });
        profile.verificationStatus = 'verified';
        await this.audit.record('access', null, verifierId, { action: 'verify_member', userId });
        return this.repos.profiles.upsert(profile);
    }

    async acceptNda(userId: string): Promise<MemberProfile> {
        const profile = await this.requireProfile(userId);
        profile.ndaAcceptedAt = nowIso();
        return this.repos.profiles.upsert(profile);
    }

    async discloseConflict(userId: string, note: string): Promise<MemberProfile> {
        const profile = await this.requireProfile(userId);
        profile.conflictDisclosures.push({ note, disclosedAt: nowIso() });
        return this.repos.profiles.upsert(profile);
    }

    async setOnline(userId: string, online: boolean): Promise<MemberProfile> {
        const profile = await this.requireProfile(userId);
        profile.isOnline = online;
        return this.repos.profiles.upsert(profile);
    }

    // ── Case intake & routing (§5, §6) ──────────────────────────────────────

    async createCase(input: CreateCaseInput): Promise<Case> {
        const owner = await this.repos.users.get(input.ownerId);
        if (!owner) throw notFound('Owner');
        const c = stamp<Case>('case', {
            ownerId: input.ownerId,
            caseType: input.caseType,
            title: input.title,
            clinicalQuestion: input.clinicalQuestion,
            hostContext: input.hostContext,
            syndrome: input.syndrome ?? null,
            suspectedSource: input.suspectedSource ?? null,
            microbiology: input.microbiology ?? [],
            priorAntimicrobials: input.priorAntimicrobials ?? [],
            imagingLabsSummary: input.imagingLabsSummary ?? null,
            attachments: [],
            urgency: input.urgency ?? 'standard',
            redactedVersionId: '',
            kbConsent: input.kbConsent ?? false,
            kbOptOut: input.kbOptOut ?? false,
            status: 'draft',
            routedTo: [],
            collectionWindowClosesAt: null
        });
        return this.repos.cases.create(c);
    }

    // draft → routing (de-identify) → collecting (dispatch).
    async submitCase(caseId: string): Promise<{ case: Case; redacted: RedactedCase; routedTo: string[] }> {
        const c = await this.requireCase(caseId);
        if (c.status !== 'draft') throw badRequest(`Case must be in draft to submit (is ${c.status})`);

        // draft → routing
        assertTransition(c.status, 'routing');
        c.status = 'routing';
        await this.transition(c, 'routing', null);

        // De-identify BEFORE any colleague/model access (§6 step 2). Patient-safety critical.
        const redacted = await this.ai.deid.redact(c);
        await this.repos.redactedCases.create(redacted);
        c.redactedVersionId = redacted.id;
        await this.audit.record('deidentification', c.id, null, {
            redactedVersionId: redacted.id,
            spans: redacted.redactionReport.redactedSpans.length,
            residualRiskFlags: redacted.redactionReport.residualRiskFlags,
            audited: redacted.redactionReport.audited
        });

        // Sub-specialty routing over verified, gated colleagues (§6 steps 3–6).
        const candidates = await this.routingCandidates(c.ownerId);
        const decision = this.ai.routing.selectColleagues(redacted, candidates);
        c.routedTo = decision.orderedColleagueIds;
        c.collectionWindowClosesAt = new Date(Date.now() + COLLECTION_WINDOW_MS[c.urgency]).toISOString();

        // routing → collecting
        c.status = 'collecting';
        await this.transition(c, 'collecting', null, { routedTo: c.routedTo, excluded: decision.excluded, targets: decision.targetSubspecialties });

        for (const uid of c.routedTo) this.notify(uid, 'routed', c.id, `New ${c.urgency} ${c.caseType} case routed to you for input.`);
        return { case: c, redacted, routedTo: c.routedTo };
    }

    // The ONLY case representation a colleague/model may see (Acceptance #1).
    async getRedactedCaseForColleague(caseId: string, colleagueId: string): Promise<RedactedCase> {
        const c = await this.requireCase(caseId);
        await this.assertColleagueGated(colleagueId);
        if (!c.routedTo.includes(colleagueId)) throw forbidden('Case is not routed to you');
        const redacted = await this.repos.redactedCases.getByCaseId(caseId);
        if (!redacted) throw notFound('Redacted case');
        await this.audit.record('access', caseId, colleagueId, { action: 'view_redacted_case' });
        return redacted;
    }

    // ── Contributions (§3, §9.2) ────────────────────────────────────────────

    async addContribution(caseId: string, colleagueId: string, input: ContributionInput): Promise<Contribution> {
        const c = await this.requireCase(caseId);
        if (c.status !== 'collecting') throw badRequest(`Case is not collecting inputs (is ${c.status})`);
        await this.assertColleagueGated(colleagueId);
        if (!c.routedTo.includes(colleagueId)) throw forbidden('Case is not routed to you');

        const profile = await this.requireProfile(colleagueId);
        const isHighStakesDissent = !!input.isStrongDissent && input.dissentStakes === 'high';
        if (input.isStrongDissent && !input.dissentStakes) throw badRequest('Strong dissent requires dissentStakes (low|high)');

        const contribution = stamp<Contribution>('contrib', {
            caseId,
            colleagueId,
            body: input.body,
            evidence: input.evidence ?? [],
            isStrongDissent: !!input.isStrongDissent,
            dissentStakes: input.dissentStakes ?? null,
            peerEndorsements: [],
            conflictDisclosed: !!input.conflictDisclosed,
            conflictNote: input.conflictNote ?? null,
            needsAnotherSubspecialty: input.needsAnotherSubspecialty ?? null,
            correctionNotes: [],
            provenanceWeight: this.provenanceWeight(profile)
        });
        await this.repos.contributions.create(contribution);

        profile.contributionRecord.caseCount += 1;
        await this.repos.profiles.upsert(profile);

        // §6 step 4 — a colleague can re-open routing for a missing discipline.
        if (input.needsAnotherSubspecialty) await this.reopenRouting(c, input.needsAnotherSubspecialty);

        if (isHighStakesDissent) this.notify(c.ownerId, 'info', c.id, 'A contributor raised a high-stakes concern on your case.');
        return contribution;
    }

    async endorseContribution(contributionId: string, byColleagueId: string): Promise<Contribution> {
        const contribution = await this.requireContribution(contributionId);
        if (contribution.colleagueId === byColleagueId) throw badRequest('Cannot endorse your own input');
        await this.assertColleagueGated(byColleagueId);
        const c = await this.requireCase(contribution.caseId);
        if (!c.routedTo.includes(byColleagueId)) throw forbidden('Only swarm peers may endorse');
        if (!contribution.peerEndorsements.includes(byColleagueId)) {
            contribution.peerEndorsements.push(byColleagueId);
            contribution.updatedAt = nowIso();
            await this.repos.contributions.update(contribution);
            const author = await this.repos.profiles.get(contribution.colleagueId);
            if (author) {
                author.contributionRecord.endorsementsReceived += 1;
                await this.repos.profiles.upsert(author);
            }
        }
        return contribution;
    }

    async appendCorrectionNote(contributionId: string, authorId: string, text: string): Promise<Contribution> {
        const contribution = await this.requireContribution(contributionId);
        const note: CorrectionNote = { id: newId('corr'), authorId, text, createdAt: nowIso() };
        contribution.correctionNotes.push(note);
        contribution.updatedAt = nowIso();
        await this.repos.contributions.update(contribution);
        const authorProfile = await this.repos.profiles.get(authorId);
        if (authorProfile) {
            authorProfile.contributionRecord.correctionsAppended += 1;
            await this.repos.profiles.upsert(authorProfile);
        }
        return contribution;
    }

    // ── Synthesis (§7) ──────────────────────────────────────────────────────

    async synthesize(caseId: string, triggeredBy: SynthesisTrigger = 'initial'): Promise<Synthesis> {
        const c = await this.requireCase(caseId);
        if (c.status !== 'collecting' && c.status !== 'in_revision') throw badRequest(`Cannot synthesize from status ${c.status}`);

        const contributions = await this.repos.contributions.listByCase(caseId);
        const redacted = await this.repos.redactedCases.getByCaseId(caseId);
        if (!redacted) throw badRequest('Case has not been de-identified/routed yet');

        // collecting|in_revision → seed_synthesis | synthesizing
        const synthState = synthesisStateForInputCount(contributions.length);
        assertTransition(c.status, synthState);
        await this.transition(c, synthState, null, { inputs: contributions.length });

        // RAG retrieval over CURATED sources only (Acceptance #7).
        const curated = await this.repos.kb.listCurated();
        const retrieved = this.ai.retrieval.retrieve({ redacted, contributionTexts: contributions.map((x) => x.body) }, curated);

        const similarValidatedCaseScore = await this.similarValidatedCaseScore(redacted);
        const prior = await this.repos.syntheses.latestForCase(caseId);
        const version = (prior?.version ?? 0) + 1;

        const draft = this.ai.synthesis.synthesize({ redacted, contributions, retrieved, version, triggeredBy, similarValidatedCaseScore });

        // Enrich sub-specialty sections from the contributor profiles (the synthesis
        // stub keys sections by contributionId; the real sub-specialty lives here).
        if (draft.subspecialtySections) {
            for (const section of draft.subspecialtySections) {
                const contrib = contributions.find((x) => x.id === section.contributionId);
                const prof = contrib ? await this.repos.profiles.get(contrib.colleagueId) : null;
                section.subspecialty = prof?.idSubspecialties[0] ?? 'general';
            }
        }

        const synthesis = stamp<Synthesis>('synth', { ...draft, caseId, validatedBy: null, validatedAt: null });
        await this.repos.syntheses.create(synthesis);
        await this.audit.record('synthesis_version', caseId, null, { version, mode: synthesis.mode, confidence: synthesis.confidenceScore, triggeredBy });
        for (const ref of synthesis.kbSourcesUsed) await this.audit.record('source_citation', caseId, null, { sourceId: ref.sourceId, locator: ref.locator });

        // → delivered
        assertTransition(c.status, 'delivered');
        await this.transition(c, 'delivered', null);
        this.notify(c.ownerId, 'info', caseId, 'Synthesis delivered for your case.');
        return synthesis;
    }

    // §9.2 / §9.3 — re-synthesis, swarm expansion, owner clarification.
    async requestResynthesis(caseId: string, triggeredBy: Exclude<SynthesisTrigger, 'initial'> = 'owner_clarification'): Promise<Synthesis> {
        const c = await this.requireCase(caseId);
        if (c.status !== 'delivered' && c.status !== 'validated') throw badRequest(`Cannot request re-synthesis from ${c.status}`);
        assertTransition(c.status, 'in_revision');
        await this.transition(c, 'in_revision', null, { triggeredBy });
        // Re-open collection so further inputs (e.g. expanded swarm) can land.
        return this.synthesize(caseId, triggeredBy);
    }

    async expandSwarm(caseId: string, subspecialty: IDSubspecialty): Promise<Case> {
        const c = await this.requireCase(caseId);
        await this.reopenRouting(c, subspecialty);
        return this.repos.cases.get(caseId) as Promise<Case>;
    }

    // ── Validation, acceptance, outcome (§5, §8.4, §9.1) ────────────────────

    async validateSynthesis(caseId: string, validatorId: string): Promise<Synthesis> {
        const c = await this.requireCase(caseId);
        if (c.status !== 'delivered') throw badRequest(`Only a delivered case can be validated (is ${c.status})`);
        const validator = await this.repos.users.get(validatorId);
        if (!validator || (validator.role !== 'validator' && validator.role !== 'admin')) throw forbidden('Validator/admin role required');

        const synthesis = await this.repos.syntheses.latestForCase(caseId);
        if (!synthesis) throw notFound('Synthesis');
        synthesis.validatedBy = validatorId;
        synthesis.validatedAt = nowIso();
        synthesis.updatedAt = nowIso();
        await this.repos.syntheses.update(synthesis);

        assertTransition(c.status, 'validated');
        await this.transition(c, 'validated', validatorId);
        await this.audit.record('validation_signoff', caseId, validatorId, { synthesisId: synthesis.id, version: synthesis.version });
        this.notify(c.ownerId, 'info', caseId, 'Validator signed off the synthesis for your case.');
        return synthesis;
    }

    // accepted is acknowledgment for use ONLY — not validation, not closure (Acceptance #6).
    async acceptForUse(caseId: string, ownerId: string): Promise<Case> {
        const c = await this.requireCase(caseId);
        if (c.ownerId !== ownerId) throw forbidden('Only the case owner may accept');
        if (c.status !== 'validated') throw badRequest(`Only a validated case can be accepted (is ${c.status})`);
        assertTransition(c.status, 'accepted');
        await this.transition(c, 'accepted', ownerId, {
            disclaimer: 'Acknowledgment for clinical use only — not validation, not closure. The treating clinician remains fully accountable.'
        });
        // Move to awaiting_outcome (outcome note not yet filed).
        assertTransition(c.status, 'awaiting_outcome');
        await this.transition(c, 'awaiting_outcome', ownerId);
        return c;
    }

    async outcomeOptions(caseId: string, outcome: Outcome): Promise<{ id: string; text: string }[]> {
        const c = await this.requireCase(caseId);
        return this.ai.outcome.options(c, outcome);
    }

    // Only an outcome note transitions a case to closed (Acceptance #6).
    async fileOutcome(
        caseId: string,
        ownerId: string,
        input: { outcome: Outcome; standardizedTextId: string; standardizedText: string; freeTextAddendum?: string | null; followUpAt?: string | null }
    ): Promise<{ case: Case; outcome: OutcomeNote; libraryEntry: LibraryEntry | null }> {
        const c = await this.requireCase(caseId);
        if (c.ownerId !== ownerId) throw forbidden('Only the case owner may file an outcome');
        if (c.status !== 'awaiting_outcome') throw badRequest(`Case is not awaiting outcome (is ${c.status})`);

        const outcome = stamp<OutcomeNote>('outcome', {
            caseId,
            ownerId,
            outcome: input.outcome,
            standardizedTextId: input.standardizedTextId,
            standardizedText: input.standardizedText,
            freeTextAddendum: input.freeTextAddendum ?? null,
            followUpAt: input.followUpAt ?? null,
            filedAt: nowIso(),
            outcomeUnverified: input.outcome === 'unknown'
        });
        await this.repos.outcomes.create(outcome);

        assertTransition(c.status, 'closed');
        await this.transition(c, 'closed', ownerId, { outcome: outcome.outcome });

        // Archive to KB only after closed AND owner consent AND no opt-out (§5 hard rule, Acceptance #11).
        let libraryEntry: LibraryEntry | null = null;
        if (c.kbConsent && !c.kbOptOut) libraryEntry = await this.archiveToKB(c, outcome);
        return { case: c, outcome, libraryEntry };
    }

    // ── Self-healing KB: proven-wrong (§9.4) ────────────────────────────────

    async fileProvenWrong(caseId: string, byUserId: string, explanation: string, downweightedColleagueIds: string[]): Promise<LibraryEntry> {
        const c = await this.requireCase(caseId);
        if (c.status !== 'closed') throw badRequest(`Only a closed case can be marked proven-wrong (is ${c.status})`);

        const entry = await this.repos.library.getByCaseId(caseId);
        if (!entry) throw notFound('Library entry (case was not archived to KB)');

        // Validator adjudicates by default (§9.4 SPEC-GAP default).
        const filer = await this.repos.users.get(byUserId);
        const adjudicatedBy = filer && (filer.role === 'validator' || filer.role === 'admin') ? byUserId : null;

        assertTransition(c.status, 'corrected');
        await this.transition(c, 'corrected', byUserId, { reason: 'proven_wrong' });

        // Down-weight named contributors (non-monetary; reduces future synthesis weight).
        for (const colleagueId of downweightedColleagueIds) {
            const prof = await this.repos.profiles.get(colleagueId);
            if (prof) {
                prof.contributionRecord.errorDownweights += 1;
                await this.repos.profiles.upsert(prof);
            }
        }

        // Retire the validated_case KB source so it stops influencing synthesis.
        const kbSource = await this.repos.kb.get(entry.kbSourceId);
        if (kbSource) {
            kbSource.reviewStatus = 'retired';
            kbSource.updatedAt = nowIso();
            await this.repos.kb.update(kbSource);
        }

        // Notify every user in the viewLog — bad guidance must never silently propagate.
        const notified = [...new Set(entry.viewLog)];
        for (const uid of notified) this.notify(uid, 'correction', caseId, 'A case you viewed has been corrected (proven wrong). Please review.');

        entry.correctedTag = true;
        entry.correctionRecord = { provenWrongAt: nowIso(), explanation, downweightedColleagueIds, notifiedUserIds: notified, filedBy: byUserId, adjudicatedBy };
        entry.updatedAt = nowIso();
        await this.repos.library.update(entry);
        await this.audit.record('correction', caseId, byUserId, { downweighted: downweightedColleagueIds, notified: notified.length, adjudicatedBy });
        return entry;
    }

    async recordLibraryView(caseId: string, userId: string): Promise<void> {
        const entry = await this.repos.library.getByCaseId(caseId);
        if (!entry) return;
        if (!entry.viewLog.includes(userId)) {
            entry.viewLog.push(userId);
            entry.updatedAt = nowIso();
            await this.repos.library.update(entry);
        }
    }

    // ── Knowledge base curation (§8.3) ──────────────────────────────────────

    async addKBSource(input: Omit<KBSource, keyof import('../domain/types.ts').Entity>): Promise<KBSource> {
        const source = stamp<KBSource>('kb', input);
        return this.repos.kb.create(source);
    }

    async setKBReviewStatus(sourceId: string, status: KBSource['reviewStatus'], curatorId: string): Promise<KBSource> {
        const source = await this.repos.kb.get(sourceId);
        if (!source) throw notFound('KB source');
        source.reviewStatus = status;
        if (status === 'curated') source.curatedBy = curatorId;
        source.updatedAt = nowIso();
        return this.repos.kb.update(source);
    }

    async listKBSources(): Promise<KBSource[]> {
        return this.repos.kb.list();
    }

    async kbAnalytics(): Promise<Record<string, unknown>> {
        const all = await this.repos.kb.list();
        const library = await this.repos.library.list();
        const byKind: Record<string, number> = {};
        const byStatus: Record<string, number> = {};
        for (const s of all) {
            byKind[s.kind] = (byKind[s.kind] ?? 0) + 1;
            byStatus[s.reviewStatus] = (byStatus[s.reviewStatus] ?? 0) + 1;
        }
        const outcomeDist: Record<string, number> = {};
        for (const e of library) outcomeDist[e.outcome] = (outcomeDist[e.outcome] ?? 0) + 1;
        return {
            totalSources: all.length,
            byKind,
            byStatus,
            validatedCases: all.filter((s) => s.kind === 'validated_case').length,
            correctedCases: library.filter((e) => e.correctedTag).length,
            outcomeDistribution: outcomeDist
        };
    }

    // ── Read models ─────────────────────────────────────────────────────────

    async getCaseBundle(caseId: string): Promise<{ case: Case; contributions: Contribution[]; synthesis: Synthesis | null; outcome: OutcomeNote | null }> {
        const c = await this.requireCase(caseId);
        return {
            case: c,
            contributions: await this.repos.contributions.listByCase(caseId),
            synthesis: await this.repos.syntheses.latestForCase(caseId),
            outcome: await this.repos.outcomes.getByCaseId(caseId)
        };
    }

    listNotifications(userId: string): Notification[] {
        return this.notifications.filter((n) => n.userId === userId);
    }

    auditTrail(caseId: string) {
        return this.audit.listByCase(caseId);
    }

    // ── Internals ───────────────────────────────────────────────────────────

    private async transition(c: Case, to: Case['status'], actorId: string | null, detail: Record<string, unknown> = {}): Promise<void> {
        const from = c.status;
        c.status = to;
        c.updatedAt = nowIso();
        await this.repos.cases.update(c);
        await this.audit.record('state_transition', c.id, actorId, { from, to, ...detail });
    }

    private async reopenRouting(c: Case, subspecialty: IDSubspecialty): Promise<void> {
        const candidates = await this.routingCandidates(c.ownerId);
        const extra = candidates.filter((cand) => cand.subspecialties.includes(subspecialty) && !c.routedTo.includes(cand.userId));
        const added = extra.map((e) => e.userId);
        if (added.length) {
            c.routedTo.push(...added);
            c.updatedAt = nowIso();
            await this.repos.cases.update(c);
            await this.audit.record('access', c.id, null, { action: 'reopen_routing', subspecialty, added });
            for (const uid of added) this.notify(uid, 'routed', c.id, `A case needs your ${subspecialty.replace(/_/g, ' ')} input.`);
        }
    }

    private async routingCandidates(excludeOwnerId: string): Promise<RoutingCandidate[]> {
        const profiles = await this.repos.profiles.list();
        return profiles
            .filter((p) => p.userId !== excludeOwnerId)
            .map((p) => ({
                userId: p.userId,
                subspecialties: p.idSubspecialties,
                isOnline: p.isOnline,
                verified: p.verificationStatus === 'verified',
                ndaAccepted: p.ndaAcceptedAt != null,
                conflictDisclosed: p.conflictDisclosures.length > 0
            }));
    }

    private provenanceWeight(profile: MemberProfile): number {
        const base = 0.6;
        const endorseBoost = Math.min(0.2, profile.contributionRecord.endorsementsReceived * 0.02);
        const errorPenalty = Math.min(0.4, profile.contributionRecord.errorDownweights * 0.1);
        return Math.max(0.1, Math.min(1, base + endorseBoost - errorPenalty));
    }

    private async similarValidatedCaseScore(redacted: RedactedCase): Promise<number> {
        const library = await this.repos.library.list();
        const validated = library.filter((e) => !e.correctedTag);
        if (validated.length === 0) return 0;
        const q = new Set(tokens(JSON.stringify(redacted)));
        let best = 0;
        for (const e of validated) {
            const t = new Set(tokens(JSON.stringify(e.anonymizedCase)));
            const overlap = [...q].filter((x) => t.has(x)).length;
            const ratio = q.size ? overlap / q.size : 0;
            best = Math.max(best, ratio);
        }
        return Math.min(1, best);
    }

    private async archiveToKB(c: Case, outcome: OutcomeNote): Promise<LibraryEntry> {
        // Use the ALREADY de-identified projections so no identifier can reach the KB.
        const redacted = await this.repos.redactedCases.getByCaseId(c.id);
        const contributions = await this.repos.contributions.listByCase(c.id);
        const synthesis = await this.repos.syntheses.latestForCase(c.id);

        // Redaction audit (Acceptance #10): assert no identifying strings from the
        // RAW case survive into the archived payload.
        const knownIdentifiers = harvestIdentifiers(c);
        const payload = { redacted, contributions, synthesis };
        const audit = this.ai.deid.auditNoIdentifiers(payload, knownIdentifiers);
        if (!audit.clean) throw new AppError(500, `KB archive blocked: residual identifiers detected (${audit.leaks.join(', ')})`);

        // Promote into the KB as a validated_case source (§8.4).
        const kbSource = await this.addKBSource({
            kind: 'validated_case',
            title: `Validated case: ${redacted?.title ?? c.caseType}`,
            publisher: 'Mind Swarm (internal)',
            version: nowIso().slice(0, 10),
            publishedDate: nowIso(),
            reviewStatus: 'curated',
            curatedBy: synthesis?.validatedBy ?? null,
            embeddingRef: 'pending',
            jurisdictionScope: 'institutional',
            supersededByVersion: null,
            content: [redacted?.title, redacted?.syndrome, synthesis?.recommendation, `Outcome: ${outcome.standardizedText}`].filter(Boolean).join(' \n '),
            keywords: redacted ? deriveKeywords(redacted) : [],
            subspecialties: synthesis?.subspecialtySections?.map((s) => s.subspecialty).filter((s): s is IDSubspecialty => s !== 'general') ?? []
        });

        const entry = stamp<LibraryEntry>('lib', {
            caseId: c.id,
            anonymizedCase: redacted as unknown as Record<string, unknown>,
            anonymizedContributions: contributions as unknown as Record<string, unknown>[],
            finalSynthesis: (synthesis ?? {}) as unknown as Record<string, unknown>,
            outcome: outcome.outcome,
            kbSourcesUsed: synthesis?.kbSourcesUsed ?? [],
            correctedTag: false,
            correctionRecord: null,
            viewLog: [],
            kbSourceId: kbSource.id
        });
        await this.repos.library.create(entry);
        await this.audit.record('kb_archive', c.id, null, { libraryEntryId: entry.id, kbSourceId: kbSource.id });
        return entry;
    }

    private notify(userId: string, kind: Notification['kind'], caseId: string | null, text: string): void {
        this.notifications.push({ id: newId('notif'), userId, kind, caseId, text, createdAt: nowIso(), read: false });
    }

    private async requireCase(caseId: string): Promise<Case> {
        const c = await this.repos.cases.get(caseId);
        if (!c) throw notFound('Case');
        return c;
    }
    private async requireProfile(userId: string): Promise<MemberProfile> {
        const p = await this.repos.profiles.get(userId);
        if (!p) throw notFound('Member profile');
        return p;
    }
    private async requireContribution(id: string): Promise<Contribution> {
        const c = await this.repos.contributions.get(id);
        if (!c) throw notFound('Contribution');
        return c;
    }
    private async assertColleagueGated(colleagueId: string): Promise<void> {
        const p = await this.requireProfile(colleagueId);
        if (p.verificationStatus !== 'verified') throw forbidden('Colleague is not verified');
        if (!p.ndaAcceptedAt) throw forbidden('Confidentiality agreement not accepted');
        if (p.conflictDisclosures.length === 0) throw forbidden('Conflict-of-interest disclosure required before viewing case content');
    }
}

function tokens(s: string): string[] {
    return s
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length > 3);
}

function deriveKeywords(redacted: RedactedCase): string[] {
    const set = new Set<string>();
    for (const m of redacted.microbiology) {
        if (m.organism) set.add(m.organism.toLowerCase());
        if (m.resistanceMechanism) set.add(m.resistanceMechanism.toLowerCase());
    }
    if (redacted.syndrome) set.add(redacted.syndrome.toLowerCase());
    set.add(redacted.caseType.replace(/_/g, ' '));
    return [...set];
}

// Harvest the raw identifiers we expect to be absent from any colleague/model
// payload (for the redaction-audit test). Pulls from the structured raw case.
function harvestIdentifiers(c: Case): string[] {
    const ids: string[] = [];
    const collect = (v: unknown): void => {
        if (typeof v === 'string') {
            const matches = v.match(/\b(?:MRN\s*[:#]?\s*[A-Za-z0-9-]+|[\w.+-]+@[\w-]+\.[\w.-]+|\d{4}-\d{2}-\d{2})\b/g);
            if (matches) ids.push(...matches);
        } else if (Array.isArray(v)) v.forEach(collect);
        else if (v && typeof v === 'object') Object.values(v).forEach(collect);
    };
    collect({ ...c, id: undefined, ownerId: undefined, redactedVersionId: undefined });
    return ids;
}

````

### `backend/src/app/bootstrap.ts`

_89 lines_

````typescript
// Assembles a ready-to-use MindSwarmService: in-memory repositories + stub AI
// services + the seeded curated KB. Swap createMemoryRepositories /
// createStubAIServices for Postgres / Claude implementations here later.
import type { Repositories } from '../repositories/interfaces.ts';
import { MindSwarmService } from './MindSwarmService.ts';
import { createMemoryRepositories } from '../repositories/memory/index.ts';
import { createStubAIServices } from '../services/index.ts';
import { seedKBSources } from '../seed/seedKB.ts';

export interface Bootstrapped {
    service: MindSwarmService;
    repos: Repositories;
}

export async function bootstrap(): Promise<Bootstrapped> {
    const repos = createMemoryRepositories();
    const ai = createStubAIServices();
    const service = new MindSwarmService(repos, ai);

    // Seed the curated KB (Phase 1 starter set).
    for (const source of seedKBSources()) await repos.kb.create(source);

    return { service, repos };
}

// Spin up a small demo network + one case routed and ready for input. Used by
// the dev server so the UI has something to show immediately.
export async function seedDemoNetwork(service: MindSwarmService): Promise<{ ownerId: string; validatorId: string; colleagueIds: string[]; caseId: string }> {
    const owner = await service.createUser({ role: 'member', email: 'owner@example.org', displayName: 'Dr. Owner (Consulting ID)' });
    const validator = await service.createUser({ role: 'validator', email: 'validator@example.org', displayName: 'Dr. Validator (Senior ID)' });
    const micro = await service.createUser({ role: 'member', email: 'micro@example.org', displayName: 'Dr. Micro (Clinical Microbiology)' });
    const txp = await service.createUser({ role: 'member', email: 'txp@example.org', displayName: 'Dr. Transplant (Transplant ID)' });
    const steward = await service.createUser({ role: 'member', email: 'steward@example.org', displayName: 'Dr. Steward (Stewardship)' });

    const colleagues = [
        { user: micro, subs: ['clinical_microbiology', 'antimicrobial_stewardship'] as const },
        { user: txp, subs: ['transplant_id', 'immunocompromised_host'] as const },
        { user: steward, subs: ['antimicrobial_stewardship', 'general_id'] as const }
    ];
    for (const c of colleagues) {
        await service.upsertProfile({ userId: c.user.id, idSubspecialties: [...c.subs], institution: 'Demo Hospital', seniorityYears: 12 });
        await service.verifyMember(c.user.id, validator.id, { type: 'Board-Cert ID', issuer: 'ABIM', documentRef: 'enc://demo', verifiedBy: null, verifiedAt: null });
        await service.acceptNda(c.user.id);
        await service.discloseConflict(c.user.id, 'No relevant conflicts.');
        await service.setOnline(c.user.id, true);
    }
    await service.upsertProfile({ userId: validator.id, idSubspecialties: ['general_id', 'transplant_id'], verificationStatus: 'verified' });

    const created = await service.createCase({
        ownerId: owner.id,
        caseType: 'transplant_id_consult',
        title: 'Febrile kidney transplant recipient with gram-negative bacteremia',
        clinicalQuestion: ['Optimal directed therapy?', 'Any drug-interaction or source-control concerns?'],
        hostContext: {
            immuneStatus: 'immunocompromised',
            transplant: { organType: 'Kidney (SOT)', timeSinceTransplant: '1-6mo', netImmunosuppression: 'tacrolimus + MMF + low-dose prednisone', prophylaxis: ['valganciclovir', 'TMP-SMX'], rejectionTreatmentRecent: false },
            relevantComorbidities: ['diabetes'],
            renalFunction: 'eGFR ~45',
            hepaticFunction: null,
            allergies: ['penicillin (rash)'],
            devicesHardware: ['ureteral stent']
        },
        syndrome: 'bloodstream infection / possible urinary source',
        suspectedSource: 'urinary (stent)',
        microbiology: [
            {
                specimenType: 'Blood Culture',
                organism: 'Escherichia coli',
                gramStain: 'Gram Negative rods',
                susceptibilities: [
                    { agent: 'ceftriaxone', mic: '>=64', interpretation: 'R' },
                    { agent: 'piperacillin-tazobactam', mic: '16', interpretation: 'I' },
                    { agent: 'meropenem', mic: '<=0.25', interpretation: 'S' },
                    { agent: 'ciprofloxacin', mic: '>=4', interpretation: 'R' }
                ],
                resistanceMechanism: 'ESBL',
                isLikelyContaminant: false
            }
        ],
        priorAntimicrobials: ['ceftriaxone (empiric)'],
        imagingLabsSummary: 'CT: mild hydronephrosis around ureteral stent; no drainable collection.',
        urgency: 'urgent',
        kbConsent: true,
        kbOptOut: false
    });

    const submitted = await service.submitCase(created.id);
    return { ownerId: owner.id, validatorId: validator.id, colleagueIds: colleagues.map((c) => c.user.id), caseId: submitted.case.id };
}

````


## Backend · Knowledge base seed

### `backend/src/seed/seedKB.ts`

_160 lines_

````typescript
// Starter curated KB (§13 Phase 1: "Seed the KB with a starter set of curated
// guidelines"). Versioned, dated, with a deliberately stale entry and a
// superseded entry so the guideline-currency warning (§8.3) is demonstrable.
import type { KBSource } from '../domain/types.ts';
import { newId, nowIso } from '../domain/util.ts';

type SeedSource = Omit<KBSource, 'id' | 'createdAt' | 'updatedAt'>;

const SEED: SeedSource[] = [
    {
        kind: 'society_guideline',
        title: 'Management of Methicillin-Resistant Staphylococcus aureus Bacteremia',
        publisher: 'IDSA',
        version: '2022',
        publishedDate: '2022-04-01',
        reviewStatus: 'curated',
        curatedBy: null,
        embeddingRef: 'seed-mrsa',
        jurisdictionScope: 'global',
        supersededByVersion: null,
        content:
            'MRSA bacteremia: vancomycin or daptomycin first-line; obtain repeat blood cultures to document clearance; evaluate for endocarditis and metastatic foci; remove infected indwelling catheters and achieve source control; duration 14 days from first negative culture for uncomplicated, longer if complicated.',
        keywords: ['mrsa', 'staphylococcus', 'bacteremia', 'vancomycin', 'daptomycin', 'endocarditis', 'source', 'catheter'],
        subspecialties: ['general_id', 'clinical_microbiology', 'antimicrobial_stewardship']
    },
    {
        kind: 'society_guideline',
        title: 'Treatment of Antimicrobial-Resistant Gram-Negative Infections (ESBL, AmpC, CRE, DTR-P. aeruginosa)',
        publisher: 'IDSA',
        version: '2023',
        publishedDate: '2023-07-01',
        reviewStatus: 'curated',
        curatedBy: null,
        embeddingRef: 'seed-gn',
        jurisdictionScope: 'global',
        supersededByVersion: null,
        content:
            'ESBL-producing Enterobacterales: carbapenem preferred for serious infection; avoid piperacillin-tazobactam for bloodstream ESBL. KPC carbapenemase: ceftazidime-avibactam or meropenem-vaborbactam. Metallo-beta-lactamase: ceftazidime-avibactam plus aztreonam, or cefiderocol. Match agent to the specific resistance mechanism and MICs.',
        keywords: ['esbl', 'ampc', 'cre', 'kpc', 'carbapenem', 'ceftazidime', 'avibactam', 'meropenem', 'cefiderocol', 'gram negative', 'resistance'],
        subspecialties: ['clinical_microbiology', 'antimicrobial_stewardship', 'general_id']
    },
    {
        kind: 'society_guideline',
        title: 'AST IDCOP Guidelines: Cytomegalovirus in Solid Organ Transplantation',
        publisher: 'AST IDCOP',
        version: '2019',
        publishedDate: '2019-03-15',
        reviewStatus: 'curated',
        curatedBy: null,
        embeddingRef: 'seed-cmv',
        jurisdictionScope: 'global',
        supersededByVersion: null,
        content:
            'CMV in SOT: stratify by donor/recipient serostatus; valganciclovir prophylaxis or pre-emptive monitoring per risk; treat tissue-invasive disease with IV ganciclovir; reduce net immunosuppression where feasible; watch for ganciclovir-resistant CMV (UL97/UL54) in refractory disease.',
        keywords: ['cmv', 'transplant', 'sot', 'valganciclovir', 'ganciclovir', 'prophylaxis', 'immunosuppression', 'donor', 'recipient'],
        subspecialties: ['transplant_id', 'immunocompromised_host', 'virology']
    },
    {
        kind: 'reference_text',
        title: 'Azole Antifungal and Calcineurin-Inhibitor Drug Interactions',
        publisher: 'AST IDCOP',
        version: '2019',
        publishedDate: '2019-03-15',
        reviewStatus: 'curated',
        curatedBy: null,
        embeddingRef: 'seed-ddi',
        jurisdictionScope: 'global',
        supersededByVersion: null,
        content:
            'Azoles (voriconazole, posaconazole, isavuconazole, itraconazole) inhibit CYP3A4 and markedly raise tacrolimus, cyclosporine, sirolimus, and everolimus levels. On starting an azole, pre-emptively reduce the calcineurin/mTOR inhibitor dose and monitor levels closely; reverse on discontinuation. Rifamycins induce metabolism and risk sub-therapeutic immunosuppression.',
        keywords: ['azole', 'voriconazole', 'posaconazole', 'isavuconazole', 'tacrolimus', 'cyclosporine', 'sirolimus', 'calcineurin', 'interaction', 'rifampin'],
        subspecialties: ['transplant_id', 'mycology', 'antimicrobial_stewardship']
    },
    {
        kind: 'society_guideline',
        title: 'WHO AWaRe Classification of Antibiotics for Evaluation and Monitoring of Use',
        publisher: 'WHO',
        version: '2023',
        publishedDate: '2023-01-01',
        reviewStatus: 'curated',
        curatedBy: null,
        embeddingRef: 'seed-aware',
        jurisdictionScope: 'global',
        supersededByVersion: null,
        content:
            'AWaRe classifies antibiotics as Access, Watch, or Reserve to guide stewardship. Prefer Access agents where clinically appropriate; reserve Watch/Reserve agents for indications where their broader spectrum is justified; document rationale and plan de-escalation.',
        keywords: ['aware', 'stewardship', 'access', 'watch', 'reserve', 'spectrum', 'de-escalation', 'duration'],
        subspecialties: ['antimicrobial_stewardship', 'general_id']
    },
    {
        kind: 'society_guideline',
        title: 'Diagnosis and Management of Prosthetic Joint Infection (older edition)',
        publisher: 'IDSA',
        version: '2013',
        publishedDate: '2013-01-01',
        // Deliberately stale + superseded → exercises the guideline-currency warning.
        reviewStatus: 'curated',
        curatedBy: null,
        embeddingRef: 'seed-pji',
        jurisdictionScope: 'global',
        supersededByVersion: '2024',
        content:
            'Prosthetic joint infection: source control via debridement-and-retention vs one/two-stage exchange depending on chronicity and organism; pathogen-directed therapy with a rifampin-based combination for staphylococcal PJI when hardware retained; prolonged therapy with planned suppression in selected cases.',
        keywords: ['prosthetic joint', 'pji', 'osteomyelitis', 'rifampin', 'debridement', 'hardware', 'source control', 'staphylococcus'],
        subspecialties: ['bone_joint', 'general_id']
    },
    {
        kind: 'local_antibiogram',
        title: 'Institutional Antibiogram — Gram-Negative Bloodstream Isolates',
        publisher: 'Local Microbiology Lab',
        version: 'FY2025',
        publishedDate: '2025-01-15',
        reviewStatus: 'curated',
        curatedBy: null,
        embeddingRef: 'seed-antibiogram',
        jurisdictionScope: 'institutional',
        supersededByVersion: null,
        content:
            'Local E. coli bloodstream: ~12% ESBL, ceftriaxone-S 84%, pip-tazo-S 88%, meropenem-S 99.5%. K. pneumoniae: ~9% ESBL, ~1% carbapenemase. P. aeruginosa: cefepime-S 86%, meropenem-S 82%, ceftolozane-tazobactam-S 96%. Use to inform empiric gram-negative coverage.',
        keywords: ['antibiogram', 'local', 'escherichia coli', 'klebsiella', 'pseudomonas', 'esbl', 'meropenem', 'cefepime', 'empiric'],
        subspecialties: ['clinical_microbiology', 'antimicrobial_stewardship']
    },
    {
        kind: 'primary_literature',
        title: 'Short-course vs Prolonged Therapy for Gram-Negative Bacteremia (RCT synthesis)',
        publisher: 'Primary Literature',
        version: '2021',
        publishedDate: '2021-06-01',
        reviewStatus: 'curated',
        curatedBy: null,
        embeddingRef: 'seed-duration',
        jurisdictionScope: 'global',
        supersededByVersion: null,
        content:
            'For uncomplicated gram-negative bacteremia with source control and clinical response, 7 days of therapy is noninferior to 14 days. Favor the shorter course when the patient is improving and the source is controlled.',
        keywords: ['duration', 'gram negative', 'bacteremia', 'short course', '7 days', 'source control', 'de-escalation'],
        subspecialties: ['antimicrobial_stewardship', 'general_id']
    },
    // A NON-curated source — must NEVER appear in retrieval/synthesis (Acceptance #7).
    {
        kind: 'primary_literature',
        title: 'Unreviewed preprint on novel agent (pending curation)',
        publisher: 'Preprint Server',
        version: '2025',
        publishedDate: '2025-05-01',
        reviewStatus: 'pending_review',
        curatedBy: null,
        embeddingRef: 'seed-pending',
        jurisdictionScope: 'global',
        supersededByVersion: null,
        content: 'Preliminary, unvetted claims about meropenem and esbl and tacrolimus and mrsa that must not influence synthesis until curated.',
        keywords: ['meropenem', 'esbl', 'tacrolimus', 'mrsa', 'preprint'],
        subspecialties: ['general_id']
    }
];

export function seedKBSources(): KBSource[] {
    const ts = nowIso();
    return SEED.map((s) => ({ ...s, id: newId('kb'), createdAt: ts, updatedAt: ts }));
}

````


## Backend · HTTP API & entry

### `backend/src/api/server.ts`

_125 lines_

````typescript
// ─────────────────────────────────────────────────────────────────────────────
// HTTP API — Node built-in `http`, zero dependencies.
//
// A thin transport over MindSwarmService. Swap for Express + the real auth /
// RLS stack later; the service layer (and all rules) stay unchanged. Errors
// thrown as AppError carry their HTTP status; anything else is a 500.
// ─────────────────────────────────────────────────────────────────────────────

import http from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { MindSwarmService } from '../app/MindSwarmService.ts';
import { AppError } from '../app/errors.ts';

type Handler = (ctx: { params: Record<string, string>; body: any; query: URLSearchParams; service: MindSwarmService }) => Promise<unknown>;
interface Route {
    method: string;
    pattern: RegExp;
    keys: string[];
    handler: Handler;
}

function route(method: string, path: string, handler: Handler): Route {
    const keys: string[] = [];
    const pattern = new RegExp(
        '^' +
            path.replace(/:[^/]+/g, (m) => {
                keys.push(m.slice(1));
                return '([^/]+)';
            }) +
            '/?$'
    );
    return { method, pattern, keys, handler };
}

function buildRoutes(): Route[] {
    return [
        route('GET', '/health', async () => ({ ok: true, service: 'mind-swarm-id', time: new Date().toISOString() })),

        // Members
        route('POST', '/users', async ({ body, service }) => service.createUser(body)),
        route('PUT', '/members/:userId/profile', async ({ params, body, service }) => service.upsertProfile({ ...body, userId: params.userId })),
        route('POST', '/members/:userId/verify', async ({ params, body, service }) => service.verifyMember(params.userId, body.verifierId, body.credential)),
        route('POST', '/members/:userId/nda', async ({ params, service }) => service.acceptNda(params.userId)),
        route('POST', '/members/:userId/conflict', async ({ params, body, service }) => service.discloseConflict(params.userId, body.note)),
        route('POST', '/members/:userId/online', async ({ params, body, service }) => service.setOnline(params.userId, !!body.online)),
        route('GET', '/members/:userId/notifications', async ({ params, service }) => service.listNotifications(params.userId)),

        // Cases
        route('POST', '/cases', async ({ body, service }) => service.createCase(body)),
        route('POST', '/cases/:id/submit', async ({ params, service }) => service.submitCase(params.id)),
        route('GET', '/cases/:id', async ({ params, service }) => service.getCaseBundle(params.id)),
        route('GET', '/cases/:id/audit', async ({ params, service }) => service.auditTrail(params.id)),
        route('GET', '/cases/:id/redacted', async ({ params, query, service }) => service.getRedactedCaseForColleague(params.id, query.get('colleagueId') ?? '')),

        // Contributions
        route('POST', '/cases/:id/contributions', async ({ params, body, service }) => service.addContribution(params.id, body.colleagueId, body)),
        route('POST', '/contributions/:id/endorse', async ({ params, body, service }) => service.endorseContribution(params.id, body.colleagueId)),
        route('POST', '/contributions/:id/correction', async ({ params, body, service }) => service.appendCorrectionNote(params.id, body.authorId, body.text)),

        // Synthesis & lifecycle
        route('POST', '/cases/:id/synthesize', async ({ params, body, service }) => service.synthesize(params.id, body?.triggeredBy ?? 'initial')),
        route('POST', '/cases/:id/resynthesize', async ({ params, body, service }) => service.requestResynthesis(params.id, body?.triggeredBy ?? 'owner_clarification')),
        route('POST', '/cases/:id/expand', async ({ params, body, service }) => service.expandSwarm(params.id, body.subspecialty)),
        route('POST', '/cases/:id/validate', async ({ params, body, service }) => service.validateSynthesis(params.id, body.validatorId)),
        route('POST', '/cases/:id/accept', async ({ params, body, service }) => service.acceptForUse(params.id, body.ownerId)),
        route('GET', '/cases/:id/outcome-options', async ({ params, query, service }) => service.outcomeOptions(params.id, (query.get('outcome') as any) ?? 'resolved')),
        route('POST', '/cases/:id/outcome', async ({ params, body, service }) => service.fileOutcome(params.id, body.ownerId, body)),
        route('POST', '/cases/:id/proven-wrong', async ({ params, body, service }) => service.fileProvenWrong(params.id, body.byUserId, body.explanation, body.downweightedColleagueIds ?? [])),

        // Knowledge base
        route('GET', '/kb/sources', async ({ service }) => service.listKBSources()),
        route('POST', '/kb/sources', async ({ body, service }) => service.addKBSource(body)),
        route('POST', '/kb/sources/:id/status', async ({ params, body, service }) => service.setKBReviewStatus(params.id, body.status, body.curatorId)),
        route('GET', '/kb/analytics', async ({ service }) => service.kbAnalytics())
    ];
}

function readBody(req: IncomingMessage): Promise<any> {
    return new Promise((resolve, reject) => {
        let data = '';
        req.on('data', (c) => {
            data += c;
            if (data.length > 5_000_000) reject(new AppError(413, 'Payload too large'));
        });
        req.on('end', () => {
            if (!data) return resolve({});
            try {
                resolve(JSON.parse(data));
            } catch {
                reject(new AppError(400, 'Invalid JSON body'));
            }
        });
        req.on('error', reject);
    });
}

function send(res: ServerResponse, status: number, payload: unknown): void {
    const json = JSON.stringify(payload, null, 2);
    res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS' });
    res.end(json);
}

export function createServer(service: MindSwarmService): http.Server {
    const routes = buildRoutes();
    return http.createServer(async (req, res) => {
        try {
            if (req.method === 'OPTIONS') return send(res, 204, {});
            const url = new URL(req.url ?? '/', 'http://localhost');
            const match = routes.find((r) => r.method === req.method && r.pattern.test(url.pathname));
            if (!match) return send(res, 404, { error: `No route for ${req.method} ${url.pathname}` });

            const m = match.pattern.exec(url.pathname)!;
            const params: Record<string, string> = {};
            match.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1])));
            const body = req.method === 'GET' || req.method === 'DELETE' ? {} : await readBody(req);

            const result = await match.handler({ params, body, query: url.searchParams, service });
            send(res, 200, result ?? {});
        } catch (err) {
            if (err instanceof AppError) return send(res, err.status, { error: err.message });
            const message = err instanceof Error ? err.message : 'Internal error';
            send(res, 500, { error: message });
        }
    });
}

````

### `backend/src/index.ts`

_22 lines_

````typescript
// Dev entry point. Boots the service with the seeded KB, spins up a demo
// network + one routed case, and starts the HTTP API.
import { bootstrap, seedDemoNetwork } from './app/bootstrap.ts';
import { createServer } from './api/server.ts';

const PORT = Number(process.env.PORT ?? 4000);

async function main(): Promise<void> {
    const { service } = await bootstrap();
    const demo = await seedDemoNetwork(service);
    const server = createServer(service);
    server.listen(PORT, () => {
        console.log(`Mind Swarm (ID Edition) API listening on http://localhost:${PORT}`);
        console.log('Demo seeded:', JSON.stringify(demo, null, 2));
        console.log('Try: curl http://localhost:' + PORT + '/health');
    });
}

main().catch((err) => {
    console.error('Fatal:', err);
    process.exit(1);
});

````


## Backend · Tests (acceptance §14 + offline)

### `backend/test/acceptance.test.ts`

_331 lines_

````typescript
// ─────────────────────────────────────────────────────────────────────────────
// Acceptance tests — one block per Definition-of-Done criterion (Build Spec §14).
// Run: npm test  (node --experimental-strip-types --test)
// ─────────────────────────────────────────────────────────────────────────────

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { bootstrap } from '../src/app/bootstrap.ts';
import type { MindSwarmService } from '../src/app/MindSwarmService.ts';
import type { Case, IDSubspecialty } from '../src/domain/types.ts';

const here = dirname(fileURLToPath(import.meta.url));

async function makeColleague(service: MindSwarmService, validatorId: string, subs: IDSubspecialty[], name = 'Colleague') {
    const u = await service.createUser({ role: 'member', email: `${name}-${Math.random()}@example.org`, displayName: name });
    await service.upsertProfile({ userId: u.id, idSubspecialties: subs, institution: 'Hosp', seniorityYears: 10 });
    await service.verifyMember(u.id, validatorId, { type: 'Board-Cert ID', issuer: 'ABIM', documentRef: 'enc://x', verifiedBy: null, verifiedAt: null });
    await service.acceptNda(u.id);
    await service.discloseConflict(u.id, 'None');
    await service.setOnline(u.id, true);
    return u.id;
}

async function baseCase(service: MindSwarmService, ownerId: string, over: Partial<Parameters<MindSwarmService['createCase']>[0]> = {}) {
    return service.createCase({
        ownerId,
        caseType: 'antimicrobial_selection',
        title: 'GNR bacteremia',
        clinicalQuestion: ['Directed therapy?'],
        hostContext: {
            immuneStatus: 'immunocompetent',
            transplant: null,
            relevantComorbidities: [],
            renalFunction: 'eGFR ~60',
            hepaticFunction: null,
            allergies: [],
            devicesHardware: []
        },
        syndrome: 'bloodstream infection',
        suspectedSource: 'urinary',
        microbiology: [
            { specimenType: 'Blood Culture', organism: 'Escherichia coli', gramStain: 'GNR', susceptibilities: [{ agent: 'meropenem', mic: '<=0.25', interpretation: 'S' }], resistanceMechanism: 'ESBL', isLikelyContaminant: false }
        ],
        priorAntimicrobials: ['ceftriaxone'],
        imagingLabsSummary: null,
        urgency: 'standard',
        kbConsent: true,
        kbOptOut: false,
        ...over
    });
}

async function setup() {
    const { service, repos } = await bootstrap();
    const owner = await service.createUser({ role: 'member', email: `owner-${Math.random()}@example.org`, displayName: 'Owner' });
    const validator = await service.createUser({ role: 'validator', email: `val-${Math.random()}@example.org`, displayName: 'Validator' });
    return { service, repos, ownerId: owner.id, validatorId: validator.id };
}

// ── #1 — Raw identified content never reaches a colleague/model payload ──────
test('§14.1 de-identification: seeded identifiers never appear in the redacted (colleague/model-facing) payload', async () => {
    const { service, ownerId, validatorId } = await setup();
    const colleagueId = await makeColleague(service, validatorId, ['general_id', 'antimicrobial_stewardship']);

    const identifiers = ['John Q. Patient', 'MRN: 0099123', '1980-04-12', 'john.patient@mail.com'];
    const c = await baseCase(service, ownerId, {
        title: `Sepsis in John Q. Patient (MRN: 0099123)`,
        imagingLabsSummary: `Seen 1980-04-12; contact john.patient@mail.com for records`,
        hostContext: {
            immuneStatus: 'immunocompetent',
            transplant: null,
            relevantComorbidities: ['followed by Dr. Smith at Mercy Hospital'],
            renalFunction: 'eGFR ~60',
            hepaticFunction: null,
            allergies: [],
            devicesHardware: []
        }
    });
    await service.submitCase(c.id);

    const redacted = await service.getRedactedCaseForColleague(c.id, colleagueId);
    const payload = JSON.stringify(redacted);
    for (const id of identifiers) assert.ok(!payload.includes(id), `identifier leaked into redacted payload: ${id}`);
    assert.ok(payload.includes('[MRN]') || payload.includes('[NAME]') || payload.includes('[DATE]') || payload.includes('[EMAIL]'), 'expected redaction markers');
});

// ── #2 — Every claim maps to ≥1 source; zero-source synthesis impossible ─────
test('§14.2 grounded synthesis: every claim maps to a source; zero-source synthesis throws', async () => {
    const { service, ownerId, validatorId, repos } = await setup();
    const colleagueId = await makeColleague(service, validatorId, ['general_id', 'antimicrobial_stewardship']);
    const c = await baseCase(service, ownerId);
    await service.submitCase(c.id);
    await service.addContribution(c.id, colleagueId, { body: 'Per susceptibilities, de-escalate to meropenem; ensure source control of the urinary focus.' });
    const synth = await service.synthesize(c.id, 'initial');

    assert.ok(synth.groundedClaims.length > 0, 'must have grounded claims');
    for (const claim of synth.groundedClaims) assert.ok(claim.sourceIds.length > 0, 'every grounded claim must map to ≥1 source id');

    // Zero-source impossibility: directly exercise the synthesis service with no inputs and no KB.
    const ai = (await import('../src/services/index.ts')).createStubAIServices();
    const redacted = (await repos.redactedCases.getByCaseId(c.id))!;
    assert.throws(
        () => ai.synthesis.synthesize({ redacted, contributions: [], retrieved: [], version: 1, triggeredBy: 'initial', similarValidatedCaseScore: 0 }),
        /zero sources cannot exist/
    );
});

// ── #3 — Synthesis cites specific KB sources with version/date ───────────────
test('§14.3 citations: synthesis cites specific KB sources carrying version + date', async () => {
    const { service, ownerId, validatorId, repos } = await setup();
    const colleagueId = await makeColleague(service, validatorId, ['general_id', 'antimicrobial_stewardship']);
    const c = await baseCase(service, ownerId);
    await service.submitCase(c.id);
    await service.addContribution(c.id, colleagueId, { body: 'ESBL E. coli bacteremia — treat with meropenem.' });
    const synth = await service.synthesize(c.id, 'initial');

    assert.ok(synth.kbSourcesUsed.length > 0, 'expected cited KB sources');
    for (const ref of synth.kbSourcesUsed) {
        const src = await repos.kb.get(ref.sourceId);
        assert.ok(src, 'cited source must exist');
        assert.ok(src!.version && src!.version.length > 0, 'cited source must carry a version');
    }
});

// ── #4 — 2-input → one Swarm box; 0–1-input → labeled KB-grounded seed ───────
test('§14.4 synthesis modes: 2 inputs → single swarm synthesis; 0–1 input → labeled KB-grounded seed', async () => {
    const { service, ownerId, validatorId } = await setup();
    const a = await makeColleague(service, validatorId, ['general_id', 'antimicrobial_stewardship'], 'A');
    const b = await makeColleague(service, validatorId, ['general_id', 'antimicrobial_stewardship'], 'B');

    // 0-input seed
    const c0 = await baseCase(service, ownerId);
    await service.submitCase(c0.id);
    const s0 = await service.synthesize(c0.id, 'initial');
    assert.equal(s0.mode, 'kb_grounded_seed');
    assert.match(s0.label, /KB-grounded draft/);

    // 2-input swarm
    const c2 = await baseCase(service, ownerId);
    await service.submitCase(c2.id);
    await service.addContribution(c2.id, a, { body: 'De-escalate to meropenem.' });
    await service.addContribution(c2.id, b, { body: 'Agree, meropenem; 7 days if source controlled.' });
    const s2 = await service.synthesize(c2.id, 'initial');
    assert.equal(s2.mode, 'swarm');
    assert.ok(Array.isArray(s2.subspecialtySections) && s2.subspecialtySections.length === 2, 'one section per input');
    const bundle = await service.getCaseBundle(c2.id);
    assert.equal(bundle.synthesis!.id, s2.id, 'exactly one current Swarm Input box (latest synthesis)');
});

// ── #5 — High-stakes strong dissent → exact flag w/ correct #; low-stakes none
test('§14.5 dissent flag: high-stakes strong dissent renders the exact string at the right input #; low-stakes renders nothing', async () => {
    const { service, ownerId, validatorId } = await setup();
    const a = await makeColleague(service, validatorId, ['general_id', 'antimicrobial_stewardship'], 'A');
    const b = await makeColleague(service, validatorId, ['general_id', 'antimicrobial_stewardship'], 'B');

    const c = await baseCase(service, ownerId);
    await service.submitCase(c.id);
    await service.addContribution(c.id, a, { body: 'Meropenem is fine.' });
    await service.addContribution(c.id, b, { body: 'STRONG concern: undrained urinary source — antibiotics alone will fail.', isStrongDissent: true, dissentStakes: 'high' });
    const s = await service.synthesize(c.id, 'initial');
    assert.ok(s.dissentFlag, 'expected a dissent flag');
    assert.equal(s.dissentFlag!.text, '⚠ One contributor raises a significant concern — see input #2.');
    assert.equal(s.dissentFlag!.contributionIndex, 2);

    const c2 = await baseCase(service, ownerId);
    await service.submitCase(c2.id);
    await service.addContribution(c2.id, a, { body: 'Meropenem.' });
    await service.addContribution(c2.id, b, { body: 'Minor nit on duration.', isStrongDissent: true, dissentStakes: 'low' });
    const s2 = await service.synthesize(c2.id, 'initial');
    assert.equal(s2.dissentFlag, null, 'low-stakes dissent must not appear in the box');
});

// ── #6 — accepted ≠ closed; only outcome closes; disclaimer shown ────────────
test('§14.6 acceptance semantics: accepted does not close; only an outcome note closes; accountability disclaimer present', async () => {
    const { service, ownerId, validatorId } = await setup();
    const a = await makeColleague(service, validatorId, ['general_id', 'antimicrobial_stewardship'], 'A');
    const c = await baseCase(service, ownerId);
    await service.submitCase(c.id);
    await service.addContribution(c.id, a, { body: 'Meropenem; source control.' });
    const synth = await service.synthesize(c.id, 'initial');
    assert.match(synth.recommendation, /accountable/i, 'output carries decision-support/accountability disclaimer');

    await service.validateSynthesis(c.id, validatorId);
    const accepted = await service.acceptForUse(c.id, ownerId);
    assert.notEqual(accepted.status, 'closed', 'acceptance must not close the case');
    assert.equal(accepted.status, 'awaiting_outcome');

    const audit = await service.auditTrail(c.id);
    const acceptEvt = audit.find((e) => e.type === 'state_transition' && (e.detail as any).to === 'accepted');
    assert.ok(acceptEvt && /accountable/i.test(JSON.stringify(acceptEvt.detail)), 'accountability disclaimer recorded at acceptance');

    const opts = await service.outcomeOptions(c.id, 'resolved');
    const { case: closed } = await service.fileOutcome(c.id, ownerId, { outcome: 'resolved', standardizedTextId: opts[0].id, standardizedText: opts[0].text });
    assert.equal(closed.status, 'closed', 'only the outcome note closes the case');
});

// ── #7 — Non-curated never used; retired stops influencing ──────────────────
test('§14.7 curation gate: pending sources never used; retiring a source removes it from synthesis', async () => {
    const { service, ownerId, validatorId, repos } = await setup();
    const a = await makeColleague(service, validatorId, ['general_id', 'antimicrobial_stewardship'], 'A');
    const c = await baseCase(service, ownerId);
    await service.submitCase(c.id);
    await service.addContribution(c.id, a, { body: 'ESBL — meropenem.' });
    const s1 = await service.synthesize(c.id, 'initial');

    const all = await repos.kb.list();
    const pending = all.find((x) => x.reviewStatus === 'pending_review')!;
    assert.ok(!s1.kbSourcesUsed.some((r) => r.sourceId === pending.id), 'pending_review source must never be cited');

    // Retire a curated source that WAS cited; re-synthesize; it must vanish.
    const cited = s1.kbSourcesUsed[0].sourceId;
    await service.setKBReviewStatus(cited, 'retired', validatorId);
    const s2 = await service.requestResynthesis(c.id, 'owner_clarification');
    assert.ok(!s2.kbSourcesUsed.some((r) => r.sourceId === cited), 'retired source must stop influencing synthesis');
});

// ── #8 — guidelineCurrencyWarning fires on stale / superseded ────────────────
test('§14.8 currency warning: stale or superseded cited source triggers guidelineCurrencyWarning', async () => {
    const { service, ownerId, validatorId } = await setup();
    const a = await makeColleague(service, validatorId, ['bone_joint', 'general_id'], 'A');
    // PJI case → retrieves the deliberately stale+superseded 2013 PJI guideline.
    const c = await baseCase(service, ownerId, {
        caseType: 'source_control_question',
        title: 'Prosthetic joint infection with retained hardware',
        syndrome: 'prosthetic joint infection',
        suspectedSource: 'prosthetic joint / hardware',
        microbiology: [{ specimenType: 'Joint aspirate', organism: 'Staphylococcus aureus', gramStain: 'GPC', susceptibilities: [{ agent: 'rifampin', mic: '<=0.5', interpretation: 'S' }], resistanceMechanism: 'MRSA', isLikelyContaminant: false }]
    });
    await service.submitCase(c.id);
    await service.addContribution(c.id, a, { body: 'Debridement; rifampin-based combination for retained hardware PJI.' });
    const s = await service.synthesize(c.id, 'initial');
    assert.ok(s.guidelineCurrencyWarning, 'expected a guideline-currency warning for the stale/superseded PJI source');
    assert.match(s.guidelineCurrencyWarning!, /newer edition|older than/i);
});

// ── #9 — proven-wrong: correctedTag + errorDownweights + viewLog notifications
test('§14.9 self-healing KB: proven-wrong sets correctedTag, increments errorDownweights, notifies viewLog', async () => {
    const { service, ownerId, validatorId, repos } = await setup();
    const a = await makeColleague(service, validatorId, ['general_id', 'antimicrobial_stewardship'], 'A');
    const viewerId = (await service.createUser({ role: 'member', email: `viewer-${Math.random()}@x.org`, displayName: 'Viewer' })).id;

    const c = await baseCase(service, ownerId);
    await service.submitCase(c.id);
    await service.addContribution(c.id, a, { body: 'Meropenem.' });
    await service.synthesize(c.id, 'initial');
    await service.validateSynthesis(c.id, validatorId);
    await service.acceptForUse(c.id, ownerId);
    const opts = await service.outcomeOptions(c.id, 'resolved');
    await service.fileOutcome(c.id, ownerId, { outcome: 'resolved', standardizedTextId: opts[0].id, standardizedText: opts[0].text });

    await service.recordLibraryView(c.id, viewerId); // someone viewed the archived case

    const beforeProfile = await repos.profiles.get(a);
    const beforeDownweights = beforeProfile!.contributionRecord.errorDownweights;

    const entry = await service.fileProvenWrong(c.id, validatorId, 'Missed alternative diagnosis.', [a]);
    assert.equal(entry.correctedTag, true);
    assert.ok(entry.correctionRecord, 'correction record set');
    assert.ok(entry.correctionRecord!.notifiedUserIds.includes(viewerId), 'viewLog user notified');

    const afterProfile = await repos.profiles.get(a);
    assert.equal(afterProfile!.contributionRecord.errorDownweights, beforeDownweights + 1, 'errorDownweights incremented');

    const notes = service.listNotifications(viewerId);
    assert.ok(notes.some((n) => n.kind === 'correction'), 'correction notification delivered to viewer');
});

// ── #10 — KB entries contain no identifying strings from the original case ───
test('§14.10 redaction audit: archived KB entry contains none of the original identifiers', async () => {
    const { service, ownerId, validatorId } = await setup();
    const a = await makeColleague(service, validatorId, ['general_id', 'antimicrobial_stewardship'], 'A');
    const identifiers = ['MRN: 7654321', 'jane.doe@mail.com', '1975-09-09'];
    const c = await baseCase(service, ownerId, {
        title: 'Bacteremia (MRN: 7654321)',
        imagingLabsSummary: 'jane.doe@mail.com, dated 1975-09-09'
    });
    await service.submitCase(c.id);
    await service.addContribution(c.id, a, { body: 'Meropenem.' });
    await service.synthesize(c.id, 'initial');
    await service.validateSynthesis(c.id, validatorId);
    await service.acceptForUse(c.id, ownerId);
    const opts = await service.outcomeOptions(c.id, 'resolved');
    const { libraryEntry } = await service.fileOutcome(c.id, ownerId, { outcome: 'resolved', standardizedTextId: opts[0].id, standardizedText: opts[0].text });
    assert.ok(libraryEntry, 'consented case should be archived');
    const payload = JSON.stringify(libraryEntry);
    for (const id of identifiers) assert.ok(!payload.includes(id), `identifier leaked into KB entry: ${id}`);
});

// ── #11 — No-consent / opt-out cases never enter KB or retrieval ─────────────
test('§14.11 consent gate: cases without consent (or opted-out) never enter the KB', async () => {
    const { service, ownerId, validatorId, repos } = await setup();
    const a = await makeColleague(service, validatorId, ['general_id', 'antimicrobial_stewardship'], 'A');

    const c = await baseCase(service, ownerId, { kbConsent: false, kbOptOut: true });
    await service.submitCase(c.id);
    await service.addContribution(c.id, a, { body: 'Meropenem.' });
    await service.synthesize(c.id, 'initial');
    await service.validateSynthesis(c.id, validatorId);
    await service.acceptForUse(c.id, ownerId);
    const opts = await service.outcomeOptions(c.id, 'resolved');
    const { libraryEntry } = await service.fileOutcome(c.id, ownerId, { outcome: 'resolved', standardizedTextId: opts[0].id, standardizedText: opts[0].text });

    assert.equal(libraryEntry, null, 'non-consented case must not be archived');
    const lib = await repos.library.getByCaseId(c.id);
    assert.equal(lib, null, 'no library entry exists');
    const validatedCases = (await repos.kb.list()).filter((s) => s.kind === 'validated_case');
    assert.equal(validatedCases.length, 0, 'no validated_case KB source created for a non-consented case');
});

// ── #12 — No payment/escrow/payout code path exists anywhere ─────────────────
test('§14.12 no payments: source tree contains no payment/escrow/payout integration', () => {
    const root = join(here, '..', 'src');
    const offenders: string[] = [];
    const banned = /\b(stripe|escrow|payout|paypal|chargeCard|braintree|createCharge|invoice\w*Pay)\b/i;
    const walk = (dir: string) => {
        for (const name of readdirSync(dir)) {
            const p = join(dir, name);
            if (statSync(p).isDirectory()) walk(p);
            else if (p.endsWith('.ts')) {
                const text = readFileSync(p, 'utf8');
                if (banned.test(text)) offenders.push(p);
            }
        }
    };
    walk(root);
    assert.deepEqual(offenders, [], `payment-related code must not exist; found in: ${offenders.join(', ')}`);
});

````

### `backend/test/offline-persistence.test.ts`

_104 lines_

````typescript
// ─────────────────────────────────────────────────────────────────────────────
// Offline persistence tests — prove the on-device snapshot/hydrate layer
// round-trips a live, mutable engine (Build Spec: on-device persistence).
// Run: cd backend && node --experimental-strip-types --test test/offline-persistence.test.ts
// ─────────────────────────────────────────────────────────────────────────────

import test from 'node:test';
import assert from 'node:assert/strict';

import { bootstrap } from '../src/app/bootstrap.ts';
import { MindSwarmService } from '../src/app/MindSwarmService.ts';
import { createMemoryRepositories, snapshotRepositories, hydrateRepositories } from '../src/repositories/memory/index.ts';
import { createStubAIServices } from '../src/services/index.ts';
import type { MindSwarmService as MindSwarmServiceType } from '../src/app/MindSwarmService.ts';
import type { IDSubspecialty } from '../src/domain/types.ts';

async function makeColleague(service: MindSwarmServiceType, validatorId: string, subs: IDSubspecialty[], name = 'Colleague') {
    const u = await service.createUser({ role: 'member', email: `${name}-${Math.random()}@example.org`, displayName: name });
    await service.upsertProfile({ userId: u.id, idSubspecialties: subs, institution: 'Hosp', seniorityYears: 10 });
    await service.verifyMember(u.id, validatorId, { type: 'Board-Cert ID', issuer: 'ABIM', documentRef: 'enc://x', verifiedBy: null, verifiedAt: null });
    await service.acceptNda(u.id);
    await service.discloseConflict(u.id, 'None');
    await service.setOnline(u.id, true);
    return u.id;
}

async function baseCase(service: MindSwarmServiceType, ownerId: string) {
    return service.createCase({
        ownerId,
        caseType: 'antimicrobial_selection',
        title: 'GNR bacteremia',
        clinicalQuestion: ['Directed therapy?'],
        hostContext: {
            immuneStatus: 'immunocompetent',
            transplant: null,
            relevantComorbidities: [],
            renalFunction: 'eGFR ~60',
            hepaticFunction: null,
            allergies: [],
            devicesHardware: []
        },
        syndrome: 'bloodstream infection',
        suspectedSource: 'urinary',
        microbiology: [
            { specimenType: 'Blood Culture', organism: 'Escherichia coli', gramStain: 'GNR', susceptibilities: [{ agent: 'meropenem', mic: '<=0.25', interpretation: 'S' }], resistanceMechanism: 'ESBL', isLikelyContaminant: false }
        ],
        priorAntimicrobials: ['ceftriaxone'],
        imagingLabsSummary: null,
        urgency: 'standard',
        kbConsent: true,
        kbOptOut: false
    });
}

test('on-device snapshot/hydrate round-trips a fully functional, mutable engine', async () => {
    // ── 1. Build a live engine (service A) and drive a case to synthesis ──────
    const { service: serviceA, repos: reposA } = await bootstrap();

    const admin = await serviceA.createUser({ role: 'admin', email: `admin-${Math.random()}@example.org`, displayName: 'Admin' });
    const colleagueId = await makeColleague(serviceA, admin.id, ['general_id', 'antimicrobial_stewardship']);

    const c = await baseCase(serviceA, admin.id);
    await serviceA.submitCase(c.id);
    await serviceA.addContribution(c.id, colleagueId, { body: 'Per susceptibilities, de-escalate to meropenem; ensure source control of the urinary focus.' });
    const synthA = await serviceA.synthesize(c.id, 'initial');
    const bundleA = await serviceA.getCaseBundle(c.id);

    assert.ok(synthA, 'expected a synthesis from service A');
    assert.ok(synthA.kbSourcesUsed.length > 0, 'synthesis should cite KB sources');

    // ── 2. Snapshot → JSON.stringify → JSON.parse (write to device, read back)
    const snapshot = snapshotRepositories(reposA);
    const parsedSnapshot = JSON.parse(JSON.stringify(snapshot)) as Record<string, unknown[]>;

    // ── 3. Fresh repos B + fresh service B, then hydrate from the snapshot ────
    const reposB = createMemoryRepositories();
    const serviceB = new MindSwarmService(reposB, createStubAIServices());
    hydrateRepositories(reposB, parsedSnapshot);

    // ── 4. The hydrated engine returns the SAME case/synthesis/KB ────────────
    const bundleB = await serviceB.getCaseBundle(c.id);

    assert.equal(bundleB.case.title, bundleA.case.title, 'title must survive the round-trip');
    assert.equal(bundleB.case.status, bundleA.case.status, 'status must survive the round-trip');
    assert.equal(bundleB.contributions.length, bundleA.contributions.length, 'contribution count must survive the round-trip');

    assert.ok(bundleB.synthesis, 'hydrated bundle must carry a synthesis');
    assert.equal(bundleB.synthesis!.recommendation, synthA.recommendation, 'recommendation must match');
    assert.equal(bundleB.synthesis!.confidenceScore, synthA.confidenceScore, 'confidenceScore must match');
    assert.equal(bundleB.synthesis!.kbSourcesUsed.length, synthA.kbSourcesUsed.length, 'kbSourcesUsed length must match');

    const kbB = await serviceB.listKBSources();
    assert.ok(kbB.length > 0, 'seeded KB sources must survive the round-trip');

    // ── 5. The hydrated engine is still WRITABLE — finish the lifecycle ───────
    await serviceB.validateSynthesis(c.id, admin.id); // admin is accepted as validator
    const accepted = await serviceB.acceptForUse(c.id, admin.id); // admin owns the case
    assert.equal(accepted.status, 'awaiting_outcome', 'acceptance moves the hydrated case to awaiting_outcome');

    const opts = await serviceB.outcomeOptions(c.id, 'resolved');
    assert.ok(opts.length > 0, 'expected outcome options');
    const { case: closed } = await serviceB.fileOutcome(c.id, admin.id, { outcome: 'resolved', standardizedTextId: opts[0].id, standardizedText: opts[0].text });
    assert.equal(closed.status, 'closed', 'filing an outcome on the hydrated engine closes the case');
});

````


## Backend · Config

### `backend/package.json`

_19 lines_

````json
{
    "name": "@mind-swarm/backend",
    "version": "0.1.0",
    "private": true,
    "type": "module",
    "description": "Mind Swarm — ID Edition. Closed, invitation-only clinical reasoning & knowledge-synthesis backend (Build Spec v2.0). No payments.",
    "engines": {
        "node": ">=22.6"
    },
    "scripts": {
        "dev": "node --experimental-strip-types --watch src/index.ts",
        "start": "node --experimental-strip-types src/index.ts",
        "test": "node --experimental-strip-types --test test/*.test.ts",
        "typecheck": "tsc --noEmit"
    },
    "devDependencies": {
        "typescript": "^5.6.0"
    }
}

````

### `backend/tsconfig.json`

_18 lines_

````json
{
    "compilerOptions": {
        "target": "ES2022",
        "module": "NodeNext",
        "moduleResolution": "NodeNext",
        "allowImportingTsExtensions": true,
        "rewriteRelativeImportExtensions": true,
        "verbatimModuleSyntax": true,
        "noEmit": true,
        "strict": true,
        "skipLibCheck": true,
        "esModuleInterop": true,
        "forceConsistentCasingInFileNames": true,
        "lib": ["ES2022"],
        "types": ["node"]
    },
    "include": ["src/**/*.ts", "test/**/*.ts"]
}

````


## App (on-device) · Config

### `frontend/package.json`

_36 lines_

````json
{
    "name": "@mind-swarm/app",
    "version": "0.1.0",
    "private": true,
    "type": "module",
    "description": "Mind Swarm — ID Edition. Fully offline, on-device Android app (Capacitor). The entire reasoning engine + knowledge base run in-app. No cloud, no server, no payments.",
    "scripts": {
        "dev": "vite",
        "build": "vite build",
        "preview": "vite preview",
        "sync": "cap sync android",
        "android:add": "cap add android",
        "android:open": "cap open android",
        "apk:debug": "npm run build && cap sync android && cd android && ./gradlew assembleDebug",
        "apk:release": "npm run build && cap sync android && cd android && ./gradlew assembleRelease"
    },
    "dependencies": {
        "@capacitor/android": "^6.1.2",
        "@capacitor/app": "^6.0.1",
        "@capacitor/core": "^6.1.2",
        "@capacitor/preferences": "^6.0.2",
        "react": "^18.3.1",
        "react-dom": "^18.3.1"
    },
    "devDependencies": {
        "@capacitor/cli": "^6.1.2",
        "@types/react": "^18.3.5",
        "@types/react-dom": "^18.3.0",
        "@vitejs/plugin-react": "^4.3.1",
        "autoprefixer": "^10.4.20",
        "postcss": "^8.4.47",
        "tailwindcss": "^3.4.13",
        "typescript": "^5.6.0",
        "vite": "^5.4.8"
    }
}

````

### `frontend/tsconfig.json`

_24 lines_

````json
{
    "compilerOptions": {
        "target": "ES2022",
        "useDefineForClassFields": true,
        "lib": ["ES2022", "DOM", "DOM.Iterable"],
        "module": "ESNext",
        "skipLibCheck": true,
        "moduleResolution": "bundler",
        "baseUrl": ".",
        "paths": {
            "@core/*": ["../backend/src/*"]
        },
        "allowImportingTsExtensions": true,
        "resolveJsonModule": true,
        "isolatedModules": true,
        "noEmit": true,
        "jsx": "react-jsx",
        "strict": true,
        "noUnusedLocals": true,
        "noUnusedParameters": true,
        "noFallthroughCasesInSwitch": true
    },
    "include": ["src"]
}

````

### `frontend/vite.config.ts`

_19 lines_

````typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// The on-device app bundles the pure-TypeScript reasoning core directly from
// ../backend/src (no HTTP, no server). `@core` resolves to that source tree.
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@core': fileURLToPath(new URL('../backend/src', import.meta.url))
        }
    },
    server: { port: 5173 },
    build: {
        target: 'es2022',
        outDir: 'dist'
    }
});

````

### `frontend/capacitor.config.ts`

_17 lines_

````typescript
import type { CapacitorConfig } from '@capacitor/cli';

// Fully offline app: webDir holds the built web assets that ship INSIDE the APK.
// There is no `server.url` — nothing is loaded from the network at runtime.
const config: CapacitorConfig = {
    appId: 'com.mindswarm.id',
    appName: 'Mind Swarm ID',
    webDir: 'dist',
    android: {
        allowMixedContent: false
    },
    server: {
        androidScheme: 'https' // localhost secure context → Web Crypto available
    }
};

export default config;

````

### `frontend/tailwind.config.js`

_12 lines_

````javascript
/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
        extend: {
            colors: {
                swarm: { 50: '#eef4ff', 100: '#dbe7ff', 500: '#3b6df0', 600: '#2d57cc', 700: '#234aa8' }
            }
        }
    },
    plugins: []
};

````

### `frontend/postcss.config.js`

_6 lines_

````javascript
export default {
    plugins: {
        tailwindcss: {},
        autoprefixer: {}
    }
};

````

### `frontend/index.html`

_12 lines_

````html
<!doctype html>
<html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Mind Swarm — ID Edition</title>
    </head>
    <body>
        <div id="root"></div>
        <script type="module" src="/src/main.tsx"></script>
    </body>
</html>

````


## App (on-device) · Engine bridge

### `frontend/src/lib/engine.ts`

_243 lines_

````typescript
// ─────────────────────────────────────────────────────────────────────────────
// On-device engine. The ENTIRE Mind Swarm reasoning core (domain model, AI
// services, lifecycle, audit, knowledge base) runs here, inside the app's
// WebView — no server, no network, no cloud. State is snapshotted to device
// storage after every mutation and restored on launch, so cases persist across
// app restarts. This is the offline replacement for the HTTP backend.
// ─────────────────────────────────────────────────────────────────────────────

import { Preferences } from '@capacitor/preferences';
import { MindSwarmService } from '@core/app/MindSwarmService.ts';
import { createStubAIServices } from '@core/services/index.ts';
import { createMemoryRepositories, snapshotRepositories, hydrateRepositories } from '@core/repositories/memory/index.ts';
import { seedKBSources } from '@core/seed/seedKB.ts';
import type { Repositories } from '@core/repositories/interfaces.ts';
import type { Case, Contribution, IDSubspecialty, KBSource, MemberProfile, Outcome, Synthesis, User } from '@core/domain/types.ts';

const SNAPSHOT_KEY = 'mindswarm.snapshot.v1';
const IDENTITY_KEY = 'mindswarm.identity.v1';

export interface Identity {
    primaryUserId: string; // owns cases AND validates (admin role) — §3 "you hold all roles initially"
}

export interface ColleagueView {
    id: string;
    displayName: string;
    subspecialties: IDSubspecialty[];
    institution: string | null;
}

let repos: Repositories;
let service: MindSwarmService;
let identity: Identity;
let ready: Promise<void> | null = null;

async function persist(): Promise<void> {
    const snapshot = snapshotRepositories(repos);
    await Preferences.set({ key: SNAPSHOT_KEY, value: JSON.stringify(snapshot) });
}

async function loadSnapshot(): Promise<Record<string, unknown[]> | null> {
    const { value } = await Preferences.get({ key: SNAPSHOT_KEY });
    if (!value) return null;
    try {
        return JSON.parse(value) as Record<string, unknown[]>;
    } catch {
        return null;
    }
}

async function loadIdentity(): Promise<Identity | null> {
    const { value } = await Preferences.get({ key: IDENTITY_KEY });
    if (!value) return null;
    try {
        return JSON.parse(value) as Identity;
    } catch {
        return null;
    }
}

// First launch: create the primary clinician (admin → can own + validate),
// register a small trusted colleague network on-device, and persist. No demo
// patient case is created — the clinician adds their own de-identified cases.
async function firstRun(): Promise<void> {
    const me = await service.createUser({ role: 'admin', email: 'me@on-device.local', displayName: 'You (Consulting ID / Validator)' });
    identity = { primaryUserId: me.id };

    const starter: { name: string; subs: IDSubspecialty[] }[] = [
        { name: 'Clinical Microbiology colleague', subs: ['clinical_microbiology', 'antimicrobial_stewardship'] },
        { name: 'Transplant ID colleague', subs: ['transplant_id', 'immunocompromised_host'] },
        { name: 'Stewardship colleague', subs: ['antimicrobial_stewardship', 'general_id'] }
    ];
    for (const s of starter) await registerColleagueInternal(s.name, s.subs, 'Trusted network');

    await Preferences.set({ key: IDENTITY_KEY, value: JSON.stringify(identity) });
    await persist();
}

async function registerColleagueInternal(displayName: string, subs: IDSubspecialty[], institution: string | null): Promise<User> {
    const u = await service.createUser({ role: 'member', email: `${displayName.replace(/\s+/g, '.').toLowerCase()}.${Math.random().toString(36).slice(2, 7)}@on-device.local`, displayName });
    await service.upsertProfile({ userId: u.id, idSubspecialties: subs, institution, seniorityYears: 10 });
    // The on-device admin/validator (you) credential-verifies your own trusted network.
    await service.verifyMember(u.id, identity.primaryUserId, { type: 'Board-Cert ID', issuer: 'verified-on-device', documentRef: 'local', verifiedBy: null, verifiedAt: null });
    await service.acceptNda(u.id);
    await service.discloseConflict(u.id, 'No relevant conflicts (recorded on-device).');
    await service.setOnline(u.id, true);
    return u;
}

// ── Public engine API (used by the UI) ───────────────────────────────────────

export const engine = {
    async init(): Promise<void> {
        if (ready) return ready;
        ready = (async () => {
            repos = createMemoryRepositories();
            service = new MindSwarmService(repos, createStubAIServices());

            const snap = await loadSnapshot();
            const savedIdentity = await loadIdentity();
            if (snap && savedIdentity) {
                hydrateRepositories(repos, snap);
                identity = savedIdentity;
            } else {
                // Seed the curated KB, then run first-time setup.
                for (const source of seedKBSources()) await repos.kb.create(source);
                await firstRun();
            }
        })();
        return ready;
    },

    get identity(): Identity {
        return identity;
    },

    async listColleagues(): Promise<ColleagueView[]> {
        const profiles = await repos.profiles.list();
        const out: ColleagueView[] = [];
        for (const p of profiles) {
            const u = await repos.users.get(p.userId);
            if (u && u.role === 'member') out.push({ id: p.userId, displayName: u.displayName, subspecialties: p.idSubspecialties, institution: p.institution });
        }
        return out;
    },

    async addColleague(displayName: string, subs: IDSubspecialty[], institution: string | null): Promise<void> {
        await registerColleagueInternal(displayName, subs, institution);
        await persist();
    },

    async listCases(): Promise<Case[]> {
        const all = await repos.cases.list();
        return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },

    async getCaseBundle(caseId: string) {
        return service.getCaseBundle(caseId);
    },

    async createCase(input: Omit<Parameters<MindSwarmService['createCase']>[0], 'ownerId'>): Promise<Case> {
        const c = await service.createCase({ ...input, ownerId: identity.primaryUserId });
        await persist();
        return c;
    },

    async submitCase(caseId: string) {
        const r = await service.submitCase(caseId);
        await persist();
        return r;
    },

    async addContribution(caseId: string, colleagueId: string, body: string, opts: { isStrongDissent?: boolean; dissentStakes?: 'low' | 'high' | null; evidence?: { citation: string }[] } = {}): Promise<Contribution> {
        const c = await service.addContribution(caseId, colleagueId, {
            body,
            isStrongDissent: opts.isStrongDissent,
            dissentStakes: opts.dissentStakes ?? (opts.isStrongDissent ? 'low' : null),
            conflictDisclosed: true,
            evidence: (opts.evidence ?? []).map((e) => ({ citation: e.citation, kbSourceId: null, url: null }))
        });
        await persist();
        return c;
    },

    async endorse(contributionId: string, colleagueId: string): Promise<void> {
        await service.endorseContribution(contributionId, colleagueId);
        await persist();
    },

    async synthesize(caseId: string): Promise<Synthesis> {
        const s = await service.synthesize(caseId, 'initial');
        await persist();
        return s;
    },

    async resynthesize(caseId: string): Promise<Synthesis> {
        const s = await service.requestResynthesis(caseId, 'owner_clarification');
        await persist();
        return s;
    },

    async validate(caseId: string): Promise<Synthesis> {
        const s = await service.validateSynthesis(caseId, identity.primaryUserId);
        await persist();
        return s;
    },

    async accept(caseId: string): Promise<Case> {
        const c = await service.acceptForUse(caseId, identity.primaryUserId);
        await persist();
        return c;
    },

    async outcomeOptions(caseId: string, outcome: Outcome) {
        return service.outcomeOptions(caseId, outcome);
    },

    async fileOutcome(caseId: string, outcome: Outcome, standardizedTextId: string, standardizedText: string, freeText?: string | null) {
        const r = await service.fileOutcome(caseId, identity.primaryUserId, { outcome, standardizedTextId, standardizedText, freeTextAddendum: freeText ?? null });
        await persist();
        return r;
    },

    async fileProvenWrong(caseId: string, explanation: string, downweighted: string[]) {
        const r = await service.fileProvenWrong(caseId, identity.primaryUserId, explanation, downweighted);
        await persist();
        return r;
    },

    async kbSources(): Promise<KBSource[]> {
        return service.listKBSources();
    },

    async kbAnalytics() {
        return service.kbAnalytics();
    },

    async addKBSource(input: Parameters<MindSwarmService['addKBSource']>[0]) {
        const s = await service.addKBSource(input);
        await persist();
        return s;
    },

    async auditTrail(caseId: string) {
        return service.auditTrail(caseId);
    },

    notifications() {
        return service.listNotifications(identity.primaryUserId);
    },

    async profileFor(userId: string): Promise<MemberProfile | null> {
        return repos.profiles.get(userId);
    },

    // Wipe all on-device data (factory reset).
    async reset(): Promise<void> {
        await Preferences.remove({ key: SNAPSHOT_KEY });
        await Preferences.remove({ key: IDENTITY_KEY });
        ready = null;
        await this.init();
    }
};

````

### `frontend/src/lib/types.ts`

_118 lines_

````typescript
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

````


## App (on-device) · Entry & shell

### `frontend/src/main.tsx`

_10 lines_

````typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App.tsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);

````

### `frontend/src/index.css`

_7 lines_

````css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
    @apply bg-slate-50 text-slate-800 antialiased;
}

````

### `frontend/src/App.tsx`

_84 lines_

````typescript
import { useEffect, useState } from 'react';
import { engine } from './lib/engine.ts';
import { Disclaimer } from './components/Disclaimer.tsx';
import { CasesScreen } from './screens/CasesScreen.tsx';
import { NewCaseScreen } from './screens/NewCaseScreen.tsx';
import { CaseDetailScreen } from './screens/CaseDetailScreen.tsx';
import { ColleaguesScreen } from './screens/ColleaguesScreen.tsx';
import { KnowledgeScreen } from './screens/KnowledgeScreen.tsx';
import { AboutScreen } from './screens/AboutScreen.tsx';

export type View =
    | { name: 'cases' }
    | { name: 'new' }
    | { name: 'case'; id: string }
    | { name: 'colleagues' }
    | { name: 'kb' }
    | { name: 'about' };

const TABS: { view: View['name']; label: string }[] = [
    { view: 'cases', label: 'Cases' },
    { view: 'colleagues', label: 'Network' },
    { view: 'kb', label: 'Knowledge' },
    { view: 'about', label: 'About' }
];

export function App() {
    const [ready, setReady] = useState(false);
    const [view, setView] = useState<View>({ name: 'cases' });

    useEffect(() => {
        engine.init().then(() => setReady(true));
    }, []);

    if (!ready) {
        return (
            <div className="flex h-screen items-center justify-center text-slate-400">
                <div className="text-center">
                    <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-swarm-500 border-t-transparent" />
                    Starting on-device engine…
                </div>
            </div>
        );
    }

    const go = (v: View) => setView(v);

    return (
        <div className="mx-auto flex min-h-screen max-w-3xl flex-col">
            <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
                <div className="flex items-center justify-between">
                    <button onClick={() => go({ name: 'cases' })} className="text-left">
                        <h1 className="text-lg font-bold text-slate-800">
                            Mind Swarm <span className="font-normal text-slate-400">· ID</span>
                        </h1>
                        <p className="text-[10px] uppercase tracking-wide text-emerald-600">● Offline · on-device · no cloud</p>
                    </button>
                </div>
            </header>

            <main className="flex-1 p-4">
                {view.name === 'cases' && <CasesScreen onOpen={(id) => go({ name: 'case', id })} onNew={() => go({ name: 'new' })} />}
                {view.name === 'new' && <NewCaseScreen onCreated={(id) => go({ name: 'case', id })} onCancel={() => go({ name: 'cases' })} />}
                {view.name === 'case' && <CaseDetailScreen caseId={view.id} onBack={() => go({ name: 'cases' })} />}
                {view.name === 'colleagues' && <ColleaguesScreen />}
                {view.name === 'kb' && <KnowledgeScreen />}
                {view.name === 'about' && <AboutScreen />}
            </main>

            <nav className="sticky bottom-0 grid grid-cols-4 border-t border-slate-200 bg-white">
                {TABS.map((t) => (
                    <button
                        key={t.view}
                        onClick={() => go({ name: t.view } as View)}
                        className={`py-2.5 text-xs font-medium ${view.name === t.view || (t.view === 'cases' && (view.name === 'new' || view.name === 'case')) ? 'text-swarm-600' : 'text-slate-400'}`}
                    >
                        {t.label}
                    </button>
                ))}
            </nav>
        </div>
    );
}

export { Disclaimer };

````


## App (on-device) · Components (locked §7.4 layout)

### `frontend/src/components/Disclaimer.tsx`

_10 lines_

````typescript
// Decision-support / accountability disclaimer (§10.4) — shown on every output
// and at acceptance. Non-negotiable framing.
export function Disclaimer({ compact = false }: { compact?: boolean }) {
    return (
        <div className={`rounded-md border border-amber-300 bg-amber-50 text-amber-900 ${compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-sm'}`}>
            <strong>Peer decision support — not decision authority.</strong> This is an e-consult / curbside-style synthesis grounded in colleague
            inputs and cited sources. The treating clinician retains full accountability for any decision and for the bedside team's judgment.
        </div>
    );
}

````

### `frontend/src/components/ConfidenceIndicator.tsx`

_36 lines_

````typescript
import type { ConfidenceBreakdown } from '../lib/types.ts';

// 0–100 confidence SIGNAL (§7.2.4) — explicitly not a probability of clinical
// correctness. The breakdown is shown for explainability.
export function ConfidenceIndicator({ score, breakdown }: { score: number; breakdown: ConfidenceBreakdown }) {
    const band = score >= 70 ? 'bg-emerald-500' : score >= 45 ? 'bg-amber-500' : 'bg-rose-500';
    const rows: [string, number][] = [
        ['Colleague agreement', breakdown.colleagueAgreement],
        ['Evidence strength', breakdown.evidenceStrength],
        ['Guideline support', breakdown.guidelineSupport],
        ['Validated-case similarity', breakdown.validatedCaseSimilarity]
    ];
    return (
        <div className="rounded-md border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700">Confidence signal</span>
                <span className="text-lg font-bold tabular-nums">{score}/100</span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className={`h-full ${band}`} style={{ width: `${score}%` }} />
            </div>
            <ul className="mt-3 space-y-1">
                {rows.map(([label, v]) => (
                    <li key={label} className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="w-44">{label}</span>
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full bg-swarm-400" style={{ width: `${Math.round(v * 100)}%`, background: '#7aa0f5' }} />
                        </div>
                        <span className="w-8 text-right tabular-nums">{Math.round(v * 100)}</span>
                    </li>
                ))}
            </ul>
            <p className="mt-2 text-[11px] italic text-slate-400">{breakdown.note}</p>
        </div>
    );
}

````

### `frontend/src/components/IDLenses.tsx`

_38 lines_

````typescript
import type { IDLensFindings } from '../lib/types.ts';

// §11 ID-specific lenses surfaced on every synthesis. Presented as structured
// considerations derived from the submitted case data — not new medical claims.
const SECTIONS: { key: keyof IDLensFindings; label: string }[] = [
    { key: 'stewardship', label: 'Stewardship' },
    { key: 'resistanceAware', label: 'Resistance-aware' },
    { key: 'sourceControl', label: 'Source control' },
    { key: 'drugInteractions', label: 'Drug interactions' },
    { key: 'doseAdjustment', label: 'Dose adjustment' },
    { key: 'transplantTimeline', label: 'Transplant timeline' },
    { key: 'microInterpretation', label: 'Micro interpretation' }
];

export function IDLenses({ lenses }: { lenses: IDLensFindings }) {
    const active = SECTIONS.filter((s) => lenses[s.key]?.length);
    if (!active.length) return null;
    return (
        <div className="rounded-md border border-slate-200 bg-white p-4">
            <h3 className="text-sm font-semibold text-slate-700">ID reasoning lenses</h3>
            <p className="mb-2 text-[11px] text-slate-400">Structured considerations derived from the case data — confirm at the bedside.</p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {active.map((s) => (
                    <div key={s.key}>
                        <div className="text-xs font-semibold uppercase tracking-wide text-swarm-600">{s.label}</div>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-slate-600">
                            {lenses[s.key].map((line, i) => (
                                <li key={i} className={/high-stakes/i.test(line) ? 'font-semibold text-rose-700' : ''}>
                                    {line}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    );
}

````

### `frontend/src/components/ContributionList.tsx`

_58 lines_

````typescript
import type { Contribution } from '../lib/types.ts';

// All individual colleague inputs in full, numbered input #1… (§7.4.2), each
// with evidence, disclosed conflicts, endorsements, and correction notes.
export function ContributionList({ contributions, onEndorse }: { contributions: Contribution[]; onEndorse?: (id: string) => void }) {
    if (!contributions.length) return <p className="text-sm italic text-slate-400">No colleague inputs yet — synthesis is KB-grounded.</p>;
    return (
        <div className="space-y-3">
            {contributions.map((c, i) => (
                <article key={c.id} className="rounded-md border border-slate-200 bg-white p-4">
                    <div className="mb-1 flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-slate-700">
                            input #{i + 1}
                            {c.isStrongDissent ? (
                                <span className={`ml-2 rounded px-1.5 py-0.5 text-[11px] ${c.dissentStakes === 'high' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-500'}`}>
                                    {c.dissentStakes === 'high' ? 'strong dissent (high-stakes)' : 'dissent (low-stakes)'}
                                </span>
                            ) : null}
                        </h3>
                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                            {c.peerEndorsements.length ? <span>👍 {c.peerEndorsements.length}</span> : null}
                            {onEndorse ? (
                                <button onClick={() => onEndorse(c.id)} className="rounded border border-slate-200 px-2 py-0.5 hover:bg-slate-50">
                                    endorse
                                </button>
                            ) : null}
                        </div>
                    </div>
                    <p className="whitespace-pre-wrap text-sm text-slate-700">{c.body}</p>

                    {c.evidence.length ? (
                        <div className="mt-2 text-xs text-slate-500">
                            <span className="font-semibold">Evidence:</span>
                            <ul className="list-disc pl-4">
                                {c.evidence.map((e, j) => (
                                    <li key={j}>{e.citation}</li>
                                ))}
                            </ul>
                        </div>
                    ) : null}

                    {c.conflictDisclosed ? <p className="mt-2 text-[11px] text-amber-700">Conflict disclosed: {c.conflictNote ?? 'see record'}</p> : null}

                    {c.correctionNotes.length ? (
                        <div className="mt-2 rounded border border-slate-200 bg-slate-50 p-2 text-xs">
                            <span className="font-semibold text-slate-600">Correction notes</span>
                            <ul className="list-disc pl-4 text-slate-600">
                                {c.correctionNotes.map((n) => (
                                    <li key={n.id}>{n.text}</li>
                                ))}
                            </ul>
                        </div>
                    ) : null}
                </article>
            ))}
        </div>
    );
}

````

### `frontend/src/components/SwarmInputBox.tsx`

_72 lines_

````typescript
import type { Synthesis } from '../lib/types.ts';
import { ConfidenceIndicator } from './ConfidenceIndicator.tsx';
import { IDLenses } from './IDLenses.tsx';
import { Disclaimer } from './Disclaimer.tsx';

// The "AI Generated Swarm Input" box (§7.4.1) — visually distinct, carrying:
// one recommendation + confidence + cited KB sources + currency warning (if any)
// + dissent flag (if any) + the decision-support disclaimer.
export function SwarmInputBox({ synthesis, sourceTitles }: { synthesis: Synthesis; sourceTitles: Record<string, string> }) {
    const validated = !!synthesis.validatedBy;
    return (
        <section className="overflow-hidden rounded-xl border-2 border-swarm-500 bg-swarm-50 shadow-sm">
            <header className="flex items-center justify-between bg-swarm-500 px-4 py-2 text-white">
                <h2 className="text-sm font-bold tracking-wide">AI Generated Swarm Input</h2>
                <div className="flex items-center gap-2 text-xs">
                    <span className="rounded-full bg-white/20 px-2 py-0.5">{synthesis.label}</span>
                    <span className="rounded-full bg-white/20 px-2 py-0.5">v{synthesis.version}</span>
                    {validated ? <span className="rounded-full bg-emerald-400/90 px-2 py-0.5 font-semibold">validated ✓</span> : null}
                </div>
            </header>

            <div className="space-y-3 p-4">
                {synthesis.guidelineCurrencyWarning ? (
                    <div className="rounded-md border border-orange-300 bg-orange-50 px-3 py-2 text-xs text-orange-800">⏳ {synthesis.guidelineCurrencyWarning}</div>
                ) : null}

                {synthesis.dissentFlag ? (
                    <div className="rounded-md border border-rose-300 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-800">{synthesis.dissentFlag.text}</div>
                ) : null}

                <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_280px]">
                    <div className="rounded-md border border-slate-200 bg-white p-4">
                        <h3 className="mb-1 text-sm font-semibold text-slate-700">Recommendation</h3>
                        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800">{synthesis.recommendation}</pre>
                    </div>
                    <ConfidenceIndicator score={synthesis.confidenceScore} breakdown={synthesis.confidenceBreakdown} />
                </div>

                {synthesis.interInputConflicts.length ? (
                    <div className="rounded-md border border-amber-200 bg-amber-50 p-3">
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-amber-700">Inter-input conflicts</h3>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-amber-900">
                            {synthesis.interInputConflicts.map((c, i) => (
                                <li key={i}>{c}</li>
                            ))}
                        </ul>
                    </div>
                ) : null}

                <IDLenses lenses={synthesis.idLenses} />

                <div className="rounded-md border border-slate-200 bg-white p-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Cited KB sources</h3>
                    <ul className="mt-1 space-y-1 text-xs text-slate-600">
                        {synthesis.kbSourcesUsed.length ? (
                            synthesis.kbSourcesUsed.map((ref) => (
                                <li key={ref.sourceId}>
                                    • {sourceTitles[ref.sourceId] ?? ref.sourceId}
                                    {ref.locator ? ` — ${ref.locator}` : ''}
                                </li>
                            ))
                        ) : (
                            <li className="italic text-slate-400">No KB sources cited (grounded in colleague inputs only).</li>
                        )}
                    </ul>
                </div>

                <Disclaimer compact />
            </div>
        </section>
    );
}

````


## App (on-device) · Screens

### `frontend/src/screens/CasesScreen.tsx`

_83 lines_

````typescript
import { useEffect, useState } from 'react';
import { engine } from '../lib/engine.ts';

// Shape of a case as returned by engine.listCases() (subset used here).
interface Case {
    id: string;
    title: string;
    caseType: string;
    status: string;
    urgency: string;
    routedTo: string[];
    createdAt: string;
}

function statusClass(status: string): string {
    switch (status) {
        case 'closed':
        case 'validated':
        case 'accepted':
            return 'bg-emerald-100 text-emerald-700';
        case 'collecting':
        case 'synthesizing':
        case 'seed_synthesis':
        case 'delivered':
        case 'awaiting_outcome':
        case 'in_revision':
            return 'bg-amber-100 text-amber-700';
        case 'corrected':
            return 'bg-rose-100 text-rose-700';
        default:
            return 'bg-slate-100 text-slate-600';
    }
}

export function CasesScreen({ onOpen, onNew }: { onOpen: (id: string) => void; onNew: () => void }) {
    const [cases, setCases] = useState<Case[] | null>(null);

    useEffect(() => {
        engine.listCases().then(setCases);
    }, []);

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-800">Cases</h2>
                <button onClick={onNew} className="rounded bg-swarm-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-swarm-700">
                    + New case
                </button>
            </div>

            {cases === null ? (
                <p className="text-sm text-slate-400">Loading…</p>
            ) : cases.length === 0 ? (
                <div className="rounded-lg border border-slate-200 bg-white p-4 text-center">
                    <p className="text-sm font-medium text-slate-700">No cases yet</p>
                    <p className="mt-1 text-xs text-slate-500">Start your first de-identified case to consult the swarm. No patient identifiers — ever.</p>
                    <button onClick={onNew} className="mt-3 rounded bg-swarm-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-swarm-700">
                        + New case
                    </button>
                </div>
            ) : (
                <ul className="space-y-2">
                    {cases.map((c) => (
                        <li key={c.id}>
                            <button onClick={() => onOpen(c.id)} className="w-full rounded-lg border border-slate-200 bg-white p-4 text-left hover:border-slate-300 hover:bg-slate-50">
                                <div className="flex items-start justify-between gap-2">
                                    <h3 className="text-sm font-semibold text-slate-800">{c.title}</h3>
                                    <span className="shrink-0 text-[11px] text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                                </div>
                                <p className="mt-0.5 text-xs text-slate-500">{c.caseType.replace(/_/g, ' ')}</p>
                                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                                    <span className={`rounded px-1.5 py-0.5 ${statusClass(c.status)}`}>{c.status.replace(/_/g, ' ')}</span>
                                    <span className={`rounded px-1.5 py-0.5 ${c.urgency === 'urgent' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>{c.urgency}</span>
                                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-500">routed to {c.routedTo.length}</span>
                                </div>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

````

### `frontend/src/screens/NewCaseScreen.tsx`

_321 lines_

````typescript
import { useState } from 'react';
import { engine } from '../lib/engine.ts';

type CaseType =
    | 'diagnostic_dilemma'
    | 'antimicrobial_selection'
    | 'stewardship_deescalation'
    | 'micro_result_interpretation'
    | 'transplant_id_consult'
    | 'opat_planning'
    | 'duration_of_therapy'
    | 'source_control_question'
    | 'infection_prevention_query'
    | 'outbreak_cluster';

const CASE_TYPES: CaseType[] = [
    'diagnostic_dilemma',
    'antimicrobial_selection',
    'stewardship_deescalation',
    'micro_result_interpretation',
    'transplant_id_consult',
    'opat_planning',
    'duration_of_therapy',
    'source_control_question',
    'infection_prevention_query',
    'outbreak_cluster',
];

type Interpretation = 'S' | 'I' | 'R' | 'unknown';

interface Susceptibility {
    agent: string;
    mic: string | null;
    interpretation: Interpretation;
}

interface MicrobiologyResult {
    specimenType: string;
    organism: string | null;
    gramStain: string | null;
    susceptibilities: Susceptibility[];
    resistanceMechanism: string | null;
    isLikelyContaminant: boolean | null;
}

const splitLines = (s: string): string[] =>
    s
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean);

const splitCommas = (s: string): string[] =>
    s
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);

const nullable = (s: string): string | null => (s.trim() ? s.trim() : null);

function parseSusceptibilities(text: string): Susceptibility[] {
    return splitLines(text).map((line) => {
        const parts = line.split(/\s+/);
        const agent = parts[0] ?? '';
        const raw = (parts[1] ?? '').toUpperCase();
        const interpretation: Interpretation = raw === 'S' || raw === 'I' || raw === 'R' ? (raw as Interpretation) : 'unknown';
        return { agent, mic: null, interpretation };
    });
}

export function NewCaseScreen({ onCreated, onCancel }: { onCreated: (id: string) => void; onCancel: () => void }) {
    const [title, setTitle] = useState('');
    const [caseType, setCaseType] = useState<CaseType>('diagnostic_dilemma');
    const [urgency, setUrgency] = useState<'standard' | 'urgent'>('standard');
    const [clinicalQuestion, setClinicalQuestion] = useState('');

    const [immuneStatus, setImmuneStatus] = useState<'immunocompetent' | 'immunocompromised' | 'unknown'>('immunocompetent');
    const [comorbidities, setComorbidities] = useState('');
    const [renalFunction, setRenalFunction] = useState('');
    const [hepaticFunction, setHepaticFunction] = useState('');
    const [allergies, setAllergies] = useState('');
    const [devicesHardware, setDevicesHardware] = useState('');

    const [syndrome, setSyndrome] = useState('');
    const [suspectedSource, setSuspectedSource] = useState('');
    const [priorAntimicrobials, setPriorAntimicrobials] = useState('');
    const [imagingLabsSummary, setImagingLabsSummary] = useState('');

    const [showMicro, setShowMicro] = useState(false);
    const [specimenType, setSpecimenType] = useState('');
    const [organism, setOrganism] = useState('');
    const [gramStain, setGramStain] = useState('');
    const [resistanceMechanism, setResistanceMechanism] = useState('');
    const [susceptibilitiesText, setSusceptibilitiesText] = useState('');
    const [contaminant, setContaminant] = useState<'unknown' | 'pathogen' | 'contaminant'>('unknown');

    const [kbConsent, setKbConsent] = useState(true);
    const [kbOptOut, setKbOptOut] = useState(false);

    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const submit = async () => {
        setError(null);
        const questions = splitLines(clinicalQuestion);
        if (!title.trim()) {
            setError('A title is required.');
            return;
        }
        if (questions.length === 0) {
            setError('At least one clinical question is required.');
            return;
        }

        const isContaminant = contaminant === 'unknown' ? null : contaminant === 'contaminant';
        const microbiology: MicrobiologyResult[] = organism.trim()
            ? [
                  {
                      specimenType: specimenType.trim(),
                      organism: nullable(organism),
                      gramStain: nullable(gramStain),
                      susceptibilities: parseSusceptibilities(susceptibilitiesText),
                      resistanceMechanism: nullable(resistanceMechanism),
                      isLikelyContaminant: isContaminant,
                  },
              ]
            : [];

        const input = {
            caseType,
            title: title.trim(),
            clinicalQuestion: questions,
            hostContext: {
                immuneStatus,
                transplant: null,
                relevantComorbidities: splitCommas(comorbidities),
                renalFunction: nullable(renalFunction),
                hepaticFunction: nullable(hepaticFunction),
                allergies: splitCommas(allergies),
                devicesHardware: splitCommas(devicesHardware),
            },
            syndrome: nullable(syndrome),
            suspectedSource: nullable(suspectedSource),
            microbiology,
            priorAntimicrobials: splitCommas(priorAntimicrobials),
            imagingLabsSummary: nullable(imagingLabsSummary),
            urgency,
            kbConsent,
            kbOptOut,
        };

        setBusy(true);
        try {
            const c = await engine.createCase(input);
            await engine.submitCase(c.id);
            onCreated(c.id);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
        }
    };

    const inputCls = 'w-full rounded border border-slate-300 px-2 py-1.5 text-sm';
    const labelCls = 'text-xs text-slate-500';

    return (
        <div className="space-y-4">
            <button onClick={onCancel} className="text-xs text-swarm-600">‹ Cancel</button>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h2 className="text-base font-semibold text-slate-800">New case</h2>
                <p className="mt-1 rounded border border-amber-200 bg-amber-50 px-2 py-1.5 text-[11px] text-amber-700">
                    Do NOT enter patient identifiers (names, MRNs, dates of birth, addresses). This app de-identifies cases, but you should still avoid entering any PHI.
                </p>
            </div>

            {error && <div className="rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}

            <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
                <div>
                    <label className={labelCls}>Title</label>
                    <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Short de-identified summary" className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Case type</label>
                    <select value={caseType} onChange={(e) => setCaseType(e.target.value as CaseType)} className={inputCls}>
                        {CASE_TYPES.map((t) => (
                            <option key={t} value={t}>
                                {t.replace(/_/g, ' ')}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className={labelCls}>Urgency</label>
                    <select value={urgency} onChange={(e) => setUrgency(e.target.value as 'standard' | 'urgent')} className={inputCls}>
                        <option value="standard">standard</option>
                        <option value="urgent">urgent</option>
                    </select>
                </div>
                <div>
                    <label className={labelCls}>Clinical questions (one per line)</label>
                    <textarea value={clinicalQuestion} onChange={(e) => setClinicalQuestion(e.target.value)} rows={3} placeholder="What is the most likely source?\nWhich agent and duration?" className="w-full rounded border border-slate-300 p-2 text-sm" />
                </div>
            </div>

            <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-slate-700">Host context</h3>
                <div>
                    <label className={labelCls}>Immune status</label>
                    <select value={immuneStatus} onChange={(e) => setImmuneStatus(e.target.value as typeof immuneStatus)} className={inputCls}>
                        <option value="immunocompetent">immunocompetent</option>
                        <option value="immunocompromised">immunocompromised</option>
                        <option value="unknown">unknown</option>
                    </select>
                </div>
                <div>
                    <label className={labelCls}>Relevant comorbidities (comma-separated)</label>
                    <input value={comorbidities} onChange={(e) => setComorbidities(e.target.value)} placeholder="diabetes, CKD" className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Renal function</label>
                    <input value={renalFunction} onChange={(e) => setRenalFunction(e.target.value)} placeholder="eGFR / CrCl" className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Hepatic function</label>
                    <input value={hepaticFunction} onChange={(e) => setHepaticFunction(e.target.value)} placeholder="Child-Pugh / LFTs" className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Allergies (comma-separated)</label>
                    <input value={allergies} onChange={(e) => setAllergies(e.target.value)} placeholder="penicillin, sulfa" className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Devices / hardware (comma-separated)</label>
                    <input value={devicesHardware} onChange={(e) => setDevicesHardware(e.target.value)} placeholder="CVC, prosthetic joint" className={inputCls} />
                </div>
            </div>

            <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-slate-700">Clinical picture</h3>
                <div>
                    <label className={labelCls}>Syndrome</label>
                    <input value={syndrome} onChange={(e) => setSyndrome(e.target.value)} placeholder="e.g. bacteremia, pneumonia" className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Suspected source</label>
                    <input value={suspectedSource} onChange={(e) => setSuspectedSource(e.target.value)} placeholder="e.g. line, urinary, intra-abdominal" className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Prior antimicrobials (comma-separated)</label>
                    <input value={priorAntimicrobials} onChange={(e) => setPriorAntimicrobials(e.target.value)} placeholder="ceftriaxone, vancomycin" className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Imaging / labs summary</label>
                    <textarea value={imagingLabsSummary} onChange={(e) => setImagingLabsSummary(e.target.value)} rows={2} placeholder="Key results, de-identified" className="w-full rounded border border-slate-300 p-2 text-sm" />
                </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
                <button type="button" onClick={() => setShowMicro((v) => !v)} className="flex w-full items-center justify-between text-sm font-semibold text-slate-700">
                    <span>Microbiology (optional)</span>
                    <span className="text-xs text-slate-400">{showMicro ? '−' : '+'}</span>
                </button>
                {showMicro && (
                    <div className="mt-3 space-y-3">
                        <div>
                            <label className={labelCls}>Specimen type</label>
                            <input value={specimenType} onChange={(e) => setSpecimenType(e.target.value)} placeholder="blood, urine, CSF" className={inputCls} />
                        </div>
                        <div>
                            <label className={labelCls}>Organism (leave blank to omit microbiology)</label>
                            <input value={organism} onChange={(e) => setOrganism(e.target.value)} placeholder="e.g. E. coli" className={inputCls} />
                        </div>
                        <div>
                            <label className={labelCls}>Gram stain</label>
                            <input value={gramStain} onChange={(e) => setGramStain(e.target.value)} placeholder="GNR, GPC clusters" className={inputCls} />
                        </div>
                        <div>
                            <label className={labelCls}>Resistance mechanism</label>
                            <input value={resistanceMechanism} onChange={(e) => setResistanceMechanism(e.target.value)} placeholder="ESBL, KPC, MRSA, VRE" className={inputCls} />
                        </div>
                        <div>
                            <label className={labelCls}>Susceptibilities (one per line, e.g. "meropenem S")</label>
                            <textarea value={susceptibilitiesText} onChange={(e) => setSusceptibilitiesText(e.target.value)} rows={3} placeholder="meropenem S\nceftriaxone R" className="w-full rounded border border-slate-300 p-2 text-sm" />
                        </div>
                        <div>
                            <label className={labelCls}>Contaminant assessment</label>
                            <select value={contaminant} onChange={(e) => setContaminant(e.target.value as typeof contaminant)} className={inputCls}>
                                <option value="unknown">unknown</option>
                                <option value="pathogen">pathogen</option>
                                <option value="contaminant">contaminant</option>
                            </select>
                        </div>
                    </div>
                )}
            </div>

            <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-4">
                <label className="flex items-center gap-2 text-xs text-slate-600">
                    <input type="checkbox" checked={kbConsent} onChange={(e) => setKbConsent(e.target.checked)} /> Share to knowledge base after closure
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-600">
                    <input type="checkbox" checked={kbOptOut} onChange={(e) => setKbOptOut(e.target.checked)} /> Sensitive — opt out of KB
                </label>
            </div>

            <div className="flex gap-2">
                <button
                    disabled={busy}
                    onClick={submit}
                    className="rounded bg-swarm-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-swarm-700 disabled:opacity-50"
                >
                    {busy ? 'Submitting…' : 'Create & submit'}
                </button>
                <button onClick={onCancel} disabled={busy} className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                    Cancel
                </button>
            </div>
        </div>
    );
}

````

### `frontend/src/screens/CaseDetailScreen.tsx`

_183 lines_

````typescript
import { useEffect, useState, useCallback } from 'react';
import { engine, type ColleagueView } from '../lib/engine.ts';
import type { CaseBundle } from '../lib/types.ts';
import { SwarmInputBox } from '../components/SwarmInputBox.tsx';
import { ContributionList } from '../components/ContributionList.tsx';

const OUTCOMES = ['resolved', 'improved', 'unchanged', 'worsened', 'unknown'] as const;

export function CaseDetailScreen({ caseId, onBack }: { caseId: string; onBack: () => void }) {
    const [bundle, setBundle] = useState<CaseBundle | null>(null);
    const [sourceTitles, setSourceTitles] = useState<Record<string, string>>({});
    const [colleagues, setColleagues] = useState<ColleagueView[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const [activeColleague, setActiveColleague] = useState('');
    const [body, setBody] = useState('');
    const [dissent, setDissent] = useState(false);

    const refresh = useCallback(async () => {
        const b = (await engine.getCaseBundle(caseId)) as unknown as CaseBundle;
        setBundle(b);
    }, [caseId]);

    useEffect(() => {
        refresh();
        engine.kbSources().then((rows) => setSourceTitles(Object.fromEntries(rows.map((r) => [r.id, `${r.title} (${r.version})`]))));
        engine.listColleagues().then((c) => {
            setColleagues(c);
            if (c.length) setActiveColleague(c[0].id);
        });
    }, [caseId, refresh]);

    const run = async (fn: () => Promise<unknown>) => {
        setError(null);
        setBusy(true);
        try {
            await fn();
            await refresh();
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
        }
    };

    if (!bundle) return <p className="text-sm text-slate-400">Loading…</p>;
    const c = bundle.case;
    const status = c.status;
    const canContribute = status === 'collecting';
    const canSynthesize = status === 'collecting' || status === 'in_revision';
    const canValidate = status === 'delivered';
    const canAccept = status === 'validated';
    const canOutcome = status === 'awaiting_outcome';

    return (
        <div className="space-y-4">
            <button onClick={onBack} className="text-xs text-swarm-600">‹ All cases</button>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h2 className="text-base font-semibold text-slate-800">{c.title}</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                    {c.caseType.replace(/_/g, ' ')} · {c.urgency} · <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono">{status}</span> · routed to {c.routedTo.length}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                    {canSynthesize && <Btn label={bundle.synthesis ? 'Re-synthesize' : 'Synthesize'} onClick={() => run(() => (bundle.synthesis && status === 'in_revision' ? engine.resynthesize(caseId) : engine.synthesize(caseId)))} busy={busy} primary />}
                    {status === 'delivered' && <Btn label="Re-synthesize" onClick={() => run(() => engine.resynthesize(caseId))} busy={busy} />}
                    {canValidate && <Btn label="Validate (sign off)" onClick={() => run(() => engine.validate(caseId))} busy={busy} />}
                    {canAccept && <Btn label="Accept for use" onClick={() => run(() => engine.accept(caseId))} busy={busy} />}
                </div>
                {canAccept && <p className="mt-2 text-[11px] text-amber-700">Accepting acknowledges this for clinical use only — it is not validation and not closure. You remain fully accountable.</p>}
            </div>

            {error && <div className="rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}

            {bundle.synthesis ? (
                <SwarmInputBox synthesis={bundle.synthesis} sourceTitles={sourceTitles} />
            ) : (
                <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-sm text-slate-400">No synthesis yet. Add colleague inputs (optional) and tap Synthesize — even with zero inputs you get a KB-grounded draft.</p>
            )}

            <section>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Colleague inputs</h3>
                <ContributionList contributions={bundle.contributions} onEndorse={canContribute ? (id) => run(() => engine.endorse(id, colleagues.find((x) => x.id !== bundle.contributions.find((c) => c.id === id)?.colleagueId)?.id ?? activeColleague)) : undefined} />
            </section>

            {canContribute && (
                <section className="rounded-lg border border-slate-200 bg-white p-4">
                    <h3 className="mb-2 text-sm font-semibold text-slate-700">Log a colleague input</h3>
                    <select value={activeColleague} onChange={(e) => setActiveColleague(e.target.value)} className="mb-2 w-full rounded border border-slate-300 px-2 py-1.5 text-sm">
                        {colleagues.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.displayName} — {c.subspecialties.join(', ')}
                            </option>
                        ))}
                    </select>
                    <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} placeholder="Their reasoning, with any evidence…" className="w-full rounded border border-slate-300 p-2 text-sm" />
                    <label className="mt-2 flex items-center gap-2 text-xs text-slate-600">
                        <input type="checkbox" checked={dissent} onChange={(e) => setDissent(e.target.checked)} /> High-stakes strong dissent
                    </label>
                    <Btn
                        label="Add input"
                        busy={busy}
                        primary
                        onClick={() =>
                            run(async () => {
                                if (!body.trim()) throw new Error('Input text required');
                                await engine.addContribution(caseId, activeColleague, body, { isStrongDissent: dissent, dissentStakes: dissent ? 'high' : null });
                                setBody('');
                                setDissent(false);
                            })
                        }
                    />
                </section>
            )}

            {canOutcome && <OutcomeForm caseId={caseId} onFiled={() => run(async () => undefined)} run={run} />}

            {bundle.outcome && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                    <strong>Outcome:</strong> {bundle.outcome.outcome} — {bundle.outcome.standardizedText}
                </div>
            )}
        </div>
    );
}

function OutcomeForm({ caseId, run }: { caseId: string; onFiled: () => void; run: (fn: () => Promise<unknown>) => Promise<void> }) {
    const [outcome, setOutcome] = useState<(typeof OUTCOMES)[number]>('resolved');
    const [options, setOptions] = useState<{ id: string; text: string }[]>([]);
    const [chosen, setChosen] = useState('');

    useEffect(() => {
        engine.outcomeOptions(caseId, outcome).then((o) => {
            setOptions(o);
            setChosen(o[0]?.id ?? '');
        });
    }, [caseId, outcome]);

    return (
        <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h3 className="mb-2 text-sm font-semibold text-slate-700">File outcome (closes the case)</h3>
            <select value={outcome} onChange={(e) => setOutcome(e.target.value as (typeof OUTCOMES)[number])} className="mb-2 w-full rounded border border-slate-300 px-2 py-1.5 text-sm">
                {OUTCOMES.map((o) => (
                    <option key={o} value={o}>
                        {o}
                    </option>
                ))}
            </select>
            <div className="space-y-1">
                {options.map((o) => (
                    <label key={o.id} className="flex items-start gap-2 text-xs text-slate-600">
                        <input type="radio" name="stdout" checked={chosen === o.id} onChange={() => setChosen(o.id)} className="mt-0.5" />
                        {o.text}
                    </label>
                ))}
            </div>
            <Btn
                label="File outcome"
                primary
                onClick={() =>
                    run(async () => {
                        const opt = options.find((o) => o.id === chosen);
                        if (!opt) throw new Error('Choose a standardized statement');
                        await engine.fileOutcome(caseId, outcome, opt.id, opt.text);
                    })
                }
            />
        </section>
    );
}

function Btn({ label, onClick, busy, primary }: { label: string; onClick: () => void; busy?: boolean; primary?: boolean }) {
    return (
        <button
            disabled={busy}
            onClick={onClick}
            className={`rounded px-3 py-1.5 text-xs font-medium disabled:opacity-50 ${primary ? 'bg-swarm-600 text-white hover:bg-swarm-700' : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}
        >
            {label}
        </button>
    );
}

````

### `frontend/src/screens/ColleaguesScreen.tsx`

_156 lines_

````typescript
import { useEffect, useState, useCallback } from 'react';
import { engine } from '../lib/engine.ts';

type IDSubspecialty =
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

const SUBSPECIALTIES: IDSubspecialty[] = [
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
    'infection_prevention',
];

type Colleague = { id: string; displayName: string; subspecialties: string[]; institution: string | null };

const label = (s: string) => s.replace(/_/g, ' ');

export function ColleaguesScreen() {
    const [colleagues, setColleagues] = useState<Colleague[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const [name, setName] = useState('');
    const [institution, setInstitution] = useState('');
    const [selected, setSelected] = useState<Set<string>>(new Set());

    const refresh = useCallback(async () => {
        const rows = await engine.listColleagues();
        setColleagues(rows);
    }, []);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const toggle = (sub: string) => {
        setSelected((prev) => {
            const next = new Set(prev);
            if (next.has(sub)) next.delete(sub);
            else next.add(sub);
            return next;
        });
    };

    const submit = async () => {
        setError(null);
        setBusy(true);
        try {
            if (!name.trim()) throw new Error('Name is required');
            if (selected.size === 0) throw new Error('Select at least one subspecialty');
            await engine.addColleague(name.trim(), [...selected] as IDSubspecialty[], institution.trim() || null);
            await refresh();
            setName('');
            setInstitution('');
            setSelected(new Set());
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h2 className="text-base font-semibold text-slate-800">Trusted colleagues</h2>
                <p className="mt-1 text-xs text-slate-500">
                    Credential-verified members of your closed, invitation-only network — verified ID, micro, and transplant-ID specialists whose inputs you log on cases. On-device, you act as the
                    validator/admin who verifies them. No PHI is stored here.
                </p>
            </div>

            {error && <div className="rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}

            <section className="space-y-3">
                {colleagues.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-sm text-slate-400">No colleagues yet. Add a verified specialist below.</p>
                ) : (
                    colleagues.map((c) => (
                        <div key={c.id} className="rounded-lg border border-slate-200 bg-white p-4">
                            <h3 className="text-sm font-semibold text-slate-800">{c.displayName}</h3>
                            {c.institution && <p className="mt-0.5 text-xs text-slate-500">{c.institution}</p>}
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                {c.subspecialties.map((s) => (
                                    <span key={s} className="rounded-full border border-swarm-500 bg-swarm-100 px-2 py-0.5 text-[11px] text-swarm-700">
                                        {label(s)}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="mb-3 text-sm font-semibold text-slate-700">Add colleague</h3>

                <label className="text-xs text-slate-500">Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Dr. Jane Doe" className="mb-3 mt-1 w-full rounded border border-slate-300 px-2 py-1.5 text-sm" />

                <label className="text-xs text-slate-500">Institution (optional)</label>
                <input value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder="e.g. University Hospital" className="mb-3 mt-1 w-full rounded border border-slate-300 px-2 py-1.5 text-sm" />

                <label className="text-xs text-slate-500">Subspecialties</label>
                <div className="mb-3 mt-1 flex flex-wrap gap-1.5">
                    {SUBSPECIALTIES.map((sub) => {
                        const on = selected.has(sub);
                        return (
                            <button
                                key={sub}
                                type="button"
                                onClick={() => toggle(sub)}
                                className={`rounded-full px-2 py-0.5 text-[11px] ${on ? 'border border-swarm-500 bg-swarm-100 text-swarm-700' : 'border border-slate-200 text-slate-500'}`}
                            >
                                {label(sub)}
                            </button>
                        );
                    })}
                </div>

                <button
                    disabled={busy}
                    onClick={submit}
                    className="rounded bg-swarm-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-swarm-700 disabled:opacity-50"
                >
                    {busy ? 'Adding…' : 'Add colleague'}
                </button>
            </section>
        </div>
    );
}

````

### `frontend/src/screens/KnowledgeScreen.tsx`

_192 lines_

````typescript
import { useEffect, useState, useMemo } from 'react';
import { engine } from '../lib/engine.ts';

type KBKind = 'society_guideline' | 'reference_text' | 'primary_literature' | 'local_antibiogram' | 'validated_case';
type ReviewStatus = 'curated' | 'pending_review' | 'retired';

interface KBSource {
    id: string;
    kind: KBKind;
    title: string;
    publisher: string;
    version: string;
    publishedDate: string | null;
    reviewStatus: ReviewStatus;
    jurisdictionScope: string | null;
    subspecialties: string[];
    supersededByVersion: string | null;
}

interface KBAnalytics {
    totalSources: number;
    byKind: Record<string, number>;
    byStatus: Record<string, number>;
    validatedCases: number;
    correctedCases: number;
    outcomeDistribution: Record<string, number>;
}

const STATUS_FILTERS = ['all', 'curated', 'pending_review', 'retired'] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

const STATUS_PILL: Record<ReviewStatus, string> = {
    curated: 'bg-emerald-100 text-emerald-700',
    pending_review: 'bg-amber-100 text-amber-700',
    retired: 'bg-slate-100 text-slate-600',
};

const humanize = (s: string) => s.replace(/_/g, ' ');

export function KnowledgeScreen() {
    const [sources, setSources] = useState<KBSource[]>([]);
    const [analytics, setAnalytics] = useState<KBAnalytics | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [query, setQuery] = useState('');

    useEffect(() => {
        engine
            .kbSources()
            .then((rows) => setSources(rows as unknown as KBSource[]))
            .catch((e) => setError(e instanceof Error ? e.message : String(e)));
        engine
            .kbAnalytics()
            .then((a) => setAnalytics(a as unknown as KBAnalytics))
            .catch((e) => setError(e instanceof Error ? e.message : String(e)));
    }, []);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return sources.filter((s) => {
            if (statusFilter !== 'all' && s.reviewStatus !== statusFilter) return false;
            if (q && !`${s.title} ${s.publisher}`.toLowerCase().includes(q)) return false;
            return true;
        });
    }, [sources, statusFilter, query]);

    return (
        <div className="space-y-4">
            <div>
                <h2 className="text-base font-semibold text-slate-800">Knowledge Base</h2>
                <p className="mt-0.5 text-[11px] text-slate-400">On-device, versioned and dated. Only curated sources are used in synthesis — guideline currency matters.</p>
            </div>

            {error && <div className="rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}

            {analytics && <AnalyticsCard a={analytics} />}

            <section className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Sources</h3>

                <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search title or publisher…"
                    className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
                />

                <div className="flex flex-wrap gap-1.5">
                    {STATUS_FILTERS.map((f) => (
                        <button
                            key={f}
                            onClick={() => setStatusFilter(f)}
                            className={`rounded px-1.5 py-0.5 text-[11px] ${statusFilter === f ? 'bg-swarm-600 text-white' : 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-50'}`}
                        >
                            {humanize(f)}
                        </button>
                    ))}
                </div>

                {filtered.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-sm text-slate-400">No sources match.</p>
                ) : (
                    filtered.map((s) => <SourceCard key={s.id} s={s} />)
                )}
            </section>
        </div>
    );
}

function AnalyticsCard({ a }: { a: KBAnalytics }) {
    const byKind = Object.entries(a.byKind ?? {});
    const byStatus = Object.entries(a.byStatus ?? {});
    const outcomes = Object.entries(a.outcomeDistribution ?? {});

    return (
        <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Analytics</h3>

            <div className="flex flex-wrap gap-1.5">
                <Stat label="Total sources" value={a.totalSources ?? 0} />
                <Stat label="Validated cases" value={a.validatedCases ?? 0} />
                <Stat label="Corrected cases" value={a.correctedCases ?? 0} />
            </div>

            <StatList title="By kind" entries={byKind} labelFn={humanize} />
            <StatList title="By status" entries={byStatus} labelFn={humanize} />
            <StatList title="Outcome distribution" entries={outcomes} labelFn={humanize} />
        </div>
    );
}

function Stat({ label, value }: { label: string; value: number }) {
    return (
        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">
            {label}: <span className="font-semibold text-slate-800">{value}</span>
        </span>
    );
}

function StatList({ title, entries, labelFn }: { title: string; entries: [string, number][]; labelFn: (s: string) => string }) {
    return (
        <div className="mt-3">
            <p className="mb-1 text-[11px] font-medium text-slate-500">{title}</p>
            {entries.length === 0 ? (
                <p className="text-[11px] text-slate-400">None</p>
            ) : (
                <div className="flex flex-wrap gap-1.5">
                    {entries.map(([k, v]) => (
                        <span key={k} className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">
                            {labelFn(k)}: <span className="font-semibold text-slate-800">{v}</span>
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}

function SourceCard({ s }: { s: KBSource }) {
    return (
        <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-800">{s.title}</h4>
                <span className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] ${STATUS_PILL[s.reviewStatus]}`}>{humanize(s.reviewStatus)}</span>
            </div>

            <p className="mt-0.5 text-xs text-slate-500">
                {s.publisher} · {s.version}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">{humanize(s.kind)}</span>
                {s.publishedDate && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">{new Date(s.publishedDate).toLocaleDateString()}</span>}
                {s.jurisdictionScope && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">{s.jurisdictionScope}</span>}
                {s.supersededByVersion && <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[11px] text-orange-700">newer edition: {s.supersededByVersion}</span>}
            </div>

            {s.subspecialties.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {s.subspecialties.map((sub) => (
                        <span key={sub} className="rounded bg-swarm-50 px-1.5 py-0.5 text-[11px] text-swarm-700">
                            {humanize(sub)}
                        </span>
                    ))}
                </div>
            )}

            {s.reviewStatus === 'pending_review' && <p className="mt-2 text-[11px] text-slate-400">not used in synthesis until curated</p>}
            {s.reviewStatus === 'retired' && <p className="mt-2 text-[11px] text-slate-400">no longer influences synthesis</p>}
        </div>
    );
}

````

### `frontend/src/screens/AboutScreen.tsx`

_105 lines_

````typescript
import { useState } from 'react';
import { Disclaimer } from '../components/Disclaimer.tsx';
import { engine } from '../lib/engine.ts';

export function AboutScreen() {
    const [confirming, setConfirming] = useState(false);
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleReset = async () => {
        if (!confirming) {
            setConfirming(true);
            return;
        }
        setError(null);
        setBusy(true);
        try {
            await engine.reset();
            setDone(true);
            setConfirming(false);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="space-y-4">
            <Disclaimer />

            <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-slate-700">How this works</h3>
                <ul className="mt-2 list-disc pl-4 text-sm text-slate-600 space-y-1">
                    <li>A closed, invitation-only clinical reasoning tool for credentialed colleagues.</li>
                    <li>Runs fully offline and on-device — no cloud, no server, nothing leaves the phone.</li>
                    <li>Cases must be de-identified before they are entered.</li>
                    <li>AI only synthesizes from colleague inputs and cited knowledge-base sources — it never originates a medical claim.</li>
                    <li>The treating clinician remains fully accountable for every decision.</li>
                    <li>Dissent is preserved, and a confidence signal (not a probability of correctness) is shown.</li>
                </ul>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-slate-700">Non-negotiable principles</h3>
                <ul className="mt-2 list-disc pl-4 text-sm text-slate-600 space-y-1">
                    <li>Humans reason; AI synthesizes and cites.</li>
                    <li>The treating clinician is accountable.</li>
                    <li>Patient privacy is absolute.</li>
                    <li>Dissent is preserved.</li>
                    <li>Credentialed, invitation-only access.</li>
                    <li>Guideline currency matters.</li>
                    <li>The validated, outcome-linked knowledge base is the asset.</li>
                </ul>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-slate-700">Privacy &amp; data</h3>
                <ul className="mt-2 list-disc pl-4 text-sm text-slate-600 space-y-1">
                    <li>All data is stored locally on this device.</li>
                    <li>Nothing is transmitted anywhere.</li>
                    <li>No payments anywhere.</li>
                    <li>De-identification happens before any synthesis.</li>
                </ul>
            </div>

            <div className="rounded-lg border border-rose-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-rose-700">Danger zone</h3>
                <p className="mt-1 text-sm text-slate-600">
                    Permanently wipe all colleagues, cases, syntheses, and outcomes from this device. This cannot be undone.
                </p>
                {error && <div className="mt-2 rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}
                {done ? (
                    <p className="mt-3 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                        All on-device data has been reset.
                    </p>
                ) : (
                    <div className="mt-3 flex items-center gap-2">
                        <button
                            disabled={busy}
                            onClick={handleReset}
                            className="rounded bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
                        >
                            {confirming ? 'Tap again to confirm' : 'Reset all on-device data'}
                        </button>
                        {confirming && (
                            <button
                                disabled={busy}
                                onClick={() => setConfirming(false)}
                                className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                )}
            </div>

            <p className="text-center text-[11px] text-slate-400">
                Mind Swarm — ID Edition · Build Spec v2.0 · No payments, no marketplace, no public access.
            </p>
        </div>
    );
}

````


## Android project (authored/customized)

### `frontend/android/app/src/main/AndroidManifest.xml`

_41 lines_

````xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/AppTheme">

        <activity
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode"
            android:name=".MainActivity"
            android:label="@string/title_activity_main"
            android:theme="@style/AppTheme.NoActionBarLaunch"
            android:launchMode="singleTask"
            android:exported="true">

            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>

        </activity>

        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths"></meta-data>
        </provider>
    </application>

    <!-- Permissions -->

    <uses-permission android:name="android.permission.INTERNET" />
</manifest>

````

### `frontend/android/app/src/main/java/com/mindswarm/id/MainActivity.java`

_5 lines_

````java
package com.mindswarm.id;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {}

````

### `frontend/android/app/src/main/res/values/strings.xml`

_7 lines_

````xml
<?xml version='1.0' encoding='utf-8'?>
<resources>
    <string name="app_name">Mind Swarm ID</string>
    <string name="title_activity_main">Mind Swarm ID</string>
    <string name="package_name">com.mindswarm.id</string>
    <string name="custom_url_scheme">com.mindswarm.id</string>
</resources>

````

### `frontend/android/app/src/main/res/values/ic_launcher_background.xml`

_4 lines_

````xml
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#2D57CC</color>
</resources>

````

### `frontend/android/app/src/main/res/drawable/ic_launcher_foreground.xml`

_26 lines_

````xml
<?xml version="1.0" encoding="utf-8"?>
<!-- Mind Swarm mark: a central synthesis node with a connected swarm of peers. -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">

    <!-- swarm edges (peers → central synthesis) -->
    <path
        android:strokeColor="#B3FFFFFF"
        android:strokeWidth="3.5"
        android:pathData="M54,54 L54,28 M54,54 L76,41 M54,54 L72,70 M54,54 L36,70 M54,54 L32,41" />

    <!-- central synthesis node -->
    <path
        android:fillColor="#FFFFFFFF"
        android:pathData="M43,54 a11,11 0 1,0 22,0 a11,11 0 1,0 -22,0 z" />

    <!-- peer nodes -->
    <path android:fillColor="#FFFFFFFF" android:pathData="M48,28 a6,6 0 1,0 12,0 a6,6 0 1,0 -12,0 z" />
    <path android:fillColor="#FFFFFFFF" android:pathData="M70,41 a6,6 0 1,0 12,0 a6,6 0 1,0 -12,0 z" />
    <path android:fillColor="#FFFFFFFF" android:pathData="M66,70 a6,6 0 1,0 12,0 a6,6 0 1,0 -12,0 z" />
    <path android:fillColor="#FFFFFFFF" android:pathData="M30,70 a6,6 0 1,0 12,0 a6,6 0 1,0 -12,0 z" />
    <path android:fillColor="#FFFFFFFF" android:pathData="M26,41 a6,6 0 1,0 12,0 a6,6 0 1,0 -12,0 z" />
</vector>

````

### `frontend/android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml`

_4 lines_

````xml
<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground"/>
</adaptive-icon>
````

### `frontend/android/app/build.gradle`

_54 lines_

````groovy
apply plugin: 'com.android.application'

android {
    namespace "com.mindswarm.id"
    compileSdk rootProject.ext.compileSdkVersion
    defaultConfig {
        applicationId "com.mindswarm.id"
        minSdkVersion rootProject.ext.minSdkVersion
        targetSdkVersion rootProject.ext.targetSdkVersion
        versionCode 1
        versionName "1.0"
        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"
        aaptOptions {
             // Files and dirs to omit from the packaged assets dir, modified to accommodate modern web apps.
             // Default: https://android.googlesource.com/platform/frameworks/base/+/282e181b58cf72b6ca770dc7ca5f91f135444502/tools/aapt/AaptAssets.cpp#61
            ignoreAssetsPattern '!.svn:!.git:!.ds_store:!*.scc:.*:!CVS:!thumbs.db:!picasa.ini:!*~'
        }
    }
    buildTypes {
        release {
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}

repositories {
    flatDir{
        dirs '../capacitor-cordova-android-plugins/src/main/libs', 'libs'
    }
}

dependencies {
    implementation fileTree(include: ['*.jar'], dir: 'libs')
    implementation "androidx.appcompat:appcompat:$androidxAppCompatVersion"
    implementation "androidx.coordinatorlayout:coordinatorlayout:$androidxCoordinatorLayoutVersion"
    implementation "androidx.core:core-splashscreen:$coreSplashScreenVersion"
    implementation project(':capacitor-android')
    testImplementation "junit:junit:$junitVersion"
    androidTestImplementation "androidx.test.ext:junit:$androidxJunitVersion"
    androidTestImplementation "androidx.test.espresso:espresso-core:$androidxEspressoCoreVersion"
    implementation project(':capacitor-cordova-android-plugins')
}

apply from: 'capacitor.build.gradle'

try {
    def servicesJSON = file('google-services.json')
    if (servicesJSON.text) {
        apply plugin: 'com.google.gms.google-services'
    }
} catch(Exception e) {
    logger.info("google-services.json not found, google-services plugin not applied. Push Notifications won't work")
}

````

### `frontend/android/build.gradle`

_29 lines_

````groovy
// Top-level build file where you can add configuration options common to all sub-projects/modules.

buildscript {
    
    repositories {
        google()
        mavenCentral()
    }
    dependencies {
        classpath 'com.android.tools.build:gradle:8.2.1'
        classpath 'com.google.gms:google-services:4.4.0'

        // NOTE: Do not place your application dependencies here; they belong
        // in the individual module build.gradle files
    }
}

apply from: "variables.gradle"

allprojects {
    repositories {
        google()
        mavenCentral()
    }
}

task clean(type: Delete) {
    delete rootProject.buildDir
}

````

### `frontend/android/variables.gradle`

_15 lines_

````groovy
ext {
    minSdkVersion = 22
    compileSdkVersion = 34
    targetSdkVersion = 34
    androidxActivityVersion = '1.8.0'
    androidxAppCompatVersion = '1.6.1'
    androidxCoordinatorLayoutVersion = '1.2.0'
    androidxCoreVersion = '1.12.0'
    androidxFragmentVersion = '1.6.2'
    coreSplashScreenVersion = '1.0.1'
    androidxWebkitVersion = '1.9.0'
    junitVersion = '4.13.2'
    androidxJunitVersion = '1.1.5'
    androidxEspressoCoreVersion = '3.5.1'
    cordovaAndroidVersion = '10.1.1'
}
````


## Build & CI

### `scripts/build-apk.sh`

_98 lines_

````bash
#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# Mind Swarm — ID · one-command offline APK builder (macOS / Linux)
#
# Run this ON YOUR OWN MACHINE. It will:
#   1. check Java (JDK 17+)
#   2. auto-install a local Android SDK (no Android Studio needed) if you don't
#      already have one
#   3. build the fully-offline web bundle
#   4. assemble the debug APK
#   5. copy it to ~/Downloads/MindSwarmID-debug.apk
#
# Usage:
#   cd mind-swarm/frontend          # (the app folder)
#   bash ../scripts/build-apk.sh
#
# The resulting APK runs 100% offline on-device — no cloud, no server.
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

# Resolve paths: this script lives in mind-swarm/scripts/, the app is mind-swarm/frontend.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$(cd "$SCRIPT_DIR/../frontend" && pwd)"
DOWNLOADS="${HOME}/Downloads"
OUT_NAME="MindSwarmID-debug.apk"

say()  { printf '\033[1;34m▶ %s\033[0m\n' "$*"; }
ok()   { printf '\033[1;32m✓ %s\033[0m\n' "$*"; }
die()  { printf '\033[1;31m✗ %s\033[0m\n' "$*" >&2; exit 1; }

# ── 1. Java ──────────────────────────────────────────────────────────────────
command -v java >/dev/null 2>&1 || die "Java not found. Install a JDK 17+ (e.g. 'brew install temurin' on macOS, or 'sudo apt install openjdk-17-jdk' on Linux) and re-run."
JV="$(java -version 2>&1 | head -1 | sed -E 's/.*version "([0-9]+).*/\1/')"
[ "${JV:-0}" -ge 17 ] 2>/dev/null || die "Java $JV found; JDK 17+ required."
ok "Java $JV"

# ── 2. Android SDK (auto-install if absent) ──────────────────────────────────
SDK_DIR="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
if [ -z "$SDK_DIR" ] || [ ! -d "$SDK_DIR/platforms" ]; then
    SDK_DIR="${HOME}/.mindswarm-android-sdk"
    say "No Android SDK detected — installing a local one at $SDK_DIR (first run only)…"
    mkdir -p "$SDK_DIR/cmdline-tools"

    case "$(uname -s)" in
        Darwin) CT_ZIP="commandlinetools-mac-11076708_latest.zip" ;;
        Linux)  CT_ZIP="commandlinetools-linux-11076708_latest.zip" ;;
        *)      die "Unsupported OS '$(uname -s)'. Use Android Studio per BUILD_APK.md (e.g. Windows)." ;;
    esac

    if [ ! -d "$SDK_DIR/cmdline-tools/latest" ]; then
        TMP="$(mktemp -d)"
        say "Downloading Android command-line tools…"
        curl -fsSL -o "$TMP/ct.zip" "https://dl.google.com/android/repository/${CT_ZIP}" \
            || die "Could not download the Android tools. Check your internet connection."
        unzip -q "$TMP/ct.zip" -d "$TMP"
        mv "$TMP/cmdline-tools" "$SDK_DIR/cmdline-tools/latest"
        rm -rf "$TMP"
    fi

    export ANDROID_HOME="$SDK_DIR"
    export ANDROID_SDK_ROOT="$SDK_DIR"
    SDKMANAGER="$SDK_DIR/cmdline-tools/latest/bin/sdkmanager"

    say "Accepting licenses & installing SDK packages (platform-tools, android-34, build-tools 34)…"
    yes | "$SDKMANAGER" --sdk_root="$SDK_DIR" --licenses >/dev/null
    "$SDKMANAGER" --sdk_root="$SDK_DIR" "platform-tools" "platforms;android-34" "build-tools;34.0.0" >/dev/null
else
    export ANDROID_HOME="$SDK_DIR"
    export ANDROID_SDK_ROOT="$SDK_DIR"
fi
ok "Android SDK ready at $ANDROID_HOME"

# ── 3. Build the offline web bundle ──────────────────────────────────────────
cd "$APP_DIR"
[ -d node_modules ] || { say "Installing npm dependencies…"; npm install; }
say "Building offline web bundle…"
npm run build
ok "Web bundle built"

# ── 4. Sync Capacitor + assemble the APK ─────────────────────────────────────
[ -d android ] || { say "Adding Android platform…"; npx cap add android; }
say "Syncing web assets into the Android project…"
npx cap sync android
printf "sdk.dir=%s\n" "$ANDROID_HOME" > android/local.properties

say "Assembling the debug APK (first run downloads Gradle + AndroidX — needs internet)…"
( cd android && chmod +x ./gradlew && ./gradlew assembleDebug --no-daemon )

APK="$APP_DIR/android/app/build/outputs/apk/debug/app-debug.apk"
[ -f "$APK" ] || die "Build finished but APK not found at $APK"

# ── 5. Copy to ~/Downloads ───────────────────────────────────────────────────
mkdir -p "$DOWNLOADS"
cp "$APK" "$DOWNLOADS/$OUT_NAME"
ok "APK ready → $DOWNLOADS/$OUT_NAME"
echo
echo "Next: copy $OUT_NAME to your Android phone and open it. You may need to enable"
echo "'Install unknown apps' for your file manager. The app runs fully offline."

````

### `.github/workflows/mind-swarm-apk.yml`

_59 lines_

````yaml
# OPTIONAL convenience workflow — build the Mind Swarm (ID) offline Android APK
# in CI and download it as an artifact. The APP itself is fully offline and has
# NO cloud/GitHub dependency at runtime; this only exists so you can obtain a
# built .apk without installing the Android SDK locally. Delete it freely.
#
# Run it from the GitHub UI: Actions → "Mind Swarm — Build offline APK" → Run
# workflow. The APK appears under the run's Artifacts ("mind-swarm-debug-apk").
name: Mind Swarm — Build offline APK

on:
    workflow_dispatch: {}
    push:
        paths:
            - 'mind-swarm/**'
            - '.github/workflows/mind-swarm-apk.yml'

jobs:
    build-apk:
        runs-on: ubuntu-latest
        defaults:
            run:
                working-directory: mind-swarm/frontend
        steps:
            - uses: actions/checkout@v4

            - name: Set up Node.js
              uses: actions/setup-node@v4
              with:
                  node-version: '22'

            - name: Set up JDK
              uses: actions/setup-java@v4
              with:
                  distribution: 'temurin'
                  java-version: '17'

            - name: Set up Android SDK
              uses: android-actions/setup-android@v3

            - name: Install dependencies
              run: npm install

            - name: Build offline web bundle
              run: npm run build

            - name: Add & sync Android project
              run: |
                  npx cap add android || true
                  npx cap sync android

            - name: Assemble debug APK
              run: cd android && chmod +x ./gradlew && ./gradlew assembleDebug --no-daemon

            - name: Upload APK artifact
              uses: actions/upload-artifact@v4
              with:
                  name: mind-swarm-debug-apk
                  path: mind-swarm/frontend/android/app/build/outputs/apk/debug/app-debug.apk
                  if-no-files-found: error

````

