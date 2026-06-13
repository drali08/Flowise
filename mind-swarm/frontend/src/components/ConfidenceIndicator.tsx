import type { ConfidenceBreakdown } from '../lib/types.ts';

// 0–100 confidence SIGNAL (§7.2.4) — explicitly not a probability of clinical
// correctness. The breakdown is shown for explainability.
export function ConfidenceIndicator({ score, breakdown }: { score: number; breakdown: ConfidenceBreakdown }) {
    const band = score >= 70 ? 'bg-emerald-500' : score >= 45 ? 'bg-amber-500' : 'bg-rose-500';
    const rows: [string, number][] = [
        ['Colleague agreement', breakdown.colleagueAgreement],
        ['Evidence strength', breakdown.evidenceStrength],
        ['Guideline support', breakdown.guidelineSupport],
        ['Validated-case similarity', breakdown.validatedCaseSimilarity]
    ];
    return (
        <div className="rounded-md border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700">Confidence signal</span>
                <span className="text-lg font-bold tabular-nums">{score}/100</span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className={`h-full ${band}`} style={{ width: `${score}%` }} />
            </div>
            <ul className="mt-3 space-y-1">
                {rows.map(([label, v]) => (
                    <li key={label} className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="w-44">{label}</span>
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full bg-swarm-400" style={{ width: `${Math.round(v * 100)}%`, background: '#7aa0f5' }} />
                        </div>
                        <span className="w-8 text-right tabular-nums">{Math.round(v * 100)}</span>
                    </li>
                ))}
            </ul>
            <p className="mt-2 text-[11px] italic text-slate-400">{breakdown.note}</p>
        </div>
    );
}
