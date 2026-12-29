# TheoremDrive

**Accelerating scientific discovery.** Interactive mathematics, statistics and reproducible computational research. A division of Sahil Lab.

Live site: <https://sahillab.com/theorem-drive/>

![TheoremDrive](public/branding/og.png)

## What is here

- 25 concept pages, 21 theorem pages and 19 probability distributions
- 11 laboratories, 48 small experiments, 15 statistical calculators and 8 research challenges
- 12 datasets with sources, licences and limits
- 12 notebooks in Python, each repeated in R
- 3 simulation studies with protocols fixed before the runs, released as working papers

The working papers are **not peer reviewed**, and no outside specialist has checked the mathematics yet. The site says so on each page.

## Run it

Needs Node 22 and, for the checks, Python 3.13.

```sh
npm ci
npm run dev          # local site
npm test             # mathematics, statistics and simulation tests
npm run build        # static site in dist/
npm run verify:links
pip install -r requirements.txt && playwright install chromium
npm run test:e2e     # browser tests
```

## Where things are

| Folder | Contents |
|---|---|
| `src/engine` | Numerical code: linear algebra, distributions, inference, regression, causal, Bayes, simulation |
| `src/labs` | The interactive tools |
| `mathematics` | Definitions, theorems and Lean proofs |
| `research` | Protocols, papers, results, references and notebooks |
| `validation` | Independent Python and R reference values |
| `tests` | Automated tests |
| `docs` | Architecture, methods, operations |

Current state: [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md). Limits: [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md). Maintenance: [docs/operations/maintenance-guide.md](docs/operations/maintenance-guide.md).

## Licences

Code: MIT. Original text, figures and synthetic data: CC BY 4.0. Public datasets keep their own licences, listed in [DATA-LICENSES.md](DATA-LICENSES.md).
