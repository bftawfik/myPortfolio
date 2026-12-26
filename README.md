# BFTawfik; — Portfolio v2

Personal portfolio of **Bishoy Farouk Tawfik** — Senior Technical Lead, People Manager, and DevOps SPOC based in Cairo, Egypt.

## Stack

- **React 19.3** (`createRoot`, `StrictMode`, 100% functional components)
- **React Router 8.5** (`HashRouter`, layout routes, URL-synced filters)
- **Vite 8.4** + **`@vitejs/plugin-react` 6.4**
- **TypeScript 6.0** *(pinned to `~6.0.3` for peer compatibility with `typescript-eslint@8.77.0`, which supports `<6.1.0`)*
- **Vitest 5.1** for pure domain & schema unit tests
- **ESLint 10.17** (flat config + React Hooks + React Refresh rules)
- **Vanilla CSS** with `--pf-*` theme tokens for dark/light switching (`localStorage`-persisted)
- **Node.js `>=22.22.0`**

## Single-Source-of-Truth Architecture (Option 1)

- **`src/data/portfolio.json`** — single JSON file driving the entire portfolio (profile, hero, metrics, pillars, featured case studies, archive, People & DevOps SPOC, experience timeline, about/stack, quotes, and contact links).
- **`src/fp/portfolioSchema.ts`** — shared immutable schema, `Result<T, E>` validators, export/import transforms, and immutable collection helpers used by the site, `/admin`, Vite dev save plugin, and CI tests.
- **`src/admin/` (dev-only)** — mounted at **`/#/admin`** strictly when `import.meta.env.DEV` is true and **completely stripped from production builds (`dist/`)**. Includes:
  - **Visual Editor** for every section, with search, reordering, tag chip editing, color pickers, and remaining `[slot]` counter.
  - **JSON Import / Export Studio** with selective section export, indentation/minify, `_meta`, omit-empty option, drag-and-drop import, strict validation, **Replace** vs **Merge by ID**, and Undo.
  - **Direct Save (`Save to portfolio.json`)** backed by the dev-only Vite middleware (`POST /__admin/save` in `vite.config.ts`) that validates with the shared schema before writing `src/data/portfolio.json` (HMR reloads the site automatically).
- **`src/fp/composition.ts`** & **`src/fp/option.ts`** — pure `pipe`, `take`, `moduloWrap`, `joinClasses`, and `Option<T>` helpers.
- **`src/fp/portfolioDomain.ts`** — pure filtering/sorting, bracketed `[slot]` parser (`parseEditableSegments`), and `modalReducer`.
- **`src/hooks/`** — edge layer isolating side effects (`useTheme`, `useClipboard`, `useEscapeKey`).

## Workflow

```bash
npm run dev        # Start Vite dev server (includes /#/admin & direct JSON save)
npm run build      # Type-check and build public bundle to dist/ (admin excluded)
npm run preview    # Preview dist/ locally
npm run typecheck  # Run tsc --noEmit
npm run lint       # Run ESLint
npm test           # Run Vitest tests (including src/data/portfolio.json validation)
```

To update content, either:
1. Run `npm run dev`, open **`/#/admin`**, edit visually or import JSON, click **Save to portfolio.json**, then commit & push — OR
2. Ask Antigravity to edit `src/data/portfolio.json` (or add new features + schema + admin editor together in one commit).
