import type { IDLensFindings } from '../lib/types.ts';

// §11 ID-specific lenses surfaced on every synthesis. Presented as structured
// considerations derived from the submitted case data — not new medical claims.
const SECTIONS: { key: keyof IDLensFindings; label: string }[] = [
    { key: 'stewardship', label: 'Stewardship' },
    { key: 'resistanceAware', label: 'Resistance-aware' },
    { key: 'sourceControl', label: 'Source control' },
    { key: 'drugInteractions', label: 'Drug interactions' },
    { key: 'doseAdjustment', label: 'Dose adjustment' },
    { key: 'transplantTimeline', label: 'Transplant timeline' },
    { key: 'microInterpretation', label: 'Micro interpretation' }
];

export function IDLenses({ lenses }: { lenses: IDLensFindings }) {
    const active = SECTIONS.filter((s) => lenses[s.key]?.length);
    if (!active.length) return null;
    return (
        <div className="rounded-md border border-slate-200 bg-white p-4">
            <h3 className="text-sm font-semibold text-slate-700">ID reasoning lenses</h3>
            <p className="mb-2 text-[11px] text-slate-400">Structured considerations derived from the case data — confirm at the bedside.</p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {active.map((s) => (
                    <div key={s.key}>
                        <div className="text-xs font-semibold uppercase tracking-wide text-swarm-600">{s.label}</div>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-slate-600">
                            {lenses[s.key].map((line, i) => (
                                <li key={i} className={/high-stakes/i.test(line) ? 'font-semibold text-rose-700' : ''}>
                                    {line}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    );
}
