# Scheduled work

| Workflow | When (New York) | What it does | Can change |
|---|---|---|---|
| Validate and deploy | Every push | All fast checks, then publish | The live site, from `main` only |
| Nightly reference checks | 03:17 daily | Recomputes Python and R references, runs the tests, repeats part of each study | Nothing |
| Literature discovery | 12:07 Monday and Thursday | Saves titles and links on this month's topic | Branch `automation/literature` only |
| Weekly reproducibility review | 04:23 Sunday | Notebooks, studies, formal proofs, citations, full browser tests, audit | Nothing |
| Archive release | On a version tag | Saves the built site and checksums | Release files |

**Clock changes.** GitHub schedules use UTC, so each job has a summer and a winter time. `scripts/validate/ny_gate.sh` lets only the right one continue. GitHub can start scheduled jobs late.

**Failure.** A failed job changes nothing and the live site stays as it was. GitHub emails the owner, depending on notification settings. Re-run it from the Actions tab.

**Pause.** Actions tab, pick the workflow, then "Disable workflow". GitHub also pauses schedules in a public repository after 60 days without activity, and emails first.

The weekly job re-runs TD-2026-03 but does not compare every digit, because rounding error differs between processors.
