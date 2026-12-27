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

## Single-Source-of-Truth Architecture

- **`src/data/portfolio.json`** — single JSON file driving all editable portfolio content.
- **`src/fp/portfolioSchema.ts`** — shared immutable schema, `Result<T, E>` validators, export/import transforms, and immutable collection helpers used by the site, `/admin`, Vite dev save plugin, Cloudflare publish function, and CI tests.
- **`src/admin/`** — mounted at **`/#/admin`** during `npm run dev` **or** when built with `VITE_ENABLE_ADMIN=true` (`npm run build:admin`). Standard public **`npm run build`** completely tree-shakes `src/admin/` out of `dist/`.
- **`functions/api/publish.ts`** — Cloudflare Pages Function (`POST /api/publish`) that verifies Cloudflare Access (`Cf-Access-Authenticated-User-Email`), validates the payload strictly against `portfolioSchema.ts`, and commits `src/data/portfolio.json` (or opens a Pull Request) via the GitHub API.
- **`src/fp/composition.ts`**, **`src/fp/option.ts`**, **`src/fp/portfolioDomain.ts`** — pure FP primitives, filters/sorters, bracketed `[slot]` parser, and `modalReducer`.
- **`src/hooks/`** — edge layer isolating side effects (`useTheme`, `useClipboard`, `useEscapeKey`).

## Scripts

```bash
npm run dev          # Start Vite dev server (includes /#/admin & direct save to portfolio.json)
npm run build        # Public production build to dist/ (admin excluded)
npm run build:admin  # Admin-enabled build to dist/ (VITE_ENABLE_ADMIN=true)
npm run preview      # Preview dist/ locally
npm run typecheck    # Run tsc --noEmit (checks src/, functions/, vite.config.ts)
npm run lint         # Run ESLint
npm test             # Run Vitest unit & schema tests
```

## Hosting the Online Admin (\$0/month on Cloudflare Pages + Access)

1. In **Cloudflare Pages**, create a new project connected to **`bftawfik/myPortfolio`** (`master` branch):
   - **Build command:** `npm run build:admin`
   - **Build output directory:** `dist`
   - **Node version:** `22` (`NODE_VERSION=22`)
   - **Environment variables / secrets:**
     - `GITHUB_TOKEN` *(secret)* — fine-grained PAT scoped **only** to `bftawfik/myPortfolio` (**Contents: Read & write**; add **Pull requests: Read & write** if using `pr` mode)
     - `GITHUB_REPO` — `bftawfik/myPortfolio`
     - `GITHUB_BRANCH` — `master` *(optional, defaults to `master`)*
     - `PUBLISH_MODE` — `commit` *(default, auto-deploys immediately)* or `pr` *(opens a PR for review)*
     - `PUBLISH_FILE_PATH` — `src/data/portfolio.json` *(optional)*
2. In **Cloudflare Zero Trust → Access → Applications** (free up to 50 users), create a **Self-hosted** application protecting your `*.pages.dev` admin hostname (allow only your email / GitHub account).
3. Open `https://<your-admin>.pages.dev/#/admin`, sign in via Access, edit visually or import JSON, and click **Publish to GitHub**.

> **Security note:** Never enable `VITE_ENABLE_ADMIN=true` together with a publish token on an unauthenticated public host. Public GitHub Pages (`bftawfik.github.io`) always uses `npm run build` with admin stripped out.
