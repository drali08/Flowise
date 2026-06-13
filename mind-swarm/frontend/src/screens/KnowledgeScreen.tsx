import { useEffect, useState, useMemo } from 'react';
import { engine } from '../lib/engine.ts';

type KBKind = 'society_guideline' | 'reference_text' | 'primary_literature' | 'local_antibiogram' | 'validated_case';
type ReviewStatus = 'curated' | 'pending_review' | 'retired';

interface KBSource {
    id: string;
    kind: KBKind;
    title: string;
    publisher: string;
    version: string;
    publishedDate: string | null;
    reviewStatus: ReviewStatus;
    jurisdictionScope: string | null;
    subspecialties: string[];
    supersededByVersion: string | null;
}

interface KBAnalytics {
    totalSources: number;
    byKind: Record<string, number>;
    byStatus: Record<string, number>;
    validatedCases: number;
    correctedCases: number;
    outcomeDistribution: Record<string, number>;
}

const STATUS_FILTERS = ['all', 'curated', 'pending_review', 'retired'] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

const STATUS_PILL: Record<ReviewStatus, string> = {
    curated: 'bg-emerald-100 text-emerald-700',
    pending_review: 'bg-amber-100 text-amber-700',
    retired: 'bg-slate-100 text-slate-600',
};

const humanize = (s: string) => s.replace(/_/g, ' ');

export function KnowledgeScreen() {
    const [sources, setSources] = useState<KBSource[]>([]);
    const [analytics, setAnalytics] = useState<KBAnalytics | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [query, setQuery] = useState('');

    useEffect(() => {
        engine
            .kbSources()
            .then((rows) => setSources(rows as unknown as KBSource[]))
            .catch((e) => setError(e instanceof Error ? e.message : String(e)));
        engine
            .kbAnalytics()
            .then((a) => setAnalytics(a as unknown as KBAnalytics))
            .catch((e) => setError(e instanceof Error ? e.message : String(e)));
    }, []);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        return sources.filter((s) => {
            if (statusFilter !== 'all' && s.reviewStatus !== statusFilter) return false;
            if (q && !`${s.title} ${s.publisher}`.toLowerCase().includes(q)) return false;
            return true;
        });
    }, [sources, statusFilter, query]);

    return (
        <div className="space-y-4">
            <div>
                <h2 className="text-base font-semibold text-slate-800">Knowledge Base</h2>
                <p className="mt-0.5 text-[11px] text-slate-400">On-device, versioned and dated. Only curated sources are used in synthesis — guideline currency matters.</p>
            </div>

            {error && <div className="rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}

            {analytics && <AnalyticsCard a={analytics} />}

            <section className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">Sources</h3>

                <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search title or publisher…"
                    className="w-full rounded border border-slate-300 px-2 py-1.5 text-sm"
                />

                <div className="flex flex-wrap gap-1.5">
                    {STATUS_FILTERS.map((f) => (
                        <button
                            key={f}
                            onClick={() => setStatusFilter(f)}
                            className={`rounded px-1.5 py-0.5 text-[11px] ${statusFilter === f ? 'bg-swarm-600 text-white' : 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-50'}`}
                        >
                            {humanize(f)}
                        </button>
                    ))}
                </div>

                {filtered.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-sm text-slate-400">No sources match.</p>
                ) : (
                    filtered.map((s) => <SourceCard key={s.id} s={s} />)
                )}
            </section>
        </div>
    );
}

function AnalyticsCard({ a }: { a: KBAnalytics }) {
    const byKind = Object.entries(a.byKind ?? {});
    const byStatus = Object.entries(a.byStatus ?? {});
    const outcomes = Object.entries(a.outcomeDistribution ?? {});

    return (
        <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Analytics</h3>

            <div className="flex flex-wrap gap-1.5">
                <Stat label="Total sources" value={a.totalSources ?? 0} />
                <Stat label="Validated cases" value={a.validatedCases ?? 0} />
                <Stat label="Corrected cases" value={a.correctedCases ?? 0} />
            </div>

            <StatList title="By kind" entries={byKind} labelFn={humanize} />
            <StatList title="By status" entries={byStatus} labelFn={humanize} />
            <StatList title="Outcome distribution" entries={outcomes} labelFn={humanize} />
        </div>
    );
}

function Stat({ label, value }: { label: string; value: number }) {
    return (
        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">
            {label}: <span className="font-semibold text-slate-800">{value}</span>
        </span>
    );
}

function StatList({ title, entries, labelFn }: { title: string; entries: [string, number][]; labelFn: (s: string) => string }) {
    return (
        <div className="mt-3">
            <p className="mb-1 text-[11px] font-medium text-slate-500">{title}</p>
            {entries.length === 0 ? (
                <p className="text-[11px] text-slate-400">None</p>
            ) : (
                <div className="flex flex-wrap gap-1.5">
                    {entries.map(([k, v]) => (
                        <span key={k} className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">
                            {labelFn(k)}: <span className="font-semibold text-slate-800">{v}</span>
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}

function SourceCard({ s }: { s: KBSource }) {
    return (
        <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-800">{s.title}</h4>
                <span className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] ${STATUS_PILL[s.reviewStatus]}`}>{humanize(s.reviewStatus)}</span>
            </div>

            <p className="mt-0.5 text-xs text-slate-500">
                {s.publisher} · {s.version}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">{humanize(s.kind)}</span>
                {s.publishedDate && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">{new Date(s.publishedDate).toLocaleDateString()}</span>}
                {s.jurisdictionScope && <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">{s.jurisdictionScope}</span>}
                {s.supersededByVersion && <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[11px] text-orange-700">newer edition: {s.supersededByVersion}</span>}
            </div>

            {s.subspecialties.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {s.subspecialties.map((sub) => (
                        <span key={sub} className="rounded bg-swarm-50 px-1.5 py-0.5 text-[11px] text-swarm-700">
                            {humanize(sub)}
                        </span>
                    ))}
                </div>
            )}

            {s.reviewStatus === 'pending_review' && <p className="mt-2 text-[11px] text-slate-400">not used in synthesis until curated</p>}
            {s.reviewStatus === 'retired' && <p className="mt-2 text-[11px] text-slate-400">no longer influences synthesis</p>}
        </div>
    );
}
