import { useEffect, useState } from 'react';
import { engine } from '../lib/engine.ts';

// Shape of a case as returned by engine.listCases() (subset used here).
interface Case {
    id: string;
    title: string;
    caseType: string;
    status: string;
    urgency: string;
    routedTo: string[];
    createdAt: string;
}

function statusClass(status: string): string {
    switch (status) {
        case 'closed':
        case 'validated':
        case 'accepted':
            return 'bg-emerald-100 text-emerald-700';
        case 'collecting':
        case 'synthesizing':
        case 'seed_synthesis':
        case 'delivered':
        case 'awaiting_outcome':
        case 'in_revision':
            return 'bg-amber-100 text-amber-700';
        case 'corrected':
            return 'bg-rose-100 text-rose-700';
        default:
            return 'bg-slate-100 text-slate-600';
    }
}

export function CasesScreen({ onOpen, onNew }: { onOpen: (id: string) => void; onNew: () => void }) {
    const [cases, setCases] = useState<Case[] | null>(null);

    useEffect(() => {
        engine.listCases().then(setCases);
    }, []);

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-800">Cases</h2>
                <button onClick={onNew} className="rounded bg-swarm-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-swarm-700">
                    + New case
                </button>
            </div>

            {cases === null ? (
                <p className="text-sm text-slate-400">Loading…</p>
            ) : cases.length === 0 ? (
                <div className="rounded-lg border border-slate-200 bg-white p-4 text-center">
                    <p className="text-sm font-medium text-slate-700">No cases yet</p>
                    <p className="mt-1 text-xs text-slate-500">Start your first de-identified case to consult the swarm. No patient identifiers — ever.</p>
                    <button onClick={onNew} className="mt-3 rounded bg-swarm-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-swarm-700">
                        + New case
                    </button>
                </div>
            ) : (
                <ul className="space-y-2">
                    {cases.map((c) => (
                        <li key={c.id}>
                            <button onClick={() => onOpen(c.id)} className="w-full rounded-lg border border-slate-200 bg-white p-4 text-left hover:border-slate-300 hover:bg-slate-50">
                                <div className="flex items-start justify-between gap-2">
                                    <h3 className="text-sm font-semibold text-slate-800">{c.title}</h3>
                                    <span className="shrink-0 text-[11px] text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                                </div>
                                <p className="mt-0.5 text-xs text-slate-500">{c.caseType.replace(/_/g, ' ')}</p>
                                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                                    <span className={`rounded px-1.5 py-0.5 ${statusClass(c.status)}`}>{c.status.replace(/_/g, ' ')}</span>
                                    <span className={`rounded px-1.5 py-0.5 ${c.urgency === 'urgent' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>{c.urgency}</span>
                                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-500">routed to {c.routedTo.length}</span>
                                </div>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
