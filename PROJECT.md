# Project Memory

## Architecture

- npm workspaces: `apps/web`, `packages/scanner`, `cli`.
- `@sentinel/scanner` is framework-independent; web and CLI consume the same engine.
- Prisma 7 stores scans and masked findings in SQLite; migrations live in `prisma/migrations`.
- Scanner walks text files only: skips symlinks, binaries, large files, and common dependency/build directories. It never executes scanned code.
- Findings retain only masked values. Raw secrets must never be stored, logged, or returned.

## Commands

- Install: `npm install` (Node 20+, npm 11+).
- Checks: `npm test`, `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build`.
- Web development: `npm run dev`.
- CLI: `npm run build && node cli/dist/index.js scan <path> [--json]`.
- Database: `npm run db:generate`, then `npm run db:migrate -- --name <migration-name>`; the local default is `prisma/dev.db`.

## Decisions

- MVP prioritizes local/uploaded secret scanning, CLI, scan history, and dashboard. OAuth, teams, payments, and advanced AI are roadmap work.
- Upload scanning must validate ZIPs, prevent traversal, bound upload/file sizes, clean temporary extraction, and never persist raw repositories.
