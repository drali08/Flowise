import { useEffect, useState, useCallback } from 'react';
import { engine, type ColleagueView } from '../lib/engine.ts';
import type { CaseBundle } from '../lib/types.ts';
import { SwarmInputBox } from '../components/SwarmInputBox.tsx';
import { ContributionList } from '../components/ContributionList.tsx';

const OUTCOMES = ['resolved', 'improved', 'unchanged', 'worsened', 'unknown'] as const;

export function CaseDetailScreen({ caseId, onBack }: { caseId: string; onBack: () => void }) {
    const [bundle, setBundle] = useState<CaseBundle | null>(null);
    const [sourceTitles, setSourceTitles] = useState<Record<string, string>>({});
    const [colleagues, setColleagues] = useState<ColleagueView[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const [activeColleague, setActiveColleague] = useState('');
    const [body, setBody] = useState('');
    const [dissent, setDissent] = useState(false);

    const refresh = useCallback(async () => {
        const b = (await engine.getCaseBundle(caseId)) as unknown as CaseBundle;
        setBundle(b);
    }, [caseId]);

    useEffect(() => {
        refresh();
        engine.kbSources().then((rows) => setSourceTitles(Object.fromEntries(rows.map((r) => [r.id, `${r.title} (${r.version})`]))));
        engine.listColleagues().then((c) => {
            setColleagues(c);
            if (c.length) setActiveColleague(c[0].id);
        });
    }, [caseId, refresh]);

    const run = async (fn: () => Promise<unknown>) => {
        setError(null);
        setBusy(true);
        try {
            await fn();
            await refresh();
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
        }
    };

    if (!bundle) return <p className="text-sm text-slate-400">Loading…</p>;
    const c = bundle.case;
    const status = c.status;
    const canContribute = status === 'collecting';
    const canSynthesize = status === 'collecting' || status === 'in_revision';
    const canValidate = status === 'delivered';
    const canAccept = status === 'validated';
    const canOutcome = status === 'awaiting_outcome';

    return (
        <div className="space-y-4">
            <button onClick={onBack} className="text-xs text-swarm-600">‹ All cases</button>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h2 className="text-base font-semibold text-slate-800">{c.title}</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                    {c.caseType.replace(/_/g, ' ')} · {c.urgency} · <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono">{status}</span> · routed to {c.routedTo.length}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                    {canSynthesize && <Btn label={bundle.synthesis ? 'Re-synthesize' : 'Synthesize'} onClick={() => run(() => (bundle.synthesis && status === 'in_revision' ? engine.resynthesize(caseId) : engine.synthesize(caseId)))} busy={busy} primary />}
                    {status === 'delivered' && <Btn label="Re-synthesize" onClick={() => run(() => engine.resynthesize(caseId))} busy={busy} />}
                    {canValidate && <Btn label="Validate (sign off)" onClick={() => run(() => engine.validate(caseId))} busy={busy} />}
                    {canAccept && <Btn label="Accept for use" onClick={() => run(() => engine.accept(caseId))} busy={busy} />}
                </div>
                {canAccept && <p className="mt-2 text-[11px] text-amber-700">Accepting acknowledges this for clinical use only — it is not validation and not closure. You remain fully accountable.</p>}
            </div>

            {error && <div className="rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}

            {bundle.synthesis ? (
                <SwarmInputBox synthesis={bundle.synthesis} sourceTitles={sourceTitles} />
            ) : (
                <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-sm text-slate-400">No synthesis yet. Add colleague inputs (optional) and tap Synthesize — even with zero inputs you get a KB-grounded draft.</p>
            )}

            <section>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Colleague inputs</h3>
                <ContributionList contributions={bundle.contributions} onEndorse={canContribute ? (id) => run(() => engine.endorse(id, colleagues.find((x) => x.id !== bundle.contributions.find((c) => c.id === id)?.colleagueId)?.id ?? activeColleague)) : undefined} />
            </section>

            {canContribute && (
                <section className="rounded-lg border border-slate-200 bg-white p-4">
                    <h3 className="mb-2 text-sm font-semibold text-slate-700">Log a colleague input</h3>
                    <select value={activeColleague} onChange={(e) => setActiveColleague(e.target.value)} className="mb-2 w-full rounded border border-slate-300 px-2 py-1.5 text-sm">
                        {colleagues.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.displayName} — {c.subspecialties.join(', ')}
                            </option>
                        ))}
                    </select>
                    <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} placeholder="Their reasoning, with any evidence…" className="w-full rounded border border-slate-300 p-2 text-sm" />
                    <label className="mt-2 flex items-center gap-2 text-xs text-slate-600">
                        <input type="checkbox" checked={dissent} onChange={(e) => setDissent(e.target.checked)} /> High-stakes strong dissent
                    </label>
                    <Btn
                        label="Add input"
                        busy={busy}
                        primary
                        onClick={() =>
                            run(async () => {
                                if (!body.trim()) throw new Error('Input text required');
                                await engine.addContribution(caseId, activeColleague, body, { isStrongDissent: dissent, dissentStakes: dissent ? 'high' : null });
                                setBody('');
                                setDissent(false);
                            })
                        }
                    />
                </section>
            )}

            {canOutcome && <OutcomeForm caseId={caseId} onFiled={() => run(async () => undefined)} run={run} />}

            {bundle.outcome && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                    <strong>Outcome:</strong> {bundle.outcome.outcome} — {bundle.outcome.standardizedText}
                </div>
            )}
        </div>
    );
}

function OutcomeForm({ caseId, run }: { caseId: string; onFiled: () => void; run: (fn: () => Promise<unknown>) => Promise<void> }) {
    const [outcome, setOutcome] = useState<(typeof OUTCOMES)[number]>('resolved');
    const [options, setOptions] = useState<{ id: string; text: string }[]>([]);
    const [chosen, setChosen] = useState('');

    useEffect(() => {
        engine.outcomeOptions(caseId, outcome).then((o) => {
            setOptions(o);
            setChosen(o[0]?.id ?? '');
        });
    }, [caseId, outcome]);

    return (
        <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h3 className="mb-2 text-sm font-semibold text-slate-700">File outcome (closes the case)</h3>
            <select value={outcome} onChange={(e) => setOutcome(e.target.value as (typeof OUTCOMES)[number])} className="mb-2 w-full rounded border border-slate-300 px-2 py-1.5 text-sm">
                {OUTCOMES.map((o) => (
                    <option key={o} value={o}>
                        {o}
                    </option>
                ))}
            </select>
            <div className="space-y-1">
                {options.map((o) => (
                    <label key={o.id} className="flex items-start gap-2 text-xs text-slate-600">
                        <input type="radio" name="stdout" checked={chosen === o.id} onChange={() => setChosen(o.id)} className="mt-0.5" />
                        {o.text}
                    </label>
                ))}
            </div>
            <Btn
                label="File outcome"
                primary
                onClick={() =>
                    run(async () => {
                        const opt = options.find((o) => o.id === chosen);
                        if (!opt) throw new Error('Choose a standardized statement');
                        await engine.fileOutcome(caseId, outcome, opt.id, opt.text);
                    })
                }
            />
        </section>
    );
}

function Btn({ label, onClick, busy, primary }: { label: string; onClick: () => void; busy?: boolean; primary?: boolean }) {
    return (
        <button
            disabled={busy}
            onClick={onClick}
            className={`rounded px-3 py-1.5 text-xs font-medium disabled:opacity-50 ${primary ? 'bg-swarm-600 text-white hover:bg-swarm-700' : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}
        >
            {label}
        </button>
    );
}
