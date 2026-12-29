# Owner guide

**Each month (about 15 minutes)**
1. Open the Actions tab. Every workflow should be green.
2. Look at Dependabot pull requests. Merge one if its checks pass.
3. Read the candidates on the `automation/literature` branch and note any worth using.

**If something fails**
- *Nightly:* a package or server problem, or a real change in a reference value. Read the lines marked "differ".
- *Weekly citations:* Crossref is sometimes busy. Run it again before changing anything.
- *Deploy:* the last good site stays online.

**Change content**
- Concepts and theorems: Markdown files in `mathematics/`.
- Papers: `research/investigations/`, then `scripts/reproduce/build_papers.py`.
- A correction: add `{"date", "page", "what"}` to `src/data/corrections.json`.

**Take a page or tool down:** delete its file or entry and push. The link check lists any page that still points to it.

**Go back to an older version:** `scripts/recover/rollback.md`.

**Release:** change `CHANGELOG.md` and the version in `package.json` and `CITATION.cff`, then `git tag vX.Y.Z && git push origin vX.Y.Z`.
