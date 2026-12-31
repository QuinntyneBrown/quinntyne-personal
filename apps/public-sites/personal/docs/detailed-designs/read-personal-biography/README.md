# Read personal biography

> Historical design proposal from the monorepo. See the [current design index](../../design-reference.md) and [verification](../../verification.md).

## Overview

The personal biography screen (`0About`, screen [About](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=cpBXzLgSYwneo3rUgnhhSP)) sits inside the personal public website ([Quinntyne Brown](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=wLA5drg4JRYvaa1siW3n8q)) and provides visitors with Quinntyne's background together with a direct path to selected photographs. Like the rest of the personal site, `0About` runs strictly as a static, anonymous, read-only client view served over HTTPS with no Quinntyne Life OS workspace backend, database, or server-side API.

This document defines two local terms at first use:

- **biography document** — static editorial narrative on `0About` presenting Quinntyne's personal background and practice
- **selected-photographs link** — keyboard-focusable anchor on `0About` routing the visitor either to the local `0Photography` showcase or to the standalone public photography portfolio (`h4TRcp6wwoWg5vNibS1813`)

A visitor arriving from `0Home` or a direct bookmark reads the biography across any viewport from extra small (`< 576 px`) through extra large (`>= 1200 px`) in either light or dark theme without horizontal page overflow, then activates the selected-photographs link via pointer or keyboard to enter the photography view cleanly without error.

## Description

Existing repository artifacts supply requirements (`docs/specs/L1.md`, `docs/specs/L2.md`), shared CSS tokens (`docs/mocks/assets/tokens.css`, including `--layout-measure: 65ch`, light/dark tokens, and `prefers-reduced-motion: reduce`), and workspace editor references (`docs/mocks/pages/page-editor/www-quinton-com.html` showing the `About` tab for `www.quinton.com`). No static HTML mock for `0About` and no production personal-site code exist in this repository yet. All runtime types listed below are **proposed** types introduced by this design.

The slice cuts through static document delivery, browser rendering, and client-side link resolution:

- **`PersonalAboutPage`** *(proposed UI view for `0About`)* — renders the `BiographyDocument` inside a responsive reading measure (`max-width: 65ch`), applies WCAG AA light and dark typography tokens (`DM Serif Display` heading, `Instrument Serif` editorial accents, normal text `>= 4.5:1`, UI controls `>= 3:1`), and presents a keyboard-focusable `SelectedPhotographsLink` with an explicit accessible name and visible focus indicator.
- **`BiographyNavigationController`** *(proposed client controller)* — handles activation of `SelectedPhotographsLink` and maintains `BiographyViewState` (`Loaded`, `NavigatingLocal`, `NavigatingPortfolio`, `TargetFallback`, `ContentUnavailable`). For a local `0Photography` destination, it transitions locally within `100 ms` with zero network requests. For an external photography portfolio destination (`h4TRcp6wwoWg5vNibS1813`), it validates that the configured URL uses the `https://` scheme before handing navigation to the browser; if the URL is malformed or absent, it transitions to `TargetFallback` and routes to the local `0Photography` showcase without raising an error.
- **`StaticBiographyStore`** *(proposed read-only static module)* — exposes the prebuilt `BiographyDocument` and `PhotographyDestination` compiled offline into the static site bundle, containing zero private workspace fields or local API references.
- **`BiographyDocument`** *(proposed immutable model)* — holds `screenId: string`, `heading: string`, `paragraphs: string[]`, `portraitAlt: string`, and `selectedPhotographs: PhotographyDestination`.
- **`PhotographyDestination`** *(proposed value object)* — holds `targetKind: PhotographyTargetKind` (`LocalShowcase` | `ExternalPortfolio`), `label: string`, `href: string`, and `fallbackLocalPath: string`.
- **`BiographyViewState`** *(proposed enumeration)* — `Loaded`, `NavigatingLocal`, `NavigatingPortfolio`, `TargetFallback`, `ContentUnavailable`.

### State transitions and failure handling

- **Happy path transitions:** `Loaded` transitions to `NavigatingLocal` (`0Photography`, `<= 100 ms` locally) or `NavigatingPortfolio` (validated `https://` photography portfolio URL) when the visitor activates `SelectedPhotographsLink` by pointer or `Enter`.
- **Target fallback:** If an external photography portfolio URL fails scheme validation or is empty, `BiographyNavigationController` transitions `Loaded -> TargetFallback -> NavigatingLocal` so the visitor reaches `0Photography` without an error page.
- **Missing static fragment:** If the static biography payload fails to mount, `PersonalAboutPage` transitions to `ContentUnavailable`, preserves site navigation landmarks (`0Home`, `0Photography`), and displays a static fallback notice without invoking any workspace API or writing to browser storage.
- **Proposed production policy (reduced motion):** Under the **proposed production policy** in `L2-047`, when `prefers-reduced-motion: reduce` is enabled, screen transitions from `0About` disable non-essential animation or cap transition duration at `<= 10 ms`.

### Open design decisions

- Final editorial biography copy and portrait asset selection for `0About`: `<TO SUPPLY>`
- Production link target selection between local `0Photography` and the external photography portfolio hostname (`photography.quinton.com` in workspace mocks): `<TO SUPPLY>`
- Production frontend framework and static build toolchain: `<TO SUPPLY>`

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-041` | `L1-013` | The personal biography screen (`0About`) must present Quinntyne's biography and a direct link to selected photographs (`0Photography` / photography portfolio). |
| `L2-047` | `L1-013` | All seven personal public website screens must enforce responsive layout across XS–XL viewports, keyboard accessibility, WCAG AA contrast in light and dark themes, non-shifting media rendering, and static client-only security boundaries. |

## Diagrams

### System context

A public visitor reads Quinntyne's biography on `0About` and follows the selected-photographs link either within the personal public website (`0Photography`) or outward to the standalone public photography portfolio. No workspace backend participates at runtime.

![C4 system context for reading personal biography](diagrams/c4-context.png)

### Containers

The static web host serves prebuilt static assets for `0About` to the visitor's browser, where the static web application renders the biography and handles transitions to `0Photography` or the external photography portfolio.

![C4 container view for reading personal biography](diagrams/c4-container.png)

### Components

Inside the static web application, `PersonalAboutPage` reads `BiographyDocument` from `StaticBiographyStore` and delegates link resolution and fallback handling to `BiographyNavigationController`.

![C4 component view for reading personal biography](diagrams/c4-component.png)

### Class structure

`PersonalAboutPage` renders `BiographyDocument` and its `PhotographyDestination`, while `BiographyNavigationController` manages `BiographyViewState` transitions and validates destination targets.

![Class diagram for reading personal biography](diagrams/class-structure.png)

### Behaviour — read biography and open selected photographs

The visitor loads `0About` in light or dark theme across XS–XL viewports (`L2-041`, `L2-047`) and activates the keyboard-focusable selected-photographs link to reach `0Photography` within `100 ms` locally or open the validated `https://` photography portfolio (`L2-041`).

![Sequence diagram for reading biography and opening selected photographs](diagrams/sequence-read-biography.png)

### Behaviour — recover from invalid photography target, missing content and reduced motion

When an external photography target is malformed, `BiographyNavigationController` falls back cleanly to `0Photography` (`L2-041`), when biography content fails to mount `PersonalAboutPage` preserves navigation without workspace API calls (`L2-047`), and under `prefers-reduced-motion: reduce` (`[Proposed production policy]`) transition durations stay at `<= 10 ms` (`L2-047`).

![Sequence diagram for biography fallback and reduced motion](diagrams/sequence-biography-fallback.png)

## Public runtime

Build the supplied Magic Patterns screens as isolated, client-only static assets with local images and fonts. Navigation uses in-memory state. The rendered HTML snapshots also serve as phone and desktop mocks in both color schemes. No private service, analytics or browser persistence is required.
