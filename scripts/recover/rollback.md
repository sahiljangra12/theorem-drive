# Restore an earlier version

1. Find the last good version: `git tag` or `gh release list`.
2. `git checkout main && git pull`, then `git revert --no-edit <bad commit>` (or `git revert <good>..HEAD` for several). This keeps history.
3. `git push`. The normal checks run and the older content is deployed in a few minutes.
4. If the checks themselves are broken, download the `theorem-drive-vX-site.tar.gz` release file, verify it with `sha256sum -c SHA256SUMS`, and publish its contents. That file is the complete built site.
5. Record what happened in `CHANGELOG.md`, and in `src/data/corrections.json` if readers saw a wrong result.
