# Architecture

## Current baseline

- **Frontend:** React + strict TypeScript, built by Vite and styled with Tailwind CSS 4.
- **Desktop/mobile shell:** Tauri 2. Rust owns native entry and plugin registration; React is the UI layer.
- **Persistence:** Rust SQLx and SQLite provide native persistence. The browser development build uses IndexedDB.
- **Editor:** CodeMirror 6 powers the Playground with Luau syntax, completions, search and diagnostics.
- **Tests:** Vitest + jsdom for UI units and Playwright for browser end-to-end checks.
- **Content:** lessons and exercises are kept in `content/`; UI domains live in their own `src/` modules.
- **Runtime:** programming exercises use the native Luau VM through mlua in `src-tauri/src/luau_exercises.rs`.

## Boundaries

```text
React pages/components -> typed frontend services -> Tauri commands/plugins -> Rust/native storage
                             content loaders -> versioned content/ files
```

Keep presentation components independent of platform APIs. Put native storage, filesystem, and other Tauri access behind `src/services` and `src/storage`. Content should remain data-driven and separate from UI code. Programming exercises use a fresh Luau VM per test in the native application process. The playground remains an editor for local drafts.

## Directory map

- `src/app`: app composition and routing entry points
- `src/components`: reusable UI elements
- `src/pages`: screen-level views
- `src/editor`: CodeMirror integration
- `src/learning`, `src/exercises`, `src/projects`: learning domains
- `src/progression`: XP, levels, and achievements domain
- `src/storage`: frontend persistence adapters
- `src/services`: platform and application services
- `src/styles`: global styles and design tokens
- `src-tauri/src`: Rust application and native services
- `src-tauri/capabilities`: least-privilege Tauri permissions
- `content`: versioned educational content
- `src/runtime`: Playground execution adapters, workspace storage, and the Roblox teaching simulation
- `tests`: cross-layer tests, currently Playwright E2E

## Platform notes

Linux and Windows desktop builds use Tauri's desktop targets. Android project generation can be initiated with Tauri's Android CLI after installing the Android SDK/NDK. iOS project generation and builds require macOS and Xcode. A successful Linux build does not establish Windows or mobile compatibility; those require builds on the appropriate host and toolchain.

## Design system

- `src/components/ui.tsx` contains shared accessible primitives: buttons, cards, badges, progress bars, labelled fields, tooltips, tabs, dropdowns, dialogs, toasts, icons, and code blocks.
- `src/styles/index.css` owns semantic visual tokens (surface, text, border, accent, and shadow colors) and responsive desktop/mobile layouts.
- Dark and light themes are implemented and persisted through the storage adapter. Reduced motion can also be enabled in settings; the operating system's reduced-motion preference is respected by default styles.
- Desktop and mobile navigation open routed pages. Secondary mobile destinations are grouped under “Plus”.

## Routing and dashboard

`src/app/router.ts` maps browser history paths to typed routes. Pages load on demand under a suspense fallback and a route error boundary. `src/pages` contains the dashboard, catalog, course and lesson views, exercises, projects, achievements, profile, settings, and the playground.

Lesson completion, the last opened lesson, and the local profile use the storage adapter. The progression store derives XP, levels, achievements and streaks from validated activities and foreground learning time. See [progression](docs/progression.md). The playground uses CodeMirror and the same local storage adapter. Tauri executes through mlua and the browser uses luau-web in a Worker. See [the playground guide](docs/playground.md). See [navigation details](docs/navigation.md).

## Exercise engine

`src/exercises` contains the exercise model, sample bank, validation and local result history. Programming validation accepts a `LuauTestRunner` adapter. The Tauri command in `src-tauri/src/luau_exercises.rs` runs each case in a fresh native Luau VM through mlua. It runs in the application process. See [the engine guide](docs/exercise-engine.md).

See [storage and backups](docs/storage.md) for migrations, recovery and platform limitations.

Platform packaging uses shared React components and Tauri platform configuration files. See [platform builds](docs/platforms.md) for native prerequisites and validation status.
