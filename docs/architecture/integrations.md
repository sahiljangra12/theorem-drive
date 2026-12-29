# Interface for other Sahil Lab divisions

Read-only and optional. TheoremDrive works alone and assumes nothing about whether another division is running. No other repository was changed to make this.

**Endpoint:** `https://sahillab.com/theorem-drive/catalog.json`, schema name `theoremdrive.catalog/1`

| List | Fields |
|---|---|
| `datasets` | `id, title, license, kind (public or synthetic), rows, sha256, csv, page` |
| `notebooks` | `id, title, status, rCheck, results, ipynb` |
| `papers` | `id, title, peerReviewed, humanReviewed, page, pdf` |
| `concepts` | `id, title, page` |
| `theorems` | `id, title, proof (full or sketch), page` |
| `experiments` | `id, title, area, page` |

**Rules for users of the file.** Check `schema` first. Fields may be added within version 1, but not removed or given a new meaning. Compare `sha256` after a download. Show `peerReviewed` and `humanReviewed` wherever a paper is shown.

| Division | Possible use (none is built) |
|---|---|
| AsankhOrbit | `gdp-population`, `energy-emissions`, the country panel notebook |
| ProofGravity | Fixtures, protocols and results as reproduction examples |
| StrataDynamo | `mauna-loa-co2`, `global-temperature` |
| VitalParallax | Interval, power and diagnostic-test methods for population data |
| TensorIgnition | Regularisation, validation and calibration functions in `src/engine/ml.ts` |
| BodhFoundry | Concept pages, experiments, synthetic datasets |
| NaadForge | Figures and results for narrated explanations |
