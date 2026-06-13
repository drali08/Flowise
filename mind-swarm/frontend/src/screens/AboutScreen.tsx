import { useState } from 'react';
import { Disclaimer } from '../components/Disclaimer.tsx';
import { engine } from '../lib/engine.ts';

export function AboutScreen() {
    const [confirming, setConfirming] = useState(false);
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleReset = async () => {
        if (!confirming) {
            setConfirming(true);
            return;
        }
        setError(null);
        setBusy(true);
        try {
            await engine.reset();
            setDone(true);
            setConfirming(false);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="space-y-4">
            <Disclaimer />

            <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-slate-700">How this works</h3>
                <ul className="mt-2 list-disc pl-4 text-sm text-slate-600 space-y-1">
                    <li>A closed, invitation-only clinical reasoning tool for credentialed colleagues.</li>
                    <li>Runs fully offline and on-device — no cloud, no server, nothing leaves the phone.</li>
                    <li>Cases must be de-identified before they are entered.</li>
                    <li>AI only synthesizes from colleague inputs and cited knowledge-base sources — it never originates a medical claim.</li>
                    <li>The treating clinician remains fully accountable for every decision.</li>
                    <li>Dissent is preserved, and a confidence signal (not a probability of correctness) is shown.</li>
                </ul>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-slate-700">Non-negotiable principles</h3>
                <ul className="mt-2 list-disc pl-4 text-sm text-slate-600 space-y-1">
                    <li>Humans reason; AI synthesizes and cites.</li>
                    <li>The treating clinician is accountable.</li>
                    <li>Patient privacy is absolute.</li>
                    <li>Dissent is preserved.</li>
                    <li>Credentialed, invitation-only access.</li>
                    <li>Guideline currency matters.</li>
                    <li>The validated, outcome-linked knowledge base is the asset.</li>
                </ul>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-slate-700">Privacy &amp; data</h3>
                <ul className="mt-2 list-disc pl-4 text-sm text-slate-600 space-y-1">
                    <li>All data is stored locally on this device.</li>
                    <li>Nothing is transmitted anywhere.</li>
                    <li>No payments anywhere.</li>
                    <li>De-identification happens before any synthesis.</li>
                </ul>
            </div>

            <div className="rounded-lg border border-rose-200 bg-white p-4">
                <h3 className="text-sm font-semibold text-rose-700">Danger zone</h3>
                <p className="mt-1 text-sm text-slate-600">
                    Permanently wipe all colleagues, cases, syntheses, and outcomes from this device. This cannot be undone.
                </p>
                {error && <div className="mt-2 rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}
                {done ? (
                    <p className="mt-3 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                        All on-device data has been reset.
                    </p>
                ) : (
                    <div className="mt-3 flex items-center gap-2">
                        <button
                            disabled={busy}
                            onClick={handleReset}
                            className="rounded bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
                        >
                            {confirming ? 'Tap again to confirm' : 'Reset all on-device data'}
                        </button>
                        {confirming && (
                            <button
                                disabled={busy}
                                onClick={() => setConfirming(false)}
                                className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                )}
            </div>

            <p className="text-center text-[11px] text-slate-400">
                Mind Swarm — ID Edition · Build Spec v2.0 · No payments, no marketplace, no public access.
            </p>
        </div>
    );
}
