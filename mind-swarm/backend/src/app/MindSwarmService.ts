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
