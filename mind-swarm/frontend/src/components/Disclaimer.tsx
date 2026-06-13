// Decision-support / accountability disclaimer (§10.4) — shown on every output
// and at acceptance. Non-negotiable framing.
export function Disclaimer({ compact = false }: { compact?: boolean }) {
    return (
        <div className={`rounded-md border border-amber-300 bg-amber-50 text-amber-900 ${compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-sm'}`}>
            <strong>Peer decision support — not decision authority.</strong> This is an e-consult / curbside-style synthesis grounded in colleague
            inputs and cited sources. The treating clinician retains full accountability for any decision and for the bedside team's judgment.
        </div>
    );
}
