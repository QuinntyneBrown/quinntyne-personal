# 046 — Personal Open Source Listing (`0Source`)

**Status:** Completed · **Type:** Slice · **Journey:** J50 · **Effort:** 3 days

## Goal

Compare projects, inspect details and follow links to GitHub. Apply the linked criteria within this scope.

## Requirements

[L1-013](../specs/L1.md#l1-013) · [L2-042 acceptance criteria](../specs/L2.md#l2-042)

## Design

[Detailed design](../detailed-designs/browse-open-source-projects/README.md)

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

The approved Open Source screen ([Open source](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=aTWxLxRiZsDtaidwxxweqs)) uses a strong rule at the top of the list and softer rules between projects. The selector follows list order across the wrappers added for the GitHub links required by L2-042. The standalone mock is a placeholder. The browser regression test checks the separator hierarchy in both themes.

### M5 audit 83a5b216

The three required GitHub links extend the list past the approved footer position. Preserve each external action and the separate detail button while bringing the list back to its approved height.

The browser regression failed at 1232 versus 1145 px on phone. Using the row inset for a 24 px action and allowing 40ch for stacked descriptions restored heights of 1145, 1160 and 923 px across phone, tablet and desktop in both themes. The first project now fits on one line on tablet. The external links and detail buttons remain separate. Two light captures per width matched each other. See [verification](../verification.md) and [remaining reference gaps](114-parity-references.md).
M5 verification passed 172/172 with npm test -- --test-concurrency=2, including app isolation and both themes. The updated backlog link test also passed separately.
