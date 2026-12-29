# Contributing

**Found an error?** Open a "Report an error" issue. A counterexample, calculation or reference is the most useful thing you can send. Confirmed errors go in the public corrections list.

**Changing code or content**

1. Work on a branch and open a pull request.
2. Run `npm run check:types`, `npm test`, `npm run build` and `npm run verify:links`.
3. A new numerical function needs reference values from independent software in `validation/`, not values copied from our own output.
4. A new theorem page needs a statement, assumptions, a proof or a clearly labelled sketch, a counterexample or limit, and references.
5. A new study needs a protocol committed before its confirmatory run. Label later ideas exploratory.
6. A reference must resolve: add its DOI to `research/literature/dois.json` and run `scripts/literature/verify_references.py`.

Do not submit exam questions, assignment solutions, restricted course material, private data, or anything whose licence you cannot name. Say in the pull request if you used an AI tool.
