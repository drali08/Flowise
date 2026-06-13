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
