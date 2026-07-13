# Sentinel

Developer-focused secret scanner and security dashboard. Milestones 1–2 provide the
TypeScript monorepo, Next.js shell, reusable scanner engine, and test suite.

## Requirements

- Node.js 20+
- npm 11+

## Run

```bash
npm install
npm test
npm run dev
```

Quality checks:

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
```

## Scanner

`@sentinel/scanner` recursively scans text files without executing repository code.
It ignores dependency/build directories, symlinks, binary files, and files over 1 MB by
default. Findings contain masked values only.

```ts
import { scanDirectory } from "@sentinel/scanner";

const result = await scanDirectory("./project");
```

Current rules cover AWS, GitHub, Slack, and Google keys; private keys; credentialed
database URLs; hardcoded passwords; JWTs; generic API keys; sensitive `.env` values;
and suspicious high-entropy strings.

## Security

Sentinel reduces common secret-exposure risks but cannot prove that a repository is
secure. Treat every finding as sensitive, rotate exposed credentials, and use a dedicated
secret manager. Never scan untrusted code with tools that execute it.

## Workspace

- `apps/web` — Next.js application
- `packages/scanner` — framework-independent scanner
- `cli` — CLI package scaffold (implementation is Milestone 3)

## Status

Milestones 1–2 are complete. Persistence, uploads, CLI commands, and dashboard workflows
are intentionally deferred to later milestones.
