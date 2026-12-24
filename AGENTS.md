<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## SlopGuard project guidance

- Architecture uses the Next.js App Router, a client workspace in `app/page.tsx`, shared contracts in `types/`, sample fixtures in `lib/`, and the audit Route Handler at `app/api/audit/route.ts`.
- Keep TypeScript strict, use the `@/*` workspace alias, and validate external data at API boundaries.
- Run `npx tsc --noEmit`, `npm run lint -- --max-warnings=0`, and `npm run build` for quality checks. Demo tests must not require paid API calls.
- Keep API keys in React state or server environment variables. Never place credentials, private recordings, or private conversation text in public evidence.
- Maintain evidence documents under `docs/` and preserve original recordings separately. Record only verifiable work, results, timestamps, and model settings. Mark missing facts `Not Recorded`.
- Review `.gitignore` before commits. Use meaningful commits for actual changes, keep `main` as the default branch, and never rewrite existing history.

## Final review

Keep the 22 original proposal positions intact. Run npm run evaluate separately from development checks and report any tuning. Never execute uploads. Run node scripts/check-installed.mjs only against trusted project dependencies. Use local Chrome after a production build for scripts/browser-smoke.mjs. Keep captures outside Git.

## Competition review · 23 December 2026

Keep d5ad600 as the historical analyzer freeze. Run npm run holdout separately. Preserve the raw first run and the corrected grouping replay. Treat future runs as regressions. Test the static-only build separately with node scripts/demo-check.mjs.

## Ultimate review · 23 December 2026

Keep a8a36fc and the first report from ae0fee4 expectations intact. Run npm run latest separately for future paired replays. Keep generated captures private outside Git. Release README assets are supplied in the source ZIP.


## December 2026 engineering review

See [the issue register and replay instructions](docs/MASTER_REVIEW.md). Preserve the frozen matrix. The 512 correlated internal checks measured 93.33% target-rule F1. Independent validation remains pending. Static review sends source to the server. Avoid sensitive inputs.
