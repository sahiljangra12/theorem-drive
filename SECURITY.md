# Security

**Report a problem privately** with GitHub's "Report a vulnerability" button on the Security tab if it is available, or open an issue that says only that you have a security report, without details.

## How the site is protected

- Static files only. There is no server, account, database, tracking or API key.
- A content security policy allows scripts from this site only and blocks `eval`.
- Typed formulas go through our own small parser with a fixed list of functions. They are never run as code.
- Uploaded or pasted data is read as numbers and text, in the browser. It is never run or sent anywhere.
- Simulations have limits on size and time, run in a worker and can be cancelled.
- Workflows use read-only permission unless a job needs more, and every action is pinned to a full commit hash.

## Known

`npm audit` reports moderate advisories in `css-what`, reached through `svgo` and `astro`. The package is used only while building our own files and is not sent to visitors. There is no non-breaking fix yet. The weekly job fails on anything rated high.
