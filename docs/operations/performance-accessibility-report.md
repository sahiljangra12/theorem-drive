# Performance and accessibility (2026-12-29)

**Lighthouse, local build, simulated phone and desktop, 8 page types**

| | Lowest | Highest | Target |
|---|---|---|---|
| Performance | 96 (homepage and inference laboratory, phone) | 100 | 95 |
| Accessibility | 100 | 100 | 100 |
| Best practices | 100 | 100 | 95 |
| SEO | 100 | 100 | 100 |

Homepage on a phone: largest paint 1.05 s, blocking time 241 ms, layout shift 0.

**Accessibility.** axe-core with WCAG 2.2 A and AA rules on every page. Current counts are in `src/data/quality.json` and on the [accessibility page](https://sahillab.com/theorem-drive/accessibility/). Automated checks find only some problems. No screen-reader user has tested the site, so we do not claim full conformance.

**Not measured:** INP on real visits, slow phones, Firefox and Safari.
