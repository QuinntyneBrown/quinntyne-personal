# 051 — Personal Website Responsive Layout, Accessibility and Security ([Quinntyne Brown](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=wLA5drg4JRYvaa1siW3n8q))

**Status:** Completed · **Type:** Slice · **Journey:** J48 J49 J50 J51 J52 J53 · **Effort:** 3 days

## Goal

Discover Quinntyne’s work and choose a section to explore. Learn about Quinntyne’s professional background on the personal site. Compare projects, inspect details and follow links to GitHub. Review available services and start a topic-specific enquiry. Browse featured photographs on the personal site. Open a prefilled email or copy the contact address. Apply the linked criteria within this scope.

## Requirements

[L1-013](../specs/L1.md#l1-013) · [L2-047 acceptance criteria](../specs/L2.md#l2-047)

## Design

[Detailed design](../detailed-designs/initiate-personal-contact/README.md)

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

The mobile Home, Consulting and Photography pages were each four pixels taller than their approved frames at 390 × 844 and DPR 1. The shared stacked footer now follows the approved row spacing and keeps its secondary controls at least 24 × 24 CSS pixels. Page heights match at that viewport. Pixel differences elsewhere on the pages remain open.
