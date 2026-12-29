# Security

**Report a problem privately** with GitHub's "Report a vulnerability" button on the Security tab if it is available, or open an issue that says only that you have a security report, without details.

## How the site is protected

- Static files only. There is no server, account, database, tracking or API key.
- A content security policy allows scripts from this site only and blocks `eval`.
- Typed formulas go through our own small parser with a fixed list of functions. They are never run as code.
- Uploaded or pasted data is read as numbers and text, in the browser. It is never run or sent anywhere.
- Simulations have limits on size and time, run in a worker and can be cancelled.
- Workflows use read-only permission unless a job needs more, and every action is pinned to a full commit hash.

## Dependencies

`npm audit` found no known problems on 2026-12-29. Astro's build tool SVGO asks for older versions of `css-what`, `css-select` and `domutils` that have published advisories, two of them rated high. `package.json` overrides them with patched versions, and the built site is identical file for file. Remove the overrides when SVGO updates. The weekly job fails on anything rated high.
