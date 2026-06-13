import type { Contribution } from '../lib/types.ts';

// All individual colleague inputs in full, numbered input #1… (§7.4.2), each
// with evidence, disclosed conflicts, endorsements, and correction notes.
export function ContributionList({ contributions, onEndorse }: { contributions: Contribution[]; onEndorse?: (id: string) => void }) {
    if (!contributions.length) return <p className="text-sm italic text-slate-400">No colleague inputs yet — synthesis is KB-grounded.</p>;
    return (
        <div className="space-y-3">
            {contributions.map((c, i) => (
                <article key={c.id} className="rounded-md border border-slate-200 bg-white p-4">
                    <div className="mb-1 flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-slate-700">
                            input #{i + 1}
                            {c.isStrongDissent ? (
                                <span className={`ml-2 rounded px-1.5 py-0.5 text-[11px] ${c.dissentStakes === 'high' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-500'}`}>
                                    {c.dissentStakes === 'high' ? 'strong dissent (high-stakes)' : 'dissent (low-stakes)'}
                                </span>
                            ) : null}
                        </h3>
                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                            {c.peerEndorsements.length ? <span>👍 {c.peerEndorsements.length}</span> : null}
                            {onEndorse ? (
                                <button onClick={() => onEndorse(c.id)} className="rounded border border-slate-200 px-2 py-0.5 hover:bg-slate-50">
                                    endorse
                                </button>
                            ) : null}
                        </div>
                    </div>
                    <p className="whitespace-pre-wrap text-sm text-slate-700">{c.body}</p>

                    {c.evidence.length ? (
                        <div className="mt-2 text-xs text-slate-500">
                            <span className="font-semibold">Evidence:</span>
                            <ul className="list-disc pl-4">
                                {c.evidence.map((e, j) => (
                                    <li key={j}>{e.citation}</li>
                                ))}
                            </ul>
                        </div>
                    ) : null}

                    {c.conflictDisclosed ? <p className="mt-2 text-[11px] text-amber-700">Conflict disclosed: {c.conflictNote ?? 'see record'}</p> : null}

                    {c.correctionNotes.length ? (
                        <div className="mt-2 rounded border border-slate-200 bg-slate-50 p-2 text-xs">
                            <span className="font-semibold text-slate-600">Correction notes</span>
                            <ul className="list-disc pl-4 text-slate-600">
                                {c.correctionNotes.map((n) => (
                                    <li key={n.id}>{n.text}</li>
                                ))}
                            </ul>
                        </div>
                    ) : null}
                </article>
            ))}
        </div>
    );
}
