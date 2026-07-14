# Threat Model

## Assets

- Uploaded source code (temporary only)
- Masked findings and scan metadata in SQLite
- Service availability

## Controls

| Threat           | Control                                                                       |
| ---------------- | ----------------------------------------------------------------------------- |
| ZIP traversal    | Reject absolute, `.`/`..`, and backslash paths.                               |
| Symlink escape   | Reject symbolic-link archive entries; scanner also skips filesystem symlinks. |
| ZIP bombs        | 20 MB upload, 2,000-entry, 5 MB-file, and 100 MB-expanded limits.             |
| Source retention | Extract into a temporary directory and remove it in `finally`.                |
| Code execution   | Scanner reads text only; it never runs repository code.                       |
| Secret exposure  | Store and return masked values only.                                          |
| Database leakage | Findings cascade-delete with their scan record.                               |

## Deployment boundaries

The local MVP has no authentication or rate limiting. Put uploads behind authenticated,
rate-limited infrastructure before making the service public.
