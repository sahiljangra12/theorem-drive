# Automation status

Checked 2026-12-29. Each workflow was started once by hand. The first run by schedule had not happened yet at that time, so look at the Actions tab for the latest result.

| Workflow | First successful run | Took | Next by schedule (New York) |
|---|---|---|---|
| Validate and deploy | 2026-12-29 | 5 min | Next push |
| Nightly reference checks | 2026-12-29 (by hand) | 2 min | 30 December 2026, 03:17 |
| Literature discovery | 2026-12-29 (by hand) | 1 min | 31 December 2026, 12:07 |
| Weekly reproducibility review | 2026-12-29 (by hand) | 13 min of machine time | 3 January 2027, 04:23 |
| Archive release | On tag `v1.0.0` | 1 min | Next version tag |

**Expected use:** about 125 minutes a month for scheduled work, plus 5 minutes a push. This is free for a public repository on standard runners.

**Remaining:** nothing is needed to keep these running. GitHub pauses schedules after 60 days with no repository activity.
