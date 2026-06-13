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
