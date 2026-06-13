import { useState } from 'react';
import { engine } from '../lib/engine.ts';

type CaseType =
    | 'diagnostic_dilemma'
    | 'antimicrobial_selection'
    | 'stewardship_deescalation'
    | 'micro_result_interpretation'
    | 'transplant_id_consult'
    | 'opat_planning'
    | 'duration_of_therapy'
    | 'source_control_question'
    | 'infection_prevention_query'
    | 'outbreak_cluster';

const CASE_TYPES: CaseType[] = [
    'diagnostic_dilemma',
    'antimicrobial_selection',
    'stewardship_deescalation',
    'micro_result_interpretation',
    'transplant_id_consult',
    'opat_planning',
    'duration_of_therapy',
    'source_control_question',
    'infection_prevention_query',
    'outbreak_cluster',
];

type Interpretation = 'S' | 'I' | 'R' | 'unknown';

interface Susceptibility {
    agent: string;
    mic: string | null;
    interpretation: Interpretation;
}

interface MicrobiologyResult {
    specimenType: string;
    organism: string | null;
    gramStain: string | null;
    susceptibilities: Susceptibility[];
    resistanceMechanism: string | null;
    isLikelyContaminant: boolean | null;
}

const splitLines = (s: string): string[] =>
    s
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean);

const splitCommas = (s: string): string[] =>
    s
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);

const nullable = (s: string): string | null => (s.trim() ? s.trim() : null);

function parseSusceptibilities(text: string): Susceptibility[] {
    return splitLines(text).map((line) => {
        const parts = line.split(/\s+/);
        const agent = parts[0] ?? '';
        const raw = (parts[1] ?? '').toUpperCase();
        const interpretation: Interpretation = raw === 'S' || raw === 'I' || raw === 'R' ? (raw as Interpretation) : 'unknown';
        return { agent, mic: null, interpretation };
    });
}

export function NewCaseScreen({ onCreated, onCancel }: { onCreated: (id: string) => void; onCancel: () => void }) {
    const [title, setTitle] = useState('');
    const [caseType, setCaseType] = useState<CaseType>('diagnostic_dilemma');
    const [urgency, setUrgency] = useState<'standard' | 'urgent'>('standard');
    const [clinicalQuestion, setClinicalQuestion] = useState('');

    const [immuneStatus, setImmuneStatus] = useState<'immunocompetent' | 'immunocompromised' | 'unknown'>('immunocompetent');
    const [comorbidities, setComorbidities] = useState('');
    const [renalFunction, setRenalFunction] = useState('');
    const [hepaticFunction, setHepaticFunction] = useState('');
    const [allergies, setAllergies] = useState('');
    const [devicesHardware, setDevicesHardware] = useState('');

    const [syndrome, setSyndrome] = useState('');
    const [suspectedSource, setSuspectedSource] = useState('');
    const [priorAntimicrobials, setPriorAntimicrobials] = useState('');
    const [imagingLabsSummary, setImagingLabsSummary] = useState('');

    const [showMicro, setShowMicro] = useState(false);
    const [specimenType, setSpecimenType] = useState('');
    const [organism, setOrganism] = useState('');
    const [gramStain, setGramStain] = useState('');
    const [resistanceMechanism, setResistanceMechanism] = useState('');
    const [susceptibilitiesText, setSusceptibilitiesText] = useState('');
    const [contaminant, setContaminant] = useState<'unknown' | 'pathogen' | 'contaminant'>('unknown');

    const [kbConsent, setKbConsent] = useState(true);
    const [kbOptOut, setKbOptOut] = useState(false);

    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const submit = async () => {
        setError(null);
        const questions = splitLines(clinicalQuestion);
        if (!title.trim()) {
            setError('A title is required.');
            return;
        }
        if (questions.length === 0) {
            setError('At least one clinical question is required.');
            return;
        }

        const isContaminant = contaminant === 'unknown' ? null : contaminant === 'contaminant';
        const microbiology: MicrobiologyResult[] = organism.trim()
            ? [
                  {
                      specimenType: specimenType.trim(),
                      organism: nullable(organism),
                      gramStain: nullable(gramStain),
                      susceptibilities: parseSusceptibilities(susceptibilitiesText),
                      resistanceMechanism: nullable(resistanceMechanism),
                      isLikelyContaminant: isContaminant,
                  },
              ]
            : [];

        const input = {
            caseType,
            title: title.trim(),
            clinicalQuestion: questions,
            hostContext: {
                immuneStatus,
                transplant: null,
                relevantComorbidities: splitCommas(comorbidities),
                renalFunction: nullable(renalFunction),
                hepaticFunction: nullable(hepaticFunction),
                allergies: splitCommas(allergies),
                devicesHardware: splitCommas(devicesHardware),
            },
            syndrome: nullable(syndrome),
            suspectedSource: nullable(suspectedSource),
            microbiology,
            priorAntimicrobials: splitCommas(priorAntimicrobials),
            imagingLabsSummary: nullable(imagingLabsSummary),
            urgency,
            kbConsent,
            kbOptOut,
        };

        setBusy(true);
        try {
            const c = await engine.createCase(input);
            await engine.submitCase(c.id);
            onCreated(c.id);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
        }
    };

    const inputCls = 'w-full rounded border border-slate-300 px-2 py-1.5 text-sm';
    const labelCls = 'text-xs text-slate-500';

    return (
        <div className="space-y-4">
            <button onClick={onCancel} className="text-xs text-swarm-600">‹ Cancel</button>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h2 className="text-base font-semibold text-slate-800">New case</h2>
                <p className="mt-1 rounded border border-amber-200 bg-amber-50 px-2 py-1.5 text-[11px] text-amber-700">
                    Do NOT enter patient identifiers (names, MRNs, dates of birth, addresses). This app de-identifies cases, but you should still avoid entering any PHI.
                </p>
            </div>

            {error && <div className="rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}

            <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
                <div>
                    <label className={labelCls}>Title</label>
                    <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Short de-identified summary" className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Case type</label>
                    <select value={caseType} onChange={(e) => setCaseType(e.target.value as CaseType)} className={inputCls}>
                        {CASE_TYPES.map((t) => (
                            <option key={t} value={t}>
                                {t.replace(/_/g, ' ')}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className={labelCls}>Urgency</label>
                    <select value={urgency} onChange={(e) => setUrgency(e.target.value as 'standard' | 'urgent')} className={inputCls}>
                        <option value="standard">standard</option>
                        <option value="urgent">urgent</option>
                    </select>
                </div>
                <div>
                    <label className={labelCls}>Clinical questions (one per line)</label>
                    <textarea value={clinicalQuestion} onChange={(e) => setClinicalQuestion(e.target.value)} rows={3} placeholder="What is the most likely source?\nWhich agent and duration?" className="w-full rounded border border-slate-300 p-2 text-sm" />
                </div>
            </div>

            <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-slate-700">Host context</h3>
                <div>
                    <label className={labelCls}>Immune status</label>
                    <select value={immuneStatus} onChange={(e) => setImmuneStatus(e.target.value as typeof immuneStatus)} className={inputCls}>
                        <option value="immunocompetent">immunocompetent</option>
                        <option value="immunocompromised">immunocompromised</option>
                        <option value="unknown">unknown</option>
                    </select>
                </div>
                <div>
                    <label className={labelCls}>Relevant comorbidities (comma-separated)</label>
                    <input value={comorbidities} onChange={(e) => setComorbidities(e.target.value)} placeholder="diabetes, CKD" className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Renal function</label>
                    <input value={renalFunction} onChange={(e) => setRenalFunction(e.target.value)} placeholder="eGFR / CrCl" className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Hepatic function</label>
                    <input value={hepaticFunction} onChange={(e) => setHepaticFunction(e.target.value)} placeholder="Child-Pugh / LFTs" className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Allergies (comma-separated)</label>
                    <input value={allergies} onChange={(e) => setAllergies(e.target.value)} placeholder="penicillin, sulfa" className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Devices / hardware (comma-separated)</label>
                    <input value={devicesHardware} onChange={(e) => setDevicesHardware(e.target.value)} placeholder="CVC, prosthetic joint" className={inputCls} />
                </div>
            </div>

            <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-slate-700">Clinical picture</h3>
                <div>
                    <label className={labelCls}>Syndrome</label>
                    <input value={syndrome} onChange={(e) => setSyndrome(e.target.value)} placeholder="e.g. bacteremia, pneumonia" className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Suspected source</label>
                    <input value={suspectedSource} onChange={(e) => setSuspectedSource(e.target.value)} placeholder="e.g. line, urinary, intra-abdominal" className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Prior antimicrobials (comma-separated)</label>
                    <input value={priorAntimicrobials} onChange={(e) => setPriorAntimicrobials(e.target.value)} placeholder="ceftriaxone, vancomycin" className={inputCls} />
                </div>
                <div>
                    <label className={labelCls}>Imaging / labs summary</label>
                    <textarea value={imagingLabsSummary} onChange={(e) => setImagingLabsSummary(e.target.value)} rows={2} placeholder="Key results, de-identified" className="w-full rounded border border-slate-300 p-2 text-sm" />
                </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
                <button type="button" onClick={() => setShowMicro((v) => !v)} className="flex w-full items-center justify-between text-sm font-semibold text-slate-700">
                    <span>Microbiology (optional)</span>
                    <span className="text-xs text-slate-400">{showMicro ? '−' : '+'}</span>
                </button>
                {showMicro && (
                    <div className="mt-3 space-y-3">
                        <div>
                            <label className={labelCls}>Specimen type</label>
                            <input value={specimenType} onChange={(e) => setSpecimenType(e.target.value)} placeholder="blood, urine, CSF" className={inputCls} />
                        </div>
                        <div>
                            <label className={labelCls}>Organism (leave blank to omit microbiology)</label>
                            <input value={organism} onChange={(e) => setOrganism(e.target.value)} placeholder="e.g. E. coli" className={inputCls} />
                        </div>
                        <div>
                            <label className={labelCls}>Gram stain</label>
                            <input value={gramStain} onChange={(e) => setGramStain(e.target.value)} placeholder="GNR, GPC clusters" className={inputCls} />
                        </div>
                        <div>
                            <label className={labelCls}>Resistance mechanism</label>
                            <input value={resistanceMechanism} onChange={(e) => setResistanceMechanism(e.target.value)} placeholder="ESBL, KPC, MRSA, VRE" className={inputCls} />
                        </div>
                        <div>
                            <label className={labelCls}>Susceptibilities (one per line, e.g. "meropenem S")</label>
                            <textarea value={susceptibilitiesText} onChange={(e) => setSusceptibilitiesText(e.target.value)} rows={3} placeholder="meropenem S\nceftriaxone R" className="w-full rounded border border-slate-300 p-2 text-sm" />
                        </div>
                        <div>
                            <label className={labelCls}>Contaminant assessment</label>
                            <select value={contaminant} onChange={(e) => setContaminant(e.target.value as typeof contaminant)} className={inputCls}>
                                <option value="unknown">unknown</option>
                                <option value="pathogen">pathogen</option>
                                <option value="contaminant">contaminant</option>
                            </select>
                        </div>
                    </div>
                )}
            </div>

            <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-4">
                <label className="flex items-center gap-2 text-xs text-slate-600">
                    <input type="checkbox" checked={kbConsent} onChange={(e) => setKbConsent(e.target.checked)} /> Share to knowledge base after closure
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-600">
                    <input type="checkbox" checked={kbOptOut} onChange={(e) => setKbOptOut(e.target.checked)} /> Sensitive — opt out of KB
                </label>
            </div>

            <div className="flex gap-2">
                <button
                    disabled={busy}
                    onClick={submit}
                    className="rounded bg-swarm-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-swarm-700 disabled:opacity-50"
                >
                    {busy ? 'Submitting…' : 'Create & submit'}
                </button>
                <button onClick={onCancel} disabled={busy} className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                    Cancel
                </button>
            </div>
        </div>
    );
}
