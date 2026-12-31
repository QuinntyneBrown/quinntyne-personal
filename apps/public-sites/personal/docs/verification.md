# Personal Public Website verification

Run this application's tests independently with:

```sh
npm run build -- personal
npm run test:personal
```

- Journeys: J48, J49, J50, J51, J52, J53 (see [journeys.md](journeys.md))
- Specs: [L1](specs/L1.md) · [L2](specs/L2.md)
- Detailed design: [detailed-designs](detailed-designs/README.md)
- Mocks: [mocks](mocks/README.md)
- Build contract: repo-level `docs/public-sites-build.md`

The Home hover tests trace to L2-040 and check the approved animation timing, light and dark hover colors, and reduced-motion override on the hero action, header navigation, and work links. [Issue 044](issues/044-personal-home-0home.md)

The Home portrait regression checks the JPEG bytes in both rendered and static HTML. Two native light-theme captures at 1280 × 900 and DPR 1 produced a zero-difference portrait crop against the approved Home frame. [Issue 044](issues/044-personal-home-0home.md)

The Photography viewer regression checks its viewport bounds and border at phone and desktop widths in both themes. Two native light-theme desktop captures produced a zero-difference left-edge crop against the approved open viewer. [Issue 049](issues/049-personal-photography-showcase-modal-0photography.md)

The mobile footer regression checks stacked control placement and minimum target dimensions at 390 and 670 CSS pixels in both themes. The 390 × 844 light-theme captures match the approved page heights for Home, Consulting and Photography. [Issue 051](issues/051-personal-website-responsive-layout-accessibility-and-se.md)

### Historical evidence for 046 · Open Source layout on M5

Build Personal and run node --test --test-name-pattern="repository actions" apps/public-sites/personal/tests/personal.test.js from the repository root. Compare source.html after fonts load in Chromium at DPR 1 against the source mobile, tablet and desktop light frames in audit 83a5b216. The references.zip SHA-256 is 8cbe3b3ce94f5b8011cb8735e03316d9dbd6bcad3555e8538f93eda5877776e9. Count any changed RGB pixel and any missing or extra pixel once.

| Viewport | Before | After |
| --- | ---: | ---: |
| 390 × 844 | 79,470 | 36,446 |
| 768 × 1024 | 136,020 | 38,006 |
| 1280 × 900 | 171,552 | 43,333 |

The three page heights match. Full images still differ. Repeat captures were byte-identical at each width. Dark mode checks cover geometry only.

## Standalone extraction

Issue [115](issues/115-standalone-personal.md) verifies the site with npm ci, Chromium installation, npm run build, npm run test:personal, npm run test:isolation and npm test. The standalone comparison uses the same Chromium to render all generated Personal routes from the source and extraction at desktop and mobile widths in light and dark mode.

The [Personal gateway acceptance suite](../tests/local-gateway.test.js) runs through both `npm run test:personal` and `npm test`. Its [L2-048](specs/L2.md#l2-048) checks cover a trusted HTTPS connection to `quinntyne.local`, the HTTP upgrade, the site's security headers, and legacy Photography prefixes with and without a path or query. The [asset notices](design-system/README.md#asset-notices) link each bundled showcase JPEG to the source image and license.
