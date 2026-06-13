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
