## New Day

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> "New Day. God's Plan. Better You."

A faith-centered Chrome extension that replaces the New Tab page with a personal dashboard. Bible content is one module — the real product is a modular, offline-first dashboard platform built with modern React architecture.

---

## Quick Reference

| Item           | Value                                                              |
| -------------- | ------------------------------------------------------------------ |
| Extension type | Chrome Manifest V3, New Tab override                               |
| Framework      | WXT + React 19 + TypeScript                                        |
| Styling        | Tailwind CSS v4 + shadcn/ui                                        |
| State          | Zustand (global), local state per module                           |
| Storage        | Chrome Storage API + IndexedDB (Dexie) behind an abstraction layer |
| Testing        | Vitest                                                             |
| Target quality | Comparable to Momentum, Arc New Tab, Notion Calendar               |

---

## Documentation Index

| File                                           | Contents                                                                                              |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [docs/architecture.md](docs/architecture.md)   | Requirements, capacity budgets, system architecture, folder structure, patterns, data flow, tradeoffs |
| [docs/tech-stack.md](docs/tech-stack.md)       | Every dependency with rationale                                                                       |
| [docs/modules.md](docs/modules.md)             | Module registry spec, per-module requirements, caching rules                                          |
| [docs/design-system.md](docs/design-system.md) | Visual design spec extracted from the mockup — layout grid, colors, typography, card anatomy          |
| [docs/roadmap.md](docs/roadmap.md)             | Phased development plan with deliverables per phase                                                   |
| [docs/security.md](docs/security.md)           | Security audit — manifest permissions, MV3 CSP, third-party API validation, dependency findings       |

---

## Core Principles

1. **Feature-first architecture.** Organize by module, not by file type. Everything related to a feature lives together.
2. **Composition over inheritance.** Every dashboard widget is an independent module that registers itself.
3. **Service layer pattern.** UI → Hook → Service → Storage → API. The UI never knows about `fetch`.
4. **Offline-first.** Cache before network. The user never waits for a loading spinner on New Tab.
5. **Dependency inversion.** UI depends on hooks and interfaces, never on concrete API or storage implementations.
6. **Single responsibility.** One module, one service. No god files.
7. **Progressive enhancement.** The dashboard is useful even when network-dependent modules fail.

---

## System Design (Condensed)

This is a **client-side, offline-first system** — there is no owned backend. The scaling axis is not throughput; it's **per-tab startup latency, bundle size, storage quota, and cache TTL.** A New Tab is opened dozens of times a day, so first paint must always come from cache and never block on the network.

**Runtime shape.** `src/entrypoints/newtab` mounts `<App>`, which swaps between `<Dashboard>` and a lazy `<SettingsPage>` via an ambient `view-store` (no page navigation, cross-faded through the View Transitions API). `<ModuleRenderer>` loops the module registry, applies per-user `moduleStates` overrides, and lays each module out by `gridArea`. Every module is `React.lazy` + `Suspense`-wrapped, so the critical newtab bundle stays minimal.

**Critical components.**

- **Module registry** (`shared/lib/module-registry.ts`) — the composition core. Modules self-describe via `ModuleDefinition` (`id`, lazy `component`, `gridArea`). Adding a module = write the vertical slice + one `registerModule` call. **No cross-module imports** is the invariant that keeps this modular; ESLint only enforces the `shared/` → `modules/` direction (`no-restricted-imports` in `eslint.config.js`), so module-to-module isolation is a convention, not (yet) a lint rule.
- **Storage abstraction** (`shared/storage/`) — two backends behind one discipline: `chrome.storage.local` (KV: settings, verse cache) via the `StorageService` interface, and IndexedDB/Dexie (`app-db.ts`, relational: todos, prayers, gratitude, favorites) with a **versioned migration chain** (v1→v4, including data backfills). `storage` is fail-soft (chrome adapter with a localStorage fallback), so module storage code needs no try/catch; Dexie hooks read through `useLiveCollection`.
- **Offline-first data flow** — the layered contract `UI → Hook → Service → Storage → API` is enforced everywhere. `shared/lib/cached-resource` is the reference pattern (verse and weather supply only a policy and a fetcher): read cache → return immediately if fresh (zero network) → else fetch, **validate with Zod at the boundary**, cache, return. Network is a background refresh, never a blocker.
- **Config & flags** — `config/app-config.yaml` splits feature toggles by `dev`/`production` (e.g. `enabledFooterIcons`, `enabledThemeToggle`); `FeatureToggleService` **fails dark** (undeclared flag ⇒ `false`).

**Known gap.** The MV3 background service worker (`src/entrypoints/background.ts`) is a stub (just logs on start). There is no scheduled alarm yet — that's the intended home for background cache warming (via `cached-resource`'s `refresh`) and notifications.

Full detail, diagrams, and tradeoffs live in [docs/architecture.md](docs/architecture.md).

---

## Commands

```bash
# Development
pnpm dev                       # Start WXT dev server with hot reload
pnpm build                     # Production build
pnpm zip                       # Package for Chrome Web Store

# Quality
pnpm lint                      # ESLint
pnpm format                    # Prettier
pnpm typecheck                 # tsc --noEmit

# Testing (Vitest)
pnpm test                      # Watch mode, all tests
pnpm test run                  # Single run, all tests (CI-style)
pnpm test <path-or-pattern>    # Watch mode, filtered to matching files
pnpm test run <path-or-pattern>  # Single run, filtered to matching files
pnpm test -- -t "<name>"       # Filter by test/describe name
pnpm test:coverage             # Single run with v8 coverage (thresholds: 80% lines/functions/statements, 70% branches)
```

A git pre-commit hook (`.husky/pre-commit`) runs `lint` + `typecheck` on the whole repo before every commit (not scoped via lint-staged, despite `.lintstagedrc.json` existing).

Integration tests are suffixed `*.integration.test.ts` (e.g. `shared/storage/app-db.integration.test.ts`) and exercise Dexie against `fake-indexeddb` or the chrome storage adapter — slower than unit tests, run them when touching `shared/storage/`.

---

## Guardrails

- Never push to main or force push without asking.
- Never commit .env files, private keys, or secret credentials

## Project Structure (abbreviated)

```
src/
  entrypoints/           # WXT entrypoints — each gets its own bundle
    newtab/              # New Tab override: mounts <App>
    settings/            # Standalone settings entry (lazy-loaded from newtab)
    background.ts        # MV3 service worker (currently a stub)
  app/                   # Page-level shells
    dashboard/           # <Dashboard>, <ModuleRenderer>, header/footer
    settings/            # <SettingsPage> and its setting controls
  modules/                # Each module is self-contained
    bible/ weather/ clock/ todo/ gratitude/ prayer/ focus/ quotes/ quick-actions/
  shared/                 # Cross-cutting utilities
    ui/                   # shadcn/ui primitives
    hooks/
    lib/                  # module-registry, cached-resource, daily-entry, view-transition
    storage/              # StorageService abstraction (chrome adapter, Dexie, fail-soft)
    feature-flags/        # FeatureToggleService, reads config/app-config.yaml
    types/
    utils/
config/
  app-config.yaml         # Feature toggles, split by dev/production
docs/                     # See Documentation Index above
```

Extension manifest config (name, permissions, `srcDir`) lives in `wxt.config.ts` at the repo root, not a separate `manifest.ts`.

See [docs/architecture.md](docs/architecture.md) for full detail.

---

## Conventions

- **Naming:** kebab-case for folders and files. PascalCase for components. camelCase for hooks, utils, services.
- **Exports:** Barrel files (`index.ts`) per module. Named exports only — no default exports except for React components used in lazy loading.
- **Types:** Co-locate types with the module that owns them. Shared types go in `shared/types/`.
- **Commits:** Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`).
- **No cross-module imports.** Modules never import from each other. Shared code goes in `shared/`.
