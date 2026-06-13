import { useEffect, useState, useCallback } from 'react';
import { engine } from '../lib/engine.ts';

type IDSubspecialty =
    | 'general_id'
    | 'clinical_microbiology'
    | 'transplant_id'
    | 'immunocompromised_host'
    | 'antimicrobial_stewardship'
    | 'hiv'
    | 'mycology'
    | 'mycobacteria_tb'
    | 'virology'
    | 'opat'
    | 'bone_joint'
    | 'endocarditis_cied'
    | 'cns_infection'
    | 'tropical_travel'
    | 'infection_prevention';

const SUBSPECIALTIES: IDSubspecialty[] = [
    'general_id',
    'clinical_microbiology',
    'transplant_id',
    'immunocompromised_host',
    'antimicrobial_stewardship',
    'hiv',
    'mycology',
    'mycobacteria_tb',
    'virology',
    'opat',
    'bone_joint',
    'endocarditis_cied',
    'cns_infection',
    'tropical_travel',
    'infection_prevention',
];

type Colleague = { id: string; displayName: string; subspecialties: string[]; institution: string | null };

const label = (s: string) => s.replace(/_/g, ' ');

export function ColleaguesScreen() {
    const [colleagues, setColleagues] = useState<Colleague[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const [name, setName] = useState('');
    const [institution, setInstitution] = useState('');
    const [selected, setSelected] = useState<Set<string>>(new Set());

    const refresh = useCallback(async () => {
        const rows = await engine.listColleagues();
        setColleagues(rows);
    }, []);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const toggle = (sub: string) => {
        setSelected((prev) => {
            const next = new Set(prev);
            if (next.has(sub)) next.delete(sub);
            else next.add(sub);
            return next;
        });
    };

    const submit = async () => {
        setError(null);
        setBusy(true);
        try {
            if (!name.trim()) throw new Error('Name is required');
            if (selected.size === 0) throw new Error('Select at least one subspecialty');
            await engine.addColleague(name.trim(), [...selected] as IDSubspecialty[], institution.trim() || null);
            await refresh();
            setName('');
            setInstitution('');
            setSelected(new Set());
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h2 className="text-base font-semibold text-slate-800">Trusted colleagues</h2>
                <p className="mt-1 text-xs text-slate-500">
                    Credential-verified members of your closed, invitation-only network — verified ID, micro, and transplant-ID specialists whose inputs you log on cases. On-device, you act as the
                    validator/admin who verifies them. No PHI is stored here.
                </p>
            </div>

            {error && <div className="rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}

            <section className="space-y-3">
                {colleagues.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-sm text-slate-400">No colleagues yet. Add a verified specialist below.</p>
                ) : (
                    colleagues.map((c) => (
                        <div key={c.id} className="rounded-lg border border-slate-200 bg-white p-4">
                            <h3 className="text-sm font-semibold text-slate-800">{c.displayName}</h3>
                            {c.institution && <p className="mt-0.5 text-xs text-slate-500">{c.institution}</p>}
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                {c.subspecialties.map((s) => (
                                    <span key={s} className="rounded-full border border-swarm-500 bg-swarm-100 px-2 py-0.5 text-[11px] text-swarm-700">
                                        {label(s)}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="mb-3 text-sm font-semibold text-slate-700">Add colleague</h3>

                <label className="text-xs text-slate-500">Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Dr. Jane Doe" className="mb-3 mt-1 w-full rounded border border-slate-300 px-2 py-1.5 text-sm" />

                <label className="text-xs text-slate-500">Institution (optional)</label>
                <input value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder="e.g. University Hospital" className="mb-3 mt-1 w-full rounded border border-slate-300 px-2 py-1.5 text-sm" />

                <label className="text-xs text-slate-500">Subspecialties</label>
                <div className="mb-3 mt-1 flex flex-wrap gap-1.5">
                    {SUBSPECIALTIES.map((sub) => {
                        const on = selected.has(sub);
                        return (
                            <button
                                key={sub}
                                type="button"
                                onClick={() => toggle(sub)}
                                className={`rounded-full px-2 py-0.5 text-[11px] ${on ? 'border border-swarm-500 bg-swarm-100 text-swarm-700' : 'border border-slate-200 text-slate-500'}`}
                            >
                                {label(sub)}
                            </button>
                        );
                    })}
                </div>

                <button
                    disabled={busy}
                    onClick={submit}
                    className="rounded bg-swarm-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-swarm-700 disabled:opacity-50"
                >
                    {busy ? 'Adding…' : 'Add colleague'}
                </button>
            </section>
        </div>
    );
}
