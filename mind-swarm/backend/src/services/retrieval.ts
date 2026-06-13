// ─────────────────────────────────────────────────────────────────────────────
// RetrievalService — deterministic stub (§8.2 RAG seam).
//
// Real implementation: pgvector cosine similarity over embedded, versioned
// sources. This stub scores by keyword/term overlap so the pipeline is fully
// exercised and testable offline. CRITICAL INVARIANT (Acceptance #7): only
// `curated` sources are ever considered — the caller passes `listCurated()`,
// and this layer additionally asserts it, so retired / pending sources can
// never influence synthesis.
// ─────────────────────────────────────────────────────────────────────────────

import type { KBSource } from '../domain/types.ts';
import type { RetrievalQuery, RetrievalService, RetrievedSource } from './interfaces.ts';

function tokenize(s: string): string[] {
    return s
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length > 2);
}

export class StubRetrievalService implements RetrievalService {
    retrieve(query: RetrievalQuery, curatedSources: KBSource[]): RetrievedSource[] {
        const r = query.redacted;
        const queryText = [
            r.title,
            r.syndrome ?? '',
            r.suspectedSource ?? '',
            r.caseType.replace(/_/g, ' '),
            ...r.clinicalQuestion,
            ...r.priorAntimicrobials,
            ...r.microbiology.map((m) => `${m.organism ?? ''} ${m.resistanceMechanism ?? ''}`),
            ...query.contributionTexts
        ].join(' ');
        const qTokens = new Set(tokenize(queryText));

        const scored = curatedSources
            // Belt-and-suspenders: never let a non-curated source slip through.
            .filter((s) => s.reviewStatus === 'curated')
            .map((s) => {
                const kwHits = s.keywords.filter((k) => qTokens.has(k.toLowerCase())).length;
                const contentTokens = tokenize(`${s.title} ${s.content} ${s.keywords.join(' ')}`);
                const overlap = contentTokens.filter((t) => qTokens.has(t)).length;
                // Sub-specialty alignment bonus.
                const subBonus = s.subspecialties.some((sub) => qTokens.has(sub.replace(/_/g, ' '))) ? 2 : 0;
                const raw = kwHits * 3 + overlap + subBonus;
                const relevance = raw === 0 ? 0 : Math.min(1, raw / 12);
                return { source: s, locator: null as string | null, relevance, raw };
            })
            .filter((x) => x.raw > 0)
            .sort((a, b) => b.relevance - a.relevance)
            .slice(0, 6);

        return scored.map(({ source, locator, relevance }) => ({ source, locator, relevance }));
    }
}
