import { useEffect, useState } from 'react';
import { engine } from './lib/engine.ts';
import { Disclaimer } from './components/Disclaimer.tsx';
import { CasesScreen } from './screens/CasesScreen.tsx';
import { NewCaseScreen } from './screens/NewCaseScreen.tsx';
import { CaseDetailScreen } from './screens/CaseDetailScreen.tsx';
import { ColleaguesScreen } from './screens/ColleaguesScreen.tsx';
import { KnowledgeScreen } from './screens/KnowledgeScreen.tsx';
import { AboutScreen } from './screens/AboutScreen.tsx';

export type View =
    | { name: 'cases' }
    | { name: 'new' }
    | { name: 'case'; id: string }
    | { name: 'colleagues' }
    | { name: 'kb' }
    | { name: 'about' };

const TABS: { view: View['name']; label: string }[] = [
    { view: 'cases', label: 'Cases' },
    { view: 'colleagues', label: 'Network' },
    { view: 'kb', label: 'Knowledge' },
    { view: 'about', label: 'About' }
];

export function App() {
    const [ready, setReady] = useState(false);
    const [view, setView] = useState<View>({ name: 'cases' });

    useEffect(() => {
        engine.init().then(() => setReady(true));
    }, []);

    if (!ready) {
        return (
            <div className="flex h-screen items-center justify-center text-slate-400">
                <div className="text-center">
                    <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-swarm-500 border-t-transparent" />
                    Starting on-device engine…
                </div>
            </div>
        );
    }

    const go = (v: View) => setView(v);

    return (
        <div className="mx-auto flex min-h-screen max-w-3xl flex-col">
            <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
                <div className="flex items-center justify-between">
                    <button onClick={() => go({ name: 'cases' })} className="text-left">
                        <h1 className="text-lg font-bold text-slate-800">
                            Mind Swarm <span className="font-normal text-slate-400">· ID</span>
                        </h1>
                        <p className="text-[10px] uppercase tracking-wide text-emerald-600">● Offline · on-device · no cloud</p>
                    </button>
                </div>
            </header>

            <main className="flex-1 p-4">
                {view.name === 'cases' && <CasesScreen onOpen={(id) => go({ name: 'case', id })} onNew={() => go({ name: 'new' })} />}
                {view.name === 'new' && <NewCaseScreen onCreated={(id) => go({ name: 'case', id })} onCancel={() => go({ name: 'cases' })} />}
                {view.name === 'case' && <CaseDetailScreen caseId={view.id} onBack={() => go({ name: 'cases' })} />}
                {view.name === 'colleagues' && <ColleaguesScreen />}
                {view.name === 'kb' && <KnowledgeScreen />}
                {view.name === 'about' && <AboutScreen />}
            </main>

            <nav className="sticky bottom-0 grid grid-cols-4 border-t border-slate-200 bg-white">
                {TABS.map((t) => (
                    <button
                        key={t.view}
                        onClick={() => go({ name: t.view } as View)}
                        className={`py-2.5 text-xs font-medium ${view.name === t.view || (t.view === 'cases' && (view.name === 'new' || view.name === 'case')) ? 'text-swarm-600' : 'text-slate-400'}`}
                    >
                        {t.label}
                    </button>
                ))}
            </nav>
        </div>
    );
}

export { Disclaimer };
