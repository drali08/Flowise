// Starter curated KB (§13 Phase 1: "Seed the KB with a starter set of curated
// guidelines"). Versioned, dated, with a deliberately stale entry and a
// superseded entry so the guideline-currency warning (§8.3) is demonstrable.
import type { KBSource } from '../domain/types.ts';
import { newId, nowIso } from '../domain/util.ts';

type SeedSource = Omit<KBSource, 'id' | 'createdAt' | 'updatedAt'>;

const SEED: SeedSource[] = [
    {
        kind: 'society_guideline',
        title: 'Management of Methicillin-Resistant Staphylococcus aureus Bacteremia',
        publisher: 'IDSA',
        version: '2022',
        publishedDate: '2022-04-01',
        reviewStatus: 'curated',
        curatedBy: null,
        embeddingRef: 'seed-mrsa',
        jurisdictionScope: 'global',
        supersededByVersion: null,
        content:
            'MRSA bacteremia: vancomycin or daptomycin first-line; obtain repeat blood cultures to document clearance; evaluate for endocarditis and metastatic foci; remove infected indwelling catheters and achieve source control; duration 14 days from first negative culture for uncomplicated, longer if complicated.',
        keywords: ['mrsa', 'staphylococcus', 'bacteremia', 'vancomycin', 'daptomycin', 'endocarditis', 'source', 'catheter'],
        subspecialties: ['general_id', 'clinical_microbiology', 'antimicrobial_stewardship']
    },
    {
        kind: 'society_guideline',
        title: 'Treatment of Antimicrobial-Resistant Gram-Negative Infections (ESBL, AmpC, CRE, DTR-P. aeruginosa)',
        publisher: 'IDSA',
        version: '2023',
        publishedDate: '2023-07-01',
        reviewStatus: 'curated',
        curatedBy: null,
        embeddingRef: 'seed-gn',
        jurisdictionScope: 'global',
        supersededByVersion: null,
        content:
            'ESBL-producing Enterobacterales: carbapenem preferred for serious infection; avoid piperacillin-tazobactam for bloodstream ESBL. KPC carbapenemase: ceftazidime-avibactam or meropenem-vaborbactam. Metallo-beta-lactamase: ceftazidime-avibactam plus aztreonam, or cefiderocol. Match agent to the specific resistance mechanism and MICs.',
        keywords: ['esbl', 'ampc', 'cre', 'kpc', 'carbapenem', 'ceftazidime', 'avibactam', 'meropenem', 'cefiderocol', 'gram negative', 'resistance'],
        subspecialties: ['clinical_microbiology', 'antimicrobial_stewardship', 'general_id']
    },
    {
        kind: 'society_guideline',
        title: 'AST IDCOP Guidelines: Cytomegalovirus in Solid Organ Transplantation',
        publisher: 'AST IDCOP',
        version: '2019',
        publishedDate: '2019-03-15',
        reviewStatus: 'curated',
        curatedBy: null,
        embeddingRef: 'seed-cmv',
        jurisdictionScope: 'global',
        supersededByVersion: null,
        content:
            'CMV in SOT: stratify by donor/recipient serostatus; valganciclovir prophylaxis or pre-emptive monitoring per risk; treat tissue-invasive disease with IV ganciclovir; reduce net immunosuppression where feasible; watch for ganciclovir-resistant CMV (UL97/UL54) in refractory disease.',
        keywords: ['cmv', 'transplant', 'sot', 'valganciclovir', 'ganciclovir', 'prophylaxis', 'immunosuppression', 'donor', 'recipient'],
        subspecialties: ['transplant_id', 'immunocompromised_host', 'virology']
    },
    {
        kind: 'reference_text',
        title: 'Azole Antifungal and Calcineurin-Inhibitor Drug Interactions',
        publisher: 'AST IDCOP',
        version: '2019',
        publishedDate: '2019-03-15',
        reviewStatus: 'curated',
        curatedBy: null,
        embeddingRef: 'seed-ddi',
        jurisdictionScope: 'global',
        supersededByVersion: null,
        content:
            'Azoles (voriconazole, posaconazole, isavuconazole, itraconazole) inhibit CYP3A4 and markedly raise tacrolimus, cyclosporine, sirolimus, and everolimus levels. On starting an azole, pre-emptively reduce the calcineurin/mTOR inhibitor dose and monitor levels closely; reverse on discontinuation. Rifamycins induce metabolism and risk sub-therapeutic immunosuppression.',
        keywords: ['azole', 'voriconazole', 'posaconazole', 'isavuconazole', 'tacrolimus', 'cyclosporine', 'sirolimus', 'calcineurin', 'interaction', 'rifampin'],
        subspecialties: ['transplant_id', 'mycology', 'antimicrobial_stewardship']
    },
    {
        kind: 'society_guideline',
        title: 'WHO AWaRe Classification of Antibiotics for Evaluation and Monitoring of Use',
        publisher: 'WHO',
        version: '2023',
        publishedDate: '2023-01-01',
        reviewStatus: 'curated',
        curatedBy: null,
        embeddingRef: 'seed-aware',
        jurisdictionScope: 'global',
        supersededByVersion: null,
        content:
            'AWaRe classifies antibiotics as Access, Watch, or Reserve to guide stewardship. Prefer Access agents where clinically appropriate; reserve Watch/Reserve agents for indications where their broader spectrum is justified; document rationale and plan de-escalation.',
        keywords: ['aware', 'stewardship', 'access', 'watch', 'reserve', 'spectrum', 'de-escalation', 'duration'],
        subspecialties: ['antimicrobial_stewardship', 'general_id']
    },
    {
        kind: 'society_guideline',
        title: 'Diagnosis and Management of Prosthetic Joint Infection (older edition)',
        publisher: 'IDSA',
        version: '2013',
        publishedDate: '2013-01-01',
        // Deliberately stale + superseded → exercises the guideline-currency warning.
        reviewStatus: 'curated',
        curatedBy: null,
        embeddingRef: 'seed-pji',
        jurisdictionScope: 'global',
        supersededByVersion: '2024',
        content:
            'Prosthetic joint infection: source control via debridement-and-retention vs one/two-stage exchange depending on chronicity and organism; pathogen-directed therapy with a rifampin-based combination for staphylococcal PJI when hardware retained; prolonged therapy with planned suppression in selected cases.',
        keywords: ['prosthetic joint', 'pji', 'osteomyelitis', 'rifampin', 'debridement', 'hardware', 'source control', 'staphylococcus'],
        subspecialties: ['bone_joint', 'general_id']
    },
    {
        kind: 'local_antibiogram',
        title: 'Institutional Antibiogram — Gram-Negative Bloodstream Isolates',
        publisher: 'Local Microbiology Lab',
        version: 'FY2025',
        publishedDate: '2025-01-15',
        reviewStatus: 'curated',
        curatedBy: null,
        embeddingRef: 'seed-antibiogram',
        jurisdictionScope: 'institutional',
        supersededByVersion: null,
        content:
            'Local E. coli bloodstream: ~12% ESBL, ceftriaxone-S 84%, pip-tazo-S 88%, meropenem-S 99.5%. K. pneumoniae: ~9% ESBL, ~1% carbapenemase. P. aeruginosa: cefepime-S 86%, meropenem-S 82%, ceftolozane-tazobactam-S 96%. Use to inform empiric gram-negative coverage.',
        keywords: ['antibiogram', 'local', 'escherichia coli', 'klebsiella', 'pseudomonas', 'esbl', 'meropenem', 'cefepime', 'empiric'],
        subspecialties: ['clinical_microbiology', 'antimicrobial_stewardship']
    },
    {
        kind: 'primary_literature',
        title: 'Short-course vs Prolonged Therapy for Gram-Negative Bacteremia (RCT synthesis)',
        publisher: 'Primary Literature',
        version: '2021',
        publishedDate: '2021-06-01',
        reviewStatus: 'curated',
        curatedBy: null,
        embeddingRef: 'seed-duration',
        jurisdictionScope: 'global',
        supersededByVersion: null,
        content:
            'For uncomplicated gram-negative bacteremia with source control and clinical response, 7 days of therapy is noninferior to 14 days. Favor the shorter course when the patient is improving and the source is controlled.',
        keywords: ['duration', 'gram negative', 'bacteremia', 'short course', '7 days', 'source control', 'de-escalation'],
        subspecialties: ['antimicrobial_stewardship', 'general_id']
    },
    // A NON-curated source — must NEVER appear in retrieval/synthesis (Acceptance #7).
    {
        kind: 'primary_literature',
        title: 'Unreviewed preprint on novel agent (pending curation)',
        publisher: 'Preprint Server',
        version: '2025',
        publishedDate: '2025-05-01',
        reviewStatus: 'pending_review',
        curatedBy: null,
        embeddingRef: 'seed-pending',
        jurisdictionScope: 'global',
        supersededByVersion: null,
        content: 'Preliminary, unvetted claims about meropenem and esbl and tacrolimus and mrsa that must not influence synthesis until curated.',
        keywords: ['meropenem', 'esbl', 'tacrolimus', 'mrsa', 'preprint'],
        subspecialties: ['general_id']
    }
];

export function seedKBSources(): KBSource[] {
    const ts = nowIso();
    return SEED.map((s) => ({ ...s, id: newId('kb'), createdAt: ts, updatedAt: ts }));
}
