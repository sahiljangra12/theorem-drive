# Architecture

A static site. Astro turns content files and data into HTML at build time. Small TypeScript modules run the tools in the browser.

```
mathematics/ research/ src/data/  ->  src/lib (load, check, render)  ->  src/pages  ->  dist/ -> GitHub Pages
src/engine (pure functions)       ->  src/labs (tools)               ->  loaded only when a tool is on screen
validation/ (Python, R)           ->  tests/ compare with src/engine
```

- **Engine.** Pure functions with no page access, so the same code is tested, used by the tools and used for the second run of each study.
- **Loading.** `src/labs/boot.ts` starts a tool when it nears the screen. Space is reserved first, from `src/data/heights.json`.
- **Heavy work.** Monte Carlo runs in a Web Worker with progress and cancel.
- **Formulas.** KaTeX runs at build time and outputs HTML and MathML. An invalid formula stops the build.
- **Themes.** CSS variables. Dark is the default.
- **Search.** A small index file, searched in the browser.
