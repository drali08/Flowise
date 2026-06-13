// ─────────────────────────────────────────────────────────────────────────────
// StandardizedOutcomeService — deterministic stub (§9.1).
//
// 3–5 context-aware standardized statements per outcome class, for clean,
// comparable KB data. Real impl: a Claude call seeded with the case context;
// here we template from caseType + syndrome so the options read sensibly.
// ─────────────────────────────────────────────────────────────────────────────

import type { Case, Outcome } from '../domain/types.ts';
import type { StandardizedOutcomeService } from './interfaces.ts';
import { newId } from '../domain/util.ts';

const TEMPLATES: Record<Outcome, string[]> = {
    resolved: [
        'Infection clinically and microbiologically resolved on the chosen regimen; therapy completed as planned.',
        'Source controlled and antimicrobials completed; no recurrence at follow-up.',
        'Clinical cure achieved; de-escalation/IV→PO switch tolerated through completion.'
    ],
    improved: [
        'Substantial clinical improvement on the regimen; therapy ongoing per plan.',
        'Improving trajectory (fever/inflammatory markers down); continuing current course.',
        'Partial response; regimen retained with planned reassessment.'
    ],
    unchanged: [
        'No meaningful change despite the regimen; reassessment of source/diagnosis underway.',
        'Stable but not improving; broadening differential and reviewing source control.',
        'Plateau on therapy; repeat work-up initiated.'
    ],
    worsened: [
        'Clinical deterioration on the regimen; therapy escalated/changed.',
        'Progression prompting re-imaging and source-control intervention.',
        'Worsened course; alternative diagnosis or resistance being investigated.'
    ],
    unknown: [
        'Outcome not yet determinable; awaiting follow-up data.',
        'Patient transferred/lost to follow-up; outcome unverified.',
        'Insufficient follow-up to characterize outcome at this time.'
    ]
};

export class StubStandardizedOutcomeService implements StandardizedOutcomeService {
    options(c: Case, outcome: Outcome): { id: string; text: string }[] {
        const ctx = c.syndrome ? ` (${c.syndrome})` : '';
        return TEMPLATES[outcome].map((t) => ({ id: newId('stdout'), text: t.replace(/\.$/, '') + ctx + '.' }));
    }
}
