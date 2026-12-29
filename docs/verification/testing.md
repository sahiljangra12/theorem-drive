# Verification

| Command | What it does |
|---|---|
| `npm test` | Reference values, properties, challenges, experiments |
| `npx vitest run --config vitest.repro.config.ts` | Second implementation of the studies |
| `python validation/python/make_fixtures.py` | Recompute Python references |
| `Rscript validation/r/make_fixtures.R` | Recompute R references |
| `python validation/python/compare.py old.json new.json` | Compare references |
| `lean mathematics/formal-proofs/TheoremDrive.lean` | Check formal proofs |
| `python scripts/literature/verify_references.py --check` | Check every DOI again |
| `python tests/e2e/run.py [quick]` | Real browser: accessibility, layouts, tools |

The full browser run writes its results to `src/data/quality.json`, which the site's accessibility page shows.
