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
