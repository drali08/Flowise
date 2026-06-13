// ─────────────────────────────────────────────────────────────────────────────
// DeidentificationService — deterministic stub (§6 step 2, §10.1).
//
// Strips names, MRNs, dates, locations, phones, emails, and other free-text
// identifiers BEFORE any colleague or model sees the case. This is the single
// most patient-safety-critical step. The real implementation will pair a
// clinical NER de-id model with this rule layer and a human review queue
// (// VALIDATE). The deterministic patterns here are intentionally aggressive:
// false positives (over-redaction) are safe; false negatives are not.
// ─────────────────────────────────────────────────────────────────────────────

import type { Case, HostContext, MicrobiologyResult, RedactedCase, RedactionReport } from '../domain/types.ts';
import type { DeidentificationService } from './interfaces.ts';
import { newId, nowIso } from '../domain/util.ts';

interface Rule {
    category: string;
    re: RegExp;
    replacement: string;
}

// Order matters — more specific patterns first.
const RULES: Rule[] = [
    { category: 'mrn', re: /\b(?:MRN|mrn|medical record(?: number)?)\s*[:#]?\s*[A-Za-z0-9-]+/g, replacement: '[MRN]' },
    { category: 'email', re: /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/g, replacement: '[EMAIL]' },
    { category: 'phone', re: /\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g, replacement: '[PHONE]' },
    { category: 'ssn', re: /\b\d{3}-\d{2}-\d{4}\b/g, replacement: '[ID]' },
    // Dates: ISO, slashed, and "Month DD, YYYY"
    { category: 'date', re: /\b\d{4}-\d{2}-\d{2}\b/g, replacement: '[DATE]' },
    { category: 'date', re: /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/g, replacement: '[DATE]' },
    {
        category: 'date',
        re: /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}(?:st|nd|rd|th)?,?\s*\d{0,4}\b/gi,
        replacement: '[DATE]'
    },
    // Explicit name lead-ins: "Mr./Mrs./Ms./Dr. Smith", "patient John Doe"
    { category: 'name', re: /\b(?:Mr|Mrs|Ms|Dr|Prof)\.?\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?/g, replacement: '[NAME]' },
    {
        category: 'name',
        re: /\b(?:patient|pt\.?|name(?:d)?)\s+(?:is\s+)?[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+/g,
        replacement: 'patient [NAME]'
    },
    // General personal-name run: two+ capitalized words, optional middle initial
    // ("John Q. Patient"). Deliberately aggressive — over-redaction is safe. The
    // allowlist below spares clinical multi-word terms; organism binomials are
    // safe automatically (lowercase species won't match this pattern).
    { category: 'name', re: /\b[A-Z][a-z]+(?:\s+[A-Z]\.?)?(?:\s+[A-Z][a-z]+)+\b/g, replacement: '[NAME]' },
    // Locations: "in Springfield", "at Mercy Hospital", room numbers
    { category: 'location', re: /\broom\s*[:#]?\s*[A-Za-z0-9-]+/gi, replacement: 'room [LOC]' },
    { category: 'location', re: /\b(?:at|from|in)\s+[A-Z][a-z]+\s+(?:Hospital|Clinic|Medical Center|Memorial)\b/g, replacement: 'at [FACILITY]' }
];

// Free-text fields that pass through the rule layer.
function scrub(text: string | null, report: RedactionReport, field: string): string | null {
    if (text == null) return text;
    let out = text;
    for (const rule of RULES) {
        out = out.replace(rule.re, (m) => {
            // Spare allowlisted clinical multi-word terms from name redaction.
            if (rule.category === 'name' && isLikelyClinicalTerm(m.trim())) return m;
            report.redactedSpans.push({ field, category: rule.category, replacement: rule.replacement });
            return rule.replacement;
        });
    }
    return out;
}

function scrubArray(arr: string[], report: RedactionReport, field: string): string[] {
    return arr.map((s, i) => scrub(s, report, `${field}[${i}]`) ?? '');
}

function scrubHost(h: HostContext, report: RedactionReport): HostContext {
    return {
        ...h,
        relevantComorbidities: scrubArray(h.relevantComorbidities, report, 'hostContext.relevantComorbidities'),
        renalFunction: scrub(h.renalFunction, report, 'hostContext.renalFunction'),
        hepaticFunction: scrub(h.hepaticFunction, report, 'hostContext.hepaticFunction'),
        allergies: scrubArray(h.allergies, report, 'hostContext.allergies'),
        devicesHardware: scrubArray(h.devicesHardware, report, 'hostContext.devicesHardware'),
        transplant: h.transplant
            ? {
                  ...h.transplant,
                  netImmunosuppression: scrub(h.transplant.netImmunosuppression, report, 'hostContext.transplant.netImmunosuppression'),
                  prophylaxis: scrubArray(h.transplant.prophylaxis, report, 'hostContext.transplant.prophylaxis')
              }
            : h.transplant
    };
}

function scrubMicro(m: MicrobiologyResult[], report: RedactionReport): MicrobiologyResult[] {
    return m.map((r, i) => ({
        ...r,
        specimenType: scrub(r.specimenType, report, `microbiology[${i}].specimenType`) ?? '',
        organism: scrub(r.organism, report, `microbiology[${i}].organism`),
        gramStain: scrub(r.gramStain, report, `microbiology[${i}].gramStain`),
        resistanceMechanism: scrub(r.resistanceMechanism, report, `microbiology[${i}].resistanceMechanism`)
    }));
}

export class StubDeidentificationService implements DeidentificationService {
    redact(c: Case): Promise<RedactedCase> {
        const report: RedactionReport = { redactedSpans: [], audited: false, residualRiskFlags: [] };
        const ts = nowIso();

        const redacted: RedactedCase = {
            id: newId('redacted'),
            createdAt: ts,
            updatedAt: ts,
            caseId: c.id,
            caseType: c.caseType,
            title: scrub(c.title, report, 'title') ?? '',
            clinicalQuestion: scrubArray(c.clinicalQuestion, report, 'clinicalQuestion'),
            hostContext: scrubHost(c.hostContext, report),
            syndrome: scrub(c.syndrome, report, 'syndrome'),
            suspectedSource: scrub(c.suspectedSource, report, 'suspectedSource'),
            microbiology: scrubMicro(c.microbiology, report),
            priorAntimicrobials: scrubArray(c.priorAntimicrobials, report, 'priorAntimicrobials'),
            imagingLabsSummary: scrub(c.imagingLabsSummary, report, 'imagingLabsSummary'),
            urgency: c.urgency,
            redactionReport: report
        };

        // Residual-risk heuristic: any surviving Capitalized multi-word token that
        // is not a known clinical term is flagged for human review (// VALIDATE).
        const survivor = JSON.stringify({ ...redacted, redactionReport: undefined });
        const capRuns = survivor.match(/\b[A-Z][a-z]+\s+[A-Z][a-z]+\b/g) ?? [];
        for (const run of capRuns) {
            if (!isLikelyClinicalTerm(run)) report.residualRiskFlags.push(`Possible residual identifier: "${run}"`);
        }
        report.audited = report.residualRiskFlags.length === 0;

        return Promise.resolve(redacted);
    }

    auditNoIdentifiers(payload: unknown, knownIdentifiers: string[]): { clean: boolean; leaks: string[] } {
        const hay = JSON.stringify(payload).toLowerCase();
        const leaks = knownIdentifiers
            .filter((id) => id.trim().length >= 3)
            .filter((id) => hay.includes(id.toLowerCase()));
        return { clean: leaks.length === 0, leaks };
    }
}

const CLINICAL_ALLOWLIST = [
    'Staphylococcus aureus',
    'Escherichia coli',
    'Klebsiella pneumoniae',
    'Pseudomonas aeruginosa',
    'Candida albicans',
    'Aspergillus fumigatus',
    'Enterococcus faecium',
    'Clostridioides difficile',
    'Mycobacterium tuberculosis',
    'Gram Positive',
    'Gram Negative',
    'Blood Culture',
    'Solid Organ',
    'Bone Marrow'
];

function isLikelyClinicalTerm(run: string): boolean {
    return CLINICAL_ALLOWLIST.some((t) => t.toLowerCase() === run.toLowerCase());
}
