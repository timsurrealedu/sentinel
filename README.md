# Sentinel

Developer-focused secret scanner and security dashboard. It includes a reusable scanner,
local CLI, and SQLite-backed scan persistence.

## Requirements

- Node.js 20+
- npm 11+

## Run

```bash
npm install
npm run db:generate
npm test
npm run dev
```

Open `http://localhost:3000`, choose a repository `.zip`, and run a scan. Uploads
are limited to 20 MB, extracted into a temporary directory, and deleted after the
masked findings have been saved.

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

## CLI

Build the workspace, then scan a local directory:

```bash
npm run build
node cli/dist/index.js scan ./my-project
node cli/dist/index.js scan ./my-project --json
```

## Database

SQLite is the local MVP default. Create or update the schema with:

```bash
npm run db:generate
npm run db:migrate -- --name <migration-name>
```

## Security

Sentinel reduces common secret-exposure risks but cannot prove that a repository is
secure. Treat every finding as sensitive, rotate exposed credentials, and use a dedicated
secret manager. Never scan untrusted code with tools that execute it.

Uploaded archives are validated before extraction: traversal paths and symlinks are
rejected; archive entry, per-file, and expanded-size limits prevent resource abuse.
Sentinel only reads text files and never stores uploaded source code.

See [THREAT_MODEL.md](THREAT_MODEL.md) for the upload boundary and deployment risks.

## Workspace

- `apps/web` — Next.js application
- `packages/scanner` — framework-independent scanner
- `cli` — local repository scanner CLI

## Status

Milestones 1–3 and persistence foundations are complete. Uploads and dashboard workflows
are deferred to later milestones.
