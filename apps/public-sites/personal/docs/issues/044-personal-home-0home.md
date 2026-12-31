# 044 — Personal Home (`0Home`)

**Status:** Completed · **Type:** Slice · **Journey:** J48 · **Effort:** 3 days

## Goal

Discover Quinntyne’s work and choose a section to explore. Apply the linked criteria within this scope.

## Requirements

[L1-013](../specs/L1.md#l1-013) · [L2-040 acceptance criteria](../specs/L2.md#l2-040)

## Design

[Detailed design](../detailed-designs/navigate-personal-home/README.md)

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

The [approved Home screen](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=khjHdRGnhDyRdRN3r3xQ2p) ([Home](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=khjHdRGnhDyRdRN3r3xQ2p)) defines a 180 ms color transition on buttons and links. The standalone Home HTML is a placeholder, so the Magic Patterns preview and source govern this interaction. The hero's “More about me” button animates between the current theme's colors. The regression test covers timing, endpoint colors and reduced motion.

The shared navigation and Home work links use the same 180 ms easing, including the expanded mobile menu. The light and dark hover colors and reduced-motion behavior are covered by the Home navigation regression.

### Home portrait fidelity

The approved Home frame uses the original public profile JPEG. The local JPEG matches those bytes. Preserving the source bytes in the bundled Home asset reduced the desktop portrait crop from 201,523 differing pixels to zero at 1280 × 900 and DPR 1. The full page still differs at 39,480 pixels. The Home HTML mock is a separately rendered placeholder.
