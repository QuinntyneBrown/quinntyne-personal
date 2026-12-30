# 114 — Reconcile Personal visual references with production requirements

**Status:** Open · **Type:** Slice · **Journey:** J48–J53 · **Effort:** TBD

## Goal

Make the unverified Personal states independently comparable without dropping required controls.

## Requirements

[L1-013](../specs/L1.md#l1-013) and [L2-040 through L2-047](../specs/L2.md#l2-040). Preserve the repository links in L2-042 and all three email subjects in L2-046.

## Design

- [x] Requirements and journey baseline
- [ ] Obtain approved theme and state frames with production controls
- [ ] Reconcile the HTML mocks and design system with those frames
- [ ] Document remaining differences by screen and renderer in detailed design
- [ ] Add failing regressions for verified defects, implement and run npm test
- [ ] Repeat native captures, verify hashes and update evidence

## Notes

M5 audit 83a5b216-2339-43a8-92a0-8ef16caf9f75 reported 32 differing full pages and 214 records without matching approved references out of 300 records. The light Source and Contact exports omit required actions. The standalone mocks are placeholders. Keep dark and unapproved interaction states unverified until corresponding designs are available. Identify unreachable states separately.

[046](046-personal-open-source-listing-0source.md) fixes listing height. The [measurements](../verification.md) still show differences. Replacing the Photography WebP images with the local JPEGs in a browser trial still left 528,011 desktop pixels different. Check original media and rendering settings before changing the asset pipeline. Compare text rendering independently of the image regions. Never promote a current app screenshot to an approved reference.
