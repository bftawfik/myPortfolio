# BFTawfik; — Portfolio v2

Personal portfolio of **Bishoy Farouk Tawfik** — Senior Technical Lead, People Manager, and DevOps SPOC based in Cairo, Egypt.

## Stack

- **React 19.3** (`createRoot`, `StrictMode`, 100% functional components)
- **React Router 8.5** (`HashRouter`, layout routes, URL-synced filters)
- **Vite 8.4** + **`@vitejs/plugin-react` 6.4**
- **TypeScript 6.0** *(pinned to `~6.0.3` for peer compatibility with `typescript-eslint@8.77.0`, which supports `<6.1.0`)*
- **Vitest 5.1** for pure domain unit tests
- **ESLint 10.17** (flat config + React Hooks + React Refresh rules)
- **Vanilla CSS** with `--pf-*` theme tokens for dark/light switching (`localStorage`-persisted)
- **Node.js `>=22.22.0`**

## Architecture (Functional Programming)

- `src/fp/composition.ts` — pure `pipe`, `take`, `moduloWrap`, `joinClasses`, and curried predicates.
- `src/fp/option.ts` — `Option<T>` and `tryCatchOption` wrappers isolating nullable/throwing APIs.
- `src/fp/portfolioDomain.ts` — immutable domain types, pure filters/sorters/selectors, bracketed editable-slot parser (`parseEditableSegments`), and `modalReducer`.
- `src/hooks/` — thin edge layer isolating side effects (`useTheme`, `useClipboard`, `useEscapeKey`).
- `src/data/portfolio.ts` — immutable `readonly` portfolio data.
- `src/components/` & `src/pages/` — pure functional components organized across **Home**, **Work**, and **Leadership**.

## Scripts

```bash
npm run dev        # Start Vite dev server
npm run build      # Type-check and build production bundle to dist/
npm run preview    # Preview dist/ locally
npm run typecheck  # Run tsc --noEmit
npm run lint       # Run ESLint
npm test           # Run Vitest unit tests
```

## Updating Editable Slots

Bracketed placeholders like `[X+]`, `[N+]`, or `[Current Company]` inside `src/data/portfolio.ts` and `src/pages/` render as dashed amber chips so you can easily swap in real numbers and public details before merging to `master`.
