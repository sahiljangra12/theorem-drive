# Reproduce everything

```sh
npm ci && pip install -r requirements.txt
micromamba create -y -f validation/r/environment.yml
python scripts/simulate/td_2026_01.py      # also _02 and _03
npx vitest run --config vitest.repro.config.ts
python research/notebooks/build.py
micromamba run -n r python validation/r/compare_notebooks.py Rscript
python scripts/reproduce/build_papers.py   # needs pandoc and pdflatex
python scripts/reproduce/build_status.py
```

Random seeds are fixed in the scripts. Package versions are pinned. The last digits can differ between processors, most of all in TD-2026-03. `validation/data-build/build_datasets.py` needs the original source files, whose addresses and checksums are in `src/data/datasets.json`.
