# 115 — Extract the standalone Personal website

**Status:** Completed · **Type:** Slice · **Journey:** J48–J53 · **Effort:** 0 days

## Goal

Build and run Personal independently with its original experience and security policy.

## Requirements

[L1-013](../specs/L1.md#l1-013), [L2-040–047](../specs/L2.md#l2-040) and [standalone verification](../verification.md).

## Design

- [x] Requirements and acceptance criteria. Build and test from one checkout with only Personal present.
- [x] Journey baseline. Preserve J48–J53 and keep visual reconciliation in issue 114.
- [x] Magic Patterns states. See the [migrated frames](../design-reference.md).
- [x] Responsive HTML mocks. Retained the existing mocks and compared the generated pages in both themes.
- [x] Design system. Reused the existing tokens and styles.
- [x] Detailed design. Kept static routes and local gateway behavior with site-only tooling.
- [x] Acceptance tests, implementation and green npm test.
- [x] Evidence and status updates.

## Notes

The external photography link uses the existing Photography hostname directly, matching the old gateway redirect target. Original start IDs remain accepted. Issue 114 covers separate design-to-production visual reconciliation.
