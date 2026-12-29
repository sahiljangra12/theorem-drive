# Next actions

**Needs the owner**
1. Find a statistician or mathematician to review the three working papers, then the theorem pages.
2. Decide whether the papers should stay public while review is outstanding.
3. Ask a lawyer about the name if it will be used commercially.

4. Create the first release tag: `git tag v1.0.0 && git push origin v1.0.0`. This saves a restorable copy of the site.

**Technical**
1. Test in Firefox and Safari, on a real iPhone and iPad, and with VoiceOver.
2. Read the January literature candidates on the `automation/literature` branch.
3. Write the January protocol (bias and variance) before running anything.
4. Remove the version overrides in `package.json` when SVGO updates its own dependencies.
5. Review the open Dependabot request for Python packages. New versions can move the last digits of stored results, so rebuild the notebooks and studies if you merge it.
