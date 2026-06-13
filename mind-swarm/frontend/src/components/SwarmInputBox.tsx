import type { Synthesis } from '../lib/types.ts';
import { ConfidenceIndicator } from './ConfidenceIndicator.tsx';
import { IDLenses } from './IDLenses.tsx';
import { Disclaimer } from './Disclaimer.tsx';

// The "AI Generated Swarm Input" box (§7.4.1) — visually distinct, carrying:
// one recommendation + confidence + cited KB sources + currency warning (if any)
// + dissent flag (if any) + the decision-support disclaimer.
export function SwarmInputBox({ synthesis, sourceTitles }: { synthesis: Synthesis; sourceTitles: Record<string, string> }) {
    const validated = !!synthesis.validatedBy;
    return (
        <section className="overflow-hidden rounded-xl border-2 border-swarm-500 bg-swarm-50 shadow-sm">
            <header className="flex items-center justify-between bg-swarm-500 px-4 py-2 text-white">
                <h2 className="text-sm font-bold tracking-wide">AI Generated Swarm Input</h2>
                <div className="flex items-center gap-2 text-xs">
                    <span className="rounded-full bg-white/20 px-2 py-0.5">{synthesis.label}</span>
                    <span className="rounded-full bg-white/20 px-2 py-0.5">v{synthesis.version}</span>
                    {validated ? <span className="rounded-full bg-emerald-400/90 px-2 py-0.5 font-semibold">validated ✓</span> : null}
                </div>
            </header>

            <div className="space-y-3 p-4">
                {synthesis.guidelineCurrencyWarning ? (
                    <div className="rounded-md border border-orange-300 bg-orange-50 px-3 py-2 text-xs text-orange-800">⏳ {synthesis.guidelineCurrencyWarning}</div>
                ) : null}

                {synthesis.dissentFlag ? (
                    <div className="rounded-md border border-rose-300 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-800">{synthesis.dissentFlag.text}</div>
                ) : null}

                <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_280px]">
                    <div className="rounded-md border border-slate-200 bg-white p-4">
                        <h3 className="mb-1 text-sm font-semibold text-slate-700">Recommendation</h3>
                        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800">{synthesis.recommendation}</pre>
                    </div>
                    <ConfidenceIndicator score={synthesis.confidenceScore} breakdown={synthesis.confidenceBreakdown} />
                </div>

                {synthesis.interInputConflicts.length ? (
                    <div className="rounded-md border border-amber-200 bg-amber-50 p-3">
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-amber-700">Inter-input conflicts</h3>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-amber-900">
                            {synthesis.interInputConflicts.map((c, i) => (
                                <li key={i}>{c}</li>
                            ))}
                        </ul>
                    </div>
                ) : null}

                <IDLenses lenses={synthesis.idLenses} />

                <div className="rounded-md border border-slate-200 bg-white p-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Cited KB sources</h3>
                    <ul className="mt-1 space-y-1 text-xs text-slate-600">
                        {synthesis.kbSourcesUsed.length ? (
                            synthesis.kbSourcesUsed.map((ref) => (
                                <li key={ref.sourceId}>
                                    • {sourceTitles[ref.sourceId] ?? ref.sourceId}
                                    {ref.locator ? ` — ${ref.locator}` : ''}
                                </li>
                            ))
                        ) : (
                            <li className="italic text-slate-400">No KB sources cited (grounded in colleague inputs only).</li>
                        )}
                    </ul>
                </div>

                <Disclaimer compact />
            </div>
        </section>
    );
}
