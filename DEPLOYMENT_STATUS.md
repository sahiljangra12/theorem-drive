# Deployment status

| | |
|---|---|
| Address | <https://sahillab.com/theorem-drive/> |
| Status | DEPLOYED, LIVE VERIFIED on 2026-12-29 |
| Source | Branch `main`, by the "Validate and deploy" workflow |
| Version | 1.0.0. The release tag has **not** been created (the build session could not push tags). To go back, see `scripts/recover/rollback.md` |

**Checked on the live site (2026-12-29):** all 185 pages in the sitemap and all 27 dataset, notebook and paper files loaded. All 12 dataset checksums matched. An unknown address returned 404. The homepage animation ran, and a 5,000-replicate simulation finished in the background worker.

**Full browser suite (Chromium):** 185 pages with 0 accessibility violations, 1,019 layout checks from 320 to 3440 pixels with 0 overflow, 0 script errors, 11 of 11 tool groups passed.

**Build and deploy time:** about 5 minutes a push. **Built size:** 13 MB.

## Isolation

- Every push from this project went to `sahiljangra12/theorem-drive`. A pre-push hook and a CI check enforce this.
- There is no CNAME file. No DNS, Netlify or other repository setting was touched.
- Several sibling repositories received commits from their own automation or development on the same day. None came from this project, and none changed a CNAME file.
