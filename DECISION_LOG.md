# Decision log

| Date | Decision | Why |
|---|---|---|
| 2026-12-29 | Address is `sahillab.com/theorem-drive/` | GitHub sends every project page of this account to that domain already. No CNAME file or DNS change is needed. |
| 2026-12-29 | Astro with plain TypeScript, no React | Smaller pages. No tool needed a framework. |
| 2026-12-29 | One `src/engine` folder, not separate packages | One site uses it. Splitting would add upkeep with no user benefit. Folder names in the directive were "equivalent to". |
| 2026-12-29 | Own SVG chart code, no D3 or Plot | Full control over labels, tables and keyboard use, with less code to download. |
| 2026-12-29 | Protocols committed before confirmatory runs | The commit order proves it (`8e13f42`). |
| 2026-12-29 | Publish the three studies as working papers marked "Not peer reviewed" | The directive asks for publication and also for human review. The label is honest and the owner can withdraw them at any time. |
| 2026-12-29 | Literature search writes to a separate branch | Unread search results must not reach the site. |
| 2026-12-29 | Literature job runs twice a week, not daily | Enough for a monthly topic, and kinder to free public services. |
| 2026-12-29 | No visual-difference tests | They fail on harmless font changes. Overflow, contrast and layout are measured directly. |
