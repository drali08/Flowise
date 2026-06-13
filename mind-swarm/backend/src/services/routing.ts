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
