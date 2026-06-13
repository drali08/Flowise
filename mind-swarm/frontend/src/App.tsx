import { useEffect, useState } from 'react';
import { api } from './lib/api.ts';
import type { CaseBundle } from './lib/types.ts';
import { SwarmInputBox } from './components/SwarmInputBox.tsx';
import { ContributionList } from './components/ContributionList.tsx';
import { Disclaimer } from './components/Disclaimer.tsx';

// Single-page operator console. There is no auth in this build (invitation-only,
// closed network — auth is added with the real backend), so identities are
// entered directly. Paste the demo ids the backend prints on startup.
export function App() {
    const [ids, setIds] = useState({ caseId: '', ownerId: '', validatorId: '', colleagueId: '' });
    const [bundle, setBundle] = useState<CaseBundle | null>(null);
    const [sourceTitles, setSourceTitles] = useState<Record<string, string>>({});
    const [error, setError] = useState<string | null>(null);
    const [contribBody, setContribBody] = useState('');
    const [highStakes, setHighStakes] = useState(false);

    useEffect(() => {
        api.kbSources()
            .then((rows) => setSourceTitles(Object.fromEntries(rows.map((r) => [r.id, `${r.title} (${r.version})`]))))
            .catch(() => undefined);
    }, []);

    const run = async (fn: () => Promise<unknown>) => {
        setError(null);
        try {
            await fn();
            if (ids.caseId) setBundle(await api.getCase(ids.caseId));
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    };

    const load = () => run(async () => undefined);

    return (
        <div className="mx-auto max-w-5xl p-6">
            <header className="mb-4">
                <h1 className="text-2xl font-bold text-slate-800">
                    Mind Swarm <span className="font-normal text-slate-400">· Infectious Diseases Edition</span>
                </h1>
                <p className="text-sm text-slate-500">Closed, invitation-only clinical reasoning & knowledge synthesis. No payments. De-identified cases only.</p>
            </header>

            <div className="mb-4">
                <Disclaimer />
            </div>

            <section className="mb-6 rounded-lg border border-slate-200 bg-white p-4">
                <h2 className="mb-2 text-sm font-semibold text-slate-700">Session identities (closed network — paste demo ids from backend startup log)</h2>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                    {(['caseId', 'ownerId', 'validatorId', 'colleagueId'] as const).map((k) => (
                        <label key={k} className="text-xs text-slate-500">
                            {k}
                            <input
                                value={ids[k]}
                                onChange={(e) => setIds({ ...ids, [k]: e.target.value })}
                                className="mt-0.5 w-full rounded border border-slate-300 px-2 py-1 font-mono text-xs text-slate-700"
                                placeholder={k}
                            />
                        </label>
                    ))}
                </div>
                <button onClick={load} className="mt-3 rounded bg-swarm-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-swarm-700">
                    Load case
                </button>
            </section>

            {error ? <div className="mb-4 rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div> : null}

            {bundle ? (
                <div className="space-y-6">
                    <section className="rounded-lg border border-slate-200 bg-white p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-semibold text-slate-800">{bundle.case.title}</h2>
                                <p className="text-xs text-slate-500">
                                    {bundle.case.caseType} · {bundle.case.urgency} ·{' '}
                                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono">{bundle.case.status}</span> · routed to {bundle.case.routedTo.length} colleague(s)
                                </p>
                            </div>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                            <Action label="Synthesize" onClick={() => run(() => api.synthesize(bundle.case.id))} />
                            <Action label="Re-synthesize" onClick={() => run(() => api.resynthesize(bundle.case.id))} />
                            <Action label="Validate (validator)" onClick={() => run(() => api.validate(bundle.case.id, ids.validatorId))} />
                            <Action label="Accept for use (owner)" onClick={() => run(() => api.accept(bundle.case.id, ids.ownerId))} />
                            <Action
                                label="File outcome: resolved"
                                onClick={() =>
                                    run(async () => {
                                        const opts = await api.outcomeOptions(bundle.case.id, 'resolved');
                                        await api.fileOutcome(bundle.case.id, { ownerId: ids.ownerId, outcome: 'resolved', standardizedTextId: opts[0].id, standardizedText: opts[0].text });
                                    })
                                }
                            />
                        </div>
                    </section>

                    {bundle.synthesis ? <SwarmInputBox synthesis={bundle.synthesis} sourceTitles={sourceTitles} /> : <p className="text-sm italic text-slate-400">No synthesis yet — add inputs and synthesize.</p>}

                    <section>
                        <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">Colleague inputs</h2>
                        <ContributionList contributions={bundle.contributions} onEndorse={(id) => run(() => api.endorse(id, ids.colleagueId))} />
                    </section>

                    <section className="rounded-lg border border-slate-200 bg-white p-4">
                        <h2 className="mb-2 text-sm font-semibold text-slate-700">Add colleague input (as colleagueId)</h2>
                        <textarea
                            value={contribBody}
                            onChange={(e) => setContribBody(e.target.value)}
                            rows={3}
                            className="w-full rounded border border-slate-300 p-2 text-sm"
                            placeholder="Your reasoning, with evidence…"
                        />
                        <label className="mt-2 flex items-center gap-2 text-xs text-slate-600">
                            <input type="checkbox" checked={highStakes} onChange={(e) => setHighStakes(e.target.checked)} />
                            High-stakes strong dissent
                        </label>
                        <button
                            onClick={() =>
                                run(async () => {
                                    await api.addContribution(bundle.case.id, {
                                        colleagueId: ids.colleagueId,
                                        body: contribBody,
                                        isStrongDissent: highStakes,
                                        dissentStakes: highStakes ? 'high' : null
                                    });
                                    setContribBody('');
                                    setHighStakes(false);
                                })
                            }
                            className="mt-2 rounded bg-swarm-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-swarm-700"
                        >
                            Submit input
                        </button>
                    </section>

                    {bundle.outcome ? (
                        <section className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                            <strong>Outcome filed:</strong> {bundle.outcome.outcome} — {bundle.outcome.standardizedText}
                        </section>
                    ) : null}
                </div>
            ) : null}
        </div>
    );
}

function Action({ label, onClick }: { label: string; onClick: () => void }) {
    return (
        <button onClick={onClick} className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
            {label}
        </button>
    );
}
