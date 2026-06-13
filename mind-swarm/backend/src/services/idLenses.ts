// ─────────────────────────────────────────────────────────────────────────────
// IDLensService — deterministic stub (§11).
//
// Structured reasoning aids the synthesis MUST consider and surface. These are
// derived from the redacted case + colleague inputs (never invented medical
// claims): they flag *considerations* ("confirm source control", "azole↔CNI
// interaction") grounded in the structured data the clinicians supplied. High
// -stakes drug-interaction findings are what the dissent flag routing keys on.
// ─────────────────────────────────────────────────────────────────────────────

import type { Contribution, IDLensFindings, MicrobiologyResult, RedactedCase } from '../domain/types.ts';
import type { IDLensService } from './interfaces.ts';

// Agents that classically interact with calcineurin / mTOR inhibitors (transplant).
const AZOLES = /\b(voriconazole|posaconazole|isavuconazole|itraconazole|fluconazole|ketoconazole)\b/i;
const RIFAMYCINS = /\b(rifampin|rifampicin|rifabutin|rifapentine)\b/i;
const QT_PROLONGERS = /\b(fluoroquinolone|levofloxacin|moxifloxacin|azithromycin|clarithromycin)\b/i;
const CNI = /\b(tacrolimus|cyclosporin[e]?|sirolimus|everolimus|calcineurin|mtor)\b/i;

export class StubIDLensService implements IDLensService {
    analyze(args: { redacted: RedactedCase; contributions: Contribution[] }): IDLensFindings {
        const { redacted, contributions } = args;
        const host = redacted.hostContext;
        const corpus = [
            redacted.title,
            redacted.syndrome ?? '',
            redacted.suspectedSource ?? '',
            ...redacted.clinicalQuestion,
            ...redacted.priorAntimicrobials,
            host.transplant?.netImmunosuppression ?? '',
            host.transplant?.prophylaxis.join(' ') ?? '',
            ...contributions.map((c) => c.body)
        ].join(' ');

        const findings: IDLensFindings = {
            stewardship: [],
            resistanceAware: [],
            sourceControl: [],
            drugInteractions: [],
            doseAdjustment: [],
            transplantTimeline: [],
            microInterpretation: []
        };

        // ── Stewardship ──
        if (redacted.priorAntimicrobials.length > 0) {
            findings.stewardship.push(
                `Reassess spectrum: prior/active agents (${redacted.priorAntimicrobials.join(', ')}) — consider de-escalation and shortest effective duration once organism/susceptibilities allow.`
            );
        }
        findings.stewardship.push('Consider IV→PO switch criteria and AWaRe classification of the chosen agent.');
        if (host.allergies.some((a) => /penicillin|beta-?lactam/i.test(a))) {
            findings.stewardship.push('Penicillin/beta-lactam allergy recorded — consider allergy de-labeling assessment to widen safe options.');
        }

        // ── Resistance-aware ──
        for (const m of redacted.microbiology) {
            findings.resistanceAware.push(resistanceLine(m));
        }
        if (redacted.microbiology.length === 0) {
            findings.resistanceAware.push('No organism yet — keep empiric choice resistance-aware against local antibiogram pending cultures.');
        }

        // ── Source control ──
        if (host.devicesHardware.length > 0) {
            findings.sourceControl.push(
                `Devices/hardware present (${host.devicesHardware.join(', ')}) — explicitly evaluate need for removal/exchange; retained hardware is a classic missed source.`
            );
        }
        if (/abscess|collection|empyema|effusion|drainage|undrained/i.test(corpus)) {
            findings.sourceControl.push('Imaging/clinical signals of a drainable focus — confirm source control (drainage/debridement) is addressed.');
        }
        if (findings.sourceControl.length === 0) {
            findings.sourceControl.push('Confirm whether any drainable focus or removable device requires source control before relying on antimicrobials alone.');
        }

        // ── Drug interactions (transplant emphasis) ──
        const onCNI = CNI.test(corpus) || !!host.transplant;
        if (AZOLES.test(corpus) && onCNI) {
            findings.drugInteractions.push(
                'HIGH-STAKES: azole antifungal ↔ calcineurin/mTOR inhibitor — expect marked level elevation; pre-emptive dose reduction and level monitoring required.'
            );
        }
        if (RIFAMYCINS.test(corpus) && onCNI) {
            findings.drugInteractions.push('HIGH-STAKES: rifamycin ↔ calcineurin/mTOR inhibitor — strong induction risks sub-therapeutic immunosuppression and graft rejection.');
        }
        if (QT_PROLONGERS.test(corpus)) {
            findings.drugInteractions.push('Review additive QT-prolongation risk with the proposed agent; check baseline QTc and concomitant QT-prolongers.');
        }

        // ── Dose adjustment ──
        if (host.renalFunction) findings.doseAdjustment.push(`Renal function noted (${host.renalFunction}) — verify renal dose adjustment / avoid nephrotoxic combinations.`);
        if (host.hepaticFunction) findings.doseAdjustment.push(`Hepatic function noted (${host.hepaticFunction}) — verify hepatic dosing where relevant.`);

        // ── Transplant timeline ──
        if (host.transplant) {
            const t = host.transplant;
            findings.transplantTimeline.push(
                `${t.organType}, ${t.timeSinceTransplant} post-transplant — reason about net state of immunosuppression and timeline-typical opportunistic infections.`
            );
            findings.transplantTimeline.push(
                `Prophylaxis on board: ${t.prophylaxis.length ? t.prophylaxis.join(', ') : 'none recorded'} — reconcile against CMV/PJP/antifungal coverage and consider donor-derived infection.`
            );
            if (t.rejectionTreatmentRecent) findings.transplantTimeline.push('Recent rejection treatment intensifies immunosuppression — broaden opportunistic differential.');
        }

        // ── Micro interpretation ──
        for (const m of redacted.microbiology) {
            if (m.isLikelyContaminant === true) findings.microInterpretation.push(`${m.organism ?? 'Isolate'} from ${m.specimenType}: flagged as likely contaminant — weigh pretest probability before treating.`);
            else if (m.isLikelyContaminant === false) findings.microInterpretation.push(`${m.organism ?? 'Isolate'} from ${m.specimenType}: judged a true pathogen — treat as significant.`);
        }

        return findings;
    }
}

function resistanceLine(m: MicrobiologyResult): string {
    const parts: string[] = [];
    if (m.organism) parts.push(m.organism);
    if (m.resistanceMechanism) parts.push(`mechanism: ${m.resistanceMechanism}`);
    const resistant = m.susceptibilities.filter((s) => s.interpretation === 'R').map((s) => s.agent);
    const susceptible = m.susceptibilities.filter((s) => s.interpretation === 'S').map((s) => s.agent);
    if (resistant.length) parts.push(`resistant to ${resistant.join(', ')} (avoid these)`);
    if (susceptible.length) parts.push(`susceptible to ${susceptible.join(', ')}`);
    return parts.length ? parts.join(' — ') : `${m.specimenType}: susceptibilities pending`;
}
