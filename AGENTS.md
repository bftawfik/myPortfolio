# Repository Workflow Rules

## Always Sync Pushes to the Test Repository

Whenever you commit and push code changes to `origin` (currently `feat/portfolio-v2-fp` on `bftawfik/myPortfolio`), **also push the same commit(s) to the `test` remote** (`bftawfik/myPortfolio-v2-test`, branch `master`) so the live Cloudflare Pages test admin stays in sync.

### Safe Sync Steps
1. **Fetch `test` first** — the live Cloudflare admin commits content edits directly to `test/master`:
   ```bash
   git fetch test
   ```
2. **Branch from `test/master` and cherry-pick** (never force-push or merge-overwrite):
   ```bash
   git checkout -b tmp-test-sync test/master
   git cherry-pick <commit-sha>
   ```
   - Preserve any `src/data/portfolio.json` edits already on `test/master`.
   - Preserve `test/master`'s `.github/workflows/node.js.yml` (`npm run build:admin`).
3. **Verify before pushing to `test`**:
   ```bash
   npm test && npm run build:admin
   ```
4. **Push and clean up**:
   ```bash
   git push test tmp-test-sync:master
   git checkout <original-branch>
   git branch -D tmp-test-sync
   ```
5. Report both commit SHAs (on `origin` and on `test/master`) in your summary.

If the `test` remote is missing in a fresh clone, check whether `https://github.com/bftawfik/myPortfolio-v2-test.git` should be added before stopping.
