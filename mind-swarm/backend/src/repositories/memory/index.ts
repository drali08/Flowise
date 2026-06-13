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
