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
