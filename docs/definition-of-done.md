# Definition of done

Follow these steps in order **inside the target application's own directory** (`apps/workspace/` or `apps/public-sites/<slug>/`), keeping all docs, assets, components, and tests strictly independent per [`AGENTS.md`](../AGENTS.md). Record evidence and explain inapplicable steps.

1. Link L1 and L2 acceptance criteria in `<app>/docs/specs/` and record requirement status.
2. Identify affected journeys, progress and remaining effort in `<app>/docs/journeys.md` before implementation.
3. Verify UI states in the relevant design reference when applicable.
4. Check HTML mocks in `<app>/docs/mocks/` at phone and desktop widths in both themes.
5. Reuse `<app>/docs/design-system/` tokens and implement missing components inside `<app>/` (workspace: `apps/workspace/frontend/projects/components/`; public site: `apps/public-sites/<slug>/src/components/`).
6. Check `<app>/docs/detailed-designs/` and document decisions before coding.
7. Trace acceptance tests in `<app>/tests/` to L2, observe failure, implement, refactor and run `npm test`.
8. Update `<app>/docs/` requirements, journeys, issue, epic and index. Commit by issue number and push green changes to `main`.

Count only verified end-to-end behavior. Name remaining work for partial requirements. A completed journey has zero remaining effort. Close epics when all children pass.
