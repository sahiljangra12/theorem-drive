# Research process

| Status | Meaning |
|---|---|
| Proposed | A question only |
| Protocol fixed | Design committed before the confirmatory run |
| Computed | Run once by the main program |
| Computationally reproduced | A second program gives the same answer within stated error |
| Human reviewed | A named person with relevant training has checked it |
| Peer reviewed | An outside journal or venue accepted it |

No study here has reached the last two. Papers have HTML, PDF, LaTeX, BibTeX and RIS versions. `scripts/reproduce/build_papers.py` builds them from `research/investigations/` and fails if a reference is not in the verified list.

A correction raises the version number and is added to `src/data/corrections.json`.
