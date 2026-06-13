# Offline Architecture — **Mind Swarm — ID** (on-device Android)

**Mind Swarm — ID** is a **fully offline, on-device** app. The *same*
pure-TypeScript reasoning core that powers the server build runs **unchanged
inside the Android WebView**. There is **no server, no cloud, and no network at
runtime** — the engine, AI service stubs, repositories, audit log, and the
curated knowledge base are all bundled into the APK.

---

## One core, two hosts

The reasoning core lives in `backend/src/` and is written as a pure,
dependency-free TypeScript library:

| Concern | Path |
|---|---|
| Domain model + state machine | `backend/src/domain/` |
| AI service layer (behind interfaces) | `backend/src/services/` |
| Persistence seam (repositories) | `backend/src/repositories/` |
| Orchestration + every hard rule | `backend/src/app/MindSwarmService.ts` |
| Append-only audit log | `backend/src/audit/` |
| Seeded curated KB | `backend/src/seed/` |

Because nothing in that tree imports Node-only globals or an HTTP layer, it can
run in **two** hosts without modification:

- **Server build:** behind the zero-dependency HTTP API (`backend/src/api/`).
- **On-device build:** imported directly into the React app and executed in the
  WebView — the HTTP boundary is simply removed.

### The `@core` Vite alias

The frontend pulls the core in *as source* rather than over HTTP. In
`frontend/vite.config.ts`:

```ts
resolve: {
  alias: {
    '@core': fileURLToPath(new URL('../backend/src', import.meta.url))
  }
}
```

Vite then compiles `backend/src/**` into the same bundle as the React UI
(`build.target: 'es2022'`, output `dist/`). The engine wires it up
(`frontend/src/lib/engine.ts`):

```ts
import { MindSwarmService }        from '@core/app/MindSwarmService.ts';
import { createStubAIServices }    from '@core/services/index.ts';
import { createMemoryRepositories,
         snapshotRepositories,
         hydrateRepositories }     from '@core/repositories/memory/index.ts';
import { seedKBSources }           from '@core/seed/seedKB.ts';
```

The built `dist/` is what Capacitor packages into the APK (`webDir: 'dist'`),
so the entire core ships **inside the app**.

---

## Persistence: snapshot → device, hydrate ← device

State is held in **in-memory repositories** (`createMemoryRepositories()`) and
mirrored to durable device storage via **`@capacitor/preferences`**:

- **After every mutation**, the engine serializes all repositories
  (`snapshotRepositories(repos)`) to JSON and writes it under
  `mindswarm.snapshot.v1`. Each public engine method (`createCase`,
  `addContribution`, `synthesize`, `validate`, `fileOutcome`, …) calls
  `persist()` on completion.
- **On launch** (`engine.init()`), the engine reads that snapshot and
  `hydrateRepositories(repos, snap)` rebuilds in-memory state. Identity lives
  separately under `mindswarm.identity.v1`.
- **First run only** (no snapshot): the curated KB is seeded
  (`seedKBSources()`), the primary clinician (admin = owner + validator) and a
  small trusted colleague network are created on-device, then persisted. No demo
  patient case is created.
- **Factory reset** (`engine.reset()`) removes both keys and re-initializes.

The result: cases, contributions, syntheses, outcomes, the KB, and the audit
trail all **persist across app restarts**, entirely on the device.

---

## Web Crypto works on-device

The core generates IDs with `crypto.randomUUID()` (Web Crypto). Browsers expose
Web Crypto **only in a secure context**. Capacitor serves the bundled assets
from a **`https://localhost`** origin — `capacitor.config.ts` sets
`server.androidScheme: 'https'` — which counts as a secure context, so
`crypto.randomUUID()` is available **without any network**.

---

## Data flow

```
  ┌──────────────────────────────────────────────────────────────────┐
  │                     Android WebView (offline)                     │
  │                                                                    │
  │   React UI (src/)                                                  │
  │      │  calls                                                      │
  │      ▼                                                             │
  │   engine  (src/lib/engine.ts)  ── singleton, awaits init() ──┐     │
  │      │                                                       │     │
  │      ▼                                                       │     │
  │   MindSwarmService  (@core/app)   ◄── createStubAIServices() │     │
  │      │   orchestration + every hard rule   (@core/services)  │     │
  │      ▼                                                       │     │
  │   in-memory repositories  (@core/repositories/memory)        │     │
  │      │  createMemoryRepositories()                           │     │
  │      │                                                       │     │
  │      │  snapshotRepositories() ── after every mutation ──────┘     │
  │      ▼                          ▲ hydrateRepositories() on launch  │
  │   @capacitor/preferences  ──►  device storage                     │
  │      (mindswarm.snapshot.v1 / mindswarm.identity.v1)               │
  │                                                                    │
  │   crypto.randomUUID()  ◄── https://localhost secure context        │
  └──────────────────────────────────────────────────────────────────┘
            NO network · NO server · NO cloud · NO API keys
```

---

## The seam for "real later"

The AI layer and persistence sit **behind interfaces** so the deterministic,
dependency-free implementations used here can later be swapped for production
ones **without touching anything above the seam**:

| Seam | On-device build (this app) | Production seam |
|---|---|---|
| Synthesis | deterministic, provenance-logged composition | **Claude** call, citation-enforced |
| Retrieval | keyword/term overlap over the seeded KB | **pgvector** similarity over embeddings |
| Repositories | in-memory + Preferences snapshot | **PostgreSQL** + row-level security |

Selection lives in:

- `backend/src/services/index.ts` — which AI services to construct
  (`createStubAIServices()` here).
- `backend/src/app/bootstrap.ts` — which repositories/wiring to use.

**The on-device build deliberately uses the deterministic local engine** so the
whole system runs with **no network, no API keys, and no external services** —
the offline guarantee is a design choice, not a limitation. Switching to the
real Claude + pgvector + Postgres stack is a localized change at those two
selection points; the UI, engine, orchestration rules, and invariants stay
exactly as they are.
