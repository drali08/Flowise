// ─────────────────────────────────────────────────────────────────────────────
// Case Lifecycle State Machine (Build Spec v2.0 §5)
//
// Encodes the legal transitions and the four hard rules:
//  • `accepted` is acknowledgment for use only — not validation, not closure.
//  • A case archives into the KB only after `closed` AND owner consent AND no opt-out.
//  • Collection window configurable (urgent 4h / standard 72h default).
//  • Synthesis is impossible without ≥1 grounded source (enforced in SynthesisService).
// ─────────────────────────────────────────────────────────────────────────────

import type { CaseStatus } from './types.ts';

// Legal transitions per the §5 diagram. Each key lists the statuses reachable
// from it. Dispute paths (§9) allow delivered/validated → in_revision → delivered.
const TRANSITIONS: Record<CaseStatus, CaseStatus[]> = {
    draft: ['routing'],
    routing: ['collecting'],
    collecting: ['seed_synthesis', 'synthesizing'],
    seed_synthesis: ['delivered'],
    synthesizing: ['delivered'],
    delivered: ['in_revision', 'validated'],
    in_revision: ['seed_synthesis', 'synthesizing', 'delivered'],
    validated: ['accepted', 'in_revision'],
    accepted: ['awaiting_outcome'],
    awaiting_outcome: ['closed'],
    closed: ['corrected'],
    corrected: []
};

export function canTransition(from: CaseStatus, to: CaseStatus): boolean {
    return TRANSITIONS[from]?.includes(to) ?? false;
}

export class IllegalTransitionError extends Error {
    constructor(from: CaseStatus, to: CaseStatus) {
        super(`Illegal case transition: ${from} → ${to}`);
        this.name = 'IllegalTransitionError';
    }
}

export function assertTransition(from: CaseStatus, to: CaseStatus): void {
    if (!canTransition(from, to)) throw new IllegalTransitionError(from, to);
}

// Default collection windows (§5 hard rule). Configurable via env/config later.
export const COLLECTION_WINDOW_MS: Record<'standard' | 'urgent', number> = {
    urgent: 4 * 60 * 60 * 1000, // 4h
    standard: 72 * 60 * 60 * 1000 // 72h
};

// §7.1 activation: number of inputs decides seed vs swarm synthesis.
export function synthesisStateForInputCount(inputCount: number): Extract<CaseStatus, 'seed_synthesis' | 'synthesizing'> {
    return inputCount >= 2 ? 'synthesizing' : 'seed_synthesis';
}
