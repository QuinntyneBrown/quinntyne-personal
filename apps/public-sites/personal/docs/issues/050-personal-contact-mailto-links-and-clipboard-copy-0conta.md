# 050 — Personal Contact `mailto:` Links and Clipboard Copy (`0Contact`)

**Status:** Completed · **Type:** Slice · **Journey:** J53 · **Effort:** 3 days

## Goal

Open a prefilled email or copy the contact address. Apply the linked criteria within this scope.

## Requirements

[L1-013](../specs/L1.md#l1-013) · [L2-046 acceptance criteria](../specs/L2.md#l2-046)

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

The approved Contact frame ([Contact](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=xzV6vLgFfJReSDBWSHLyq2)) centers the email link and Copy button in one action row. The action row now has a dedicated class so additional topic links do not affect its layout. It wraps on narrow screens. The standalone mock is a placeholder and Magic Patterns governs the action layout. The topic links remain available under L2-046.
