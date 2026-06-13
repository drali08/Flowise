// Tiny typed fetch wrapper. All calls go through the Vite proxy (/api → :4000).
import type { CaseBundle, Contribution, Synthesis } from './types.ts';

const BASE = '/api';

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
    const res = await fetch(`${BASE}${path}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error ?? `HTTP ${res.status}`);
    }
    return res.json() as Promise<T>;
}

export const api = {
    health: () => req<{ ok: boolean }>('GET', '/health'),
    getCase: (id: string) => req<CaseBundle>('GET', `/cases/${id}`),
    auditTrail: (id: string) => req<unknown[]>('GET', `/cases/${id}/audit`),
    addContribution: (caseId: string, payload: Record<string, unknown>) => req<Contribution>('POST', `/cases/${caseId}/contributions`, payload),
    synthesize: (caseId: string, triggeredBy = 'initial') => req<Synthesis>('POST', `/cases/${caseId}/synthesize`, { triggeredBy }),
    resynthesize: (caseId: string, triggeredBy = 'owner_clarification') => req<Synthesis>('POST', `/cases/${caseId}/resynthesize`, { triggeredBy }),
    validate: (caseId: string, validatorId: string) => req<Synthesis>('POST', `/cases/${caseId}/validate`, { validatorId }),
    accept: (caseId: string, ownerId: string) => req<unknown>('POST', `/cases/${caseId}/accept`, { ownerId }),
    outcomeOptions: (caseId: string, outcome: string) => req<{ id: string; text: string }[]>('GET', `/cases/${caseId}/outcome-options?outcome=${outcome}`),
    fileOutcome: (caseId: string, payload: Record<string, unknown>) => req<unknown>('POST', `/cases/${caseId}/outcome`, payload),
    endorse: (contributionId: string, colleagueId: string) => req<Contribution>('POST', `/contributions/${contributionId}/endorse`, { colleagueId }),
    kbAnalytics: () => req<Record<string, unknown>>('GET', '/kb/analytics'),
    kbSources: () => req<{ id: string; title: string; version: string }[]>('GET', '/kb/sources')
};
