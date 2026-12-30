# 049 — Personal Photography Showcase Modal (`0Photography`)

**Status:** Completed · **Type:** Slice · **Journey:** J52 · **Effort:** 3 days

## Goal

Browse featured photographs on the personal site. Apply the linked criteria within this scope.

## Requirements

[L1-013](../specs/L1.md#l1-013) · [L2-045 acceptance criteria](../specs/L2.md#l2-045)

## Design

[Detailed design](../detailed-designs/view-photography-showcase/README.md)

## Definition of done

- [x] Requirements and acceptance criteria
- [x] Journey baseline
- [x] Magic Patterns states
- [x] Responsive HTML mocks
- [x] Design system
- [x] Detailed design
- [x] Failing acceptance tests, implementation and green npm test
- [x] Evidence and status updates

## Notes

Dependencies — none. [Parent epic](113-personal-public-website.md) · Completion rules (`docs/definition-of-done.md`)

Verified the Magic Patterns frame and generated static HTML with tests/personal.test.js and tests/public-access.test.js. Browser coverage includes five widths and both themes.

The approved Photography viewer opens with a full-bleed dark surface. Resetting the browser’s 3 px dialog border reduced the 32 × 900 native left-edge crop from 2,874 differing pixels to zero at 1280 × 900 and DPR 1. The Photography HTML mock is a placeholder. The full scene still differs from the approved preview.
