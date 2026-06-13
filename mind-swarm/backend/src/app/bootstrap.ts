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
