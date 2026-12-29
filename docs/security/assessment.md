# Security self-assessment (2026-12-29)

A self-check, not an outside audit.

| Risk | Control | Checked by |
|---|---|---|
| Code in a typed formula | Own parser with an allowed list; content policy blocks `eval` | Tests |
| Script in pasted data or a search | Inserted as text, not HTML | Browser tests |
| Very large input | Limits on rows, matrix size, replicates and time | Browser tests |
| Supply chain | Lockfile, pinned actions, Dependabot, weekly audit | Workflows |
| Workflow misuse | Read-only by default; write access only for deploy, literature branch and releases | Review of `.github/workflows` |
| Push to the wrong repository | Pre-push hook and CI check | `npm run verify:isolation` |
| Leaked secret | None are used | Pattern search of the repository |

**Accepted risk:** the content policy allows inline scripts, because Astro and the theme switch need them. No visitor text is ever put into a script.
