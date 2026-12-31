# Navigate personal home

> Historical design proposal from the monorepo. See the [current design index](../../design-reference.md) and [verification](../../verification.md).

## Overview

The personal public website ([Quinntyne Brown](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=wLA5drg4JRYvaa1siW3n8q), represented as `www.quinton.com` in workspace publishing mocks) is an anonymous, static, read-only web property published independently from Quinntyne Life OS. No workspace backend, authentication endpoint, or server-side database runs behind the public site. The home screen (`0Home`, screen [Home](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=khjHdRGnhDyRdRN3r3xQ2p)) serves as the primary landing entry point for visitors, presenting Quinntyne's introduction and direct links to every work area on the site.

This document uses three local terms defined below:

- **work-area link** — primary navigation anchor on `0Home` targeting one of the five personal site destinations (`0About`, `0Source`, `0Consulting`, `0Photography`, or `0Contact`)
- **static site bundle** — prebuilt directory of HTML documents, CSS stylesheets, client scripts, fonts, and public assets delivered read-only over HTTPS without workspace APIs
- **theme token set** — light or dark colour and typography custom-property palette enforcing WCAG AA contrast across all seven personal website screens

When a visitor opens `0Home`, the browser renders the introduction and all five work-area links in logical `Tab` order across extra small (`< 576 px`) through extra large (`>= 1200 px`) viewports in either light or dark theme. Activating any link by pointer or keyboard (`Enter`) transitions locally to the target screen within `100 ms` without blocking network calls.

## Description

The Home portrait bundles the original, app-local JPEG as a data URL so the browser decodes the same bytes as the approved frame. The static HTML includes the portrait before hydration, and the existing image CSP permits data URLs. The regression test checks the bundled bytes against the source JPEG.

In the stacked footer, the secondary controls extend two pixels beyond either side of their text line in the block direction. This preserves 24 px targets without expanding the approved row spacing.

This repository currently contains requirements specifications (`docs/specs/L1.md`, `docs/specs/L2.md`), workspace publishing mocks (`docs/mocks/pages/sites/default.html`, `docs/mocks/pages/page-editor/www-quinton-com.html`, `docs/mocks/pages/history/www-quinton-com.html`, `docs/mocks/pages/new-site/view-6-personal.html`), and shared CSS tokens (`docs/mocks/assets/tokens.css`, bundling `DM Sans` and `DM Serif Display` WOFF2 fonts and `prefers-reduced-motion: reduce` overrides). No static HTML mocks for `0Home`–`0Contact` and no production personal-site source code exist in the repository yet. Every runtime component, controller, and data type described below is a **proposed** type introduced by this design.

The vertical slice spans static asset delivery, the browser presentation layer, and client-side routing and theme state:

- **`PersonalSiteShell`** *(proposed UI shell component)* — renders semantic page landmarks (`<header>`, `<nav>`, `<main>`), the `Skip to content` target, visible focus indicators, and responsive layout containers across `XS` (`< 576 px`), `SM` (`>= 576 px`), `MD` (`>= 768 px`), `LG` (`>= 992 px`), and `XL` (`>= 1200 px`) so `scrollWidth <= clientWidth` holds at every breakpoint.
- **`PersonalHomePage`** *(proposed UI view for `0Home`)* — renders the public title, Quinntyne's introduction copy, and the five ordered `WorkAreaLink` elements (`0About`, `0Source`, `0Consulting`, `0Photography`, `0Contact`) with accessible names in logical `Tab` order.
- **`StaticRouteController`** *(proposed client controller)* — handles pointer and keyboard `Enter` navigation across the seven personal screens using preloaded static route entries within `100 ms` locally and without blocking network requests. It owns `HomeRouteState` (`Initializing`, `Rendered`, `Navigating`, `FallbackHome`). When a visitor requests an unrecognized path, the controller transitions to `FallbackHome` and restores `0Home` without an uncaught error.
- **`ThemeAndMotionController`** *(proposed client controller)* — resolves `ThemeMode` (`Light`, `Dark`) from the active theme attribute or OS preference (`prefers-color-scheme`), applies the matching CSS token set (aligned with `docs/mocks/assets/tokens.css` WCAG AA contrast thresholds: `>= 4.5:1` for normal text and `>= 3:1` for large text and UI controls), and evaluates `MotionPreference` (`Standard`, `Reduced`). Under the **proposed production policy** in `L2-047`, when `prefers-reduced-motion: reduce` is active, the controller disables non-essential screen transitions or caps their duration at `<= 10 ms`.
- **`StaticContentManifest`** *(proposed immutable data model)* — static payload compiled offline during workspace release generation containing `HomeIntroduction` and the ordered list of five `WorkAreaLink` records, with zero workspace identifiers, private notes, or API URLs.
- **`HomeIntroduction`** *(proposed value object)* — holds `publicTitle: string`, `introCopy: string`, and `searchDescription: string`.
- **`WorkAreaLink`** *(proposed value object)* — holds `areaId: WorkAreaId`, `label: string`, `routePath: string`, `screenId: string`, and `orderIndex: number`.
- **`ViewportClass`** *(proposed enumeration)* — `XS`, `SM`, `MD`, `LG`, `XL`.

### State transitions and failure handling

- **Route transitions:** `Initializing` transitions to `Rendered` once static HTML, CSS tokens, and manifest entries mount. Activating a `WorkAreaLink` transitions `Rendered -> Navigating -> Rendered` on the destination screen within `100 ms` locally. An unknown route slug transitions `Navigating -> FallbackHome -> Rendered` on `0Home`.
- **Theme and motion transitions:** `ThemeMode` toggles cleanly between `Light` and `Dark` without layout overflow or unrequested network calls. `MotionPreference` transitions between `Standard` and `Reduced` when `prefers-reduced-motion` changes (`[Proposed production policy]` `<= 10 ms`).
- **Degraded asset failures:** If a webfont (`DM Serif Display` or `Instrument Serif`) fails to load or stalls, `font-display: swap` renders readable fallback typography without blocking interactive controls. If a linked static route payload is unavailable, `StaticRouteController` keeps `0Home` operable and presents a recoverable inline notice without mutating browser storage.
- **Static client-only security boundary:** `0Home` issues zero workspace API requests, writes zero personal data to `localStorage`, `sessionStorage`, IndexedDB, or cookies, and executes no server-side scripts.

### Open design decisions

- Production frontend framework or zero-framework static HTML strategy: `<TO SUPPLY>`
- Canonical static URL paths for `0Home`, `0About`, `0Source`, `0Consulting`, `0Photography`, and `0Contact`: `<TO SUPPLY>`
- Public static hosting provider or CDN: `<TO SUPPLY>`

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-040` | `L1-013` | The personal website home screen (`0Home`) must present Quinntyne's introduction and primary navigation links to all work areas (`0About`, `0Source`, `0Consulting`, `0Photography`, and `0Contact`) in both light and dark themes. |
| `L2-047` | `L1-013` | All seven personal public website screens must enforce responsive layout across XS–XL viewports, keyboard accessibility, WCAG AA contrast in light and dark themes, non-shifting media rendering, and static client-only security boundaries. |

## Diagrams

### System context

A public visitor loads the personal public website over HTTPS and navigates from `0Home` to the site work areas. The static website runs entirely in the visitor's browser with no runtime dependency on the Quinntyne Life OS workspace.

![C4 system context for navigating personal home](diagrams/c4-context.png)

### Containers

The static web host serves prebuilt HTML, CSS, JavaScript, font, and asset files to the visitor's browser, where the static web application renders `0Home` and resolves local route transitions with zero backend API calls.

![C4 container view for navigating personal home](diagrams/c4-container.png)

### Components

Inside the personal website static application, `PersonalSiteShell` wraps `PersonalHomePage`, while `StaticRouteController` and `ThemeAndMotionController` coordinate local navigation, light/dark token application, and reduced-motion rules against `StaticContentManifest`.

![C4 component view for navigating personal home](diagrams/c4-component.png)

### Class structure

`PersonalHomePage` composes `HomeIntroduction` and five ordered `WorkAreaLink` entries from `StaticContentManifest`, delegates navigation to `StaticRouteController`, and coordinates theme, viewport, and motion states through `ThemeAndMotionController`.

![Class diagram for navigating personal home](diagrams/class-structure.png)

### Behaviour — load home and navigate to a work area

On initial load, the browser fetches static assets once, renders `0Home` in logical `Tab` order (`L2-040`), and handles pointer or keyboard `Enter` activation of any work-area link within `100 ms` locally without blocking network calls (`L2-040`, `L2-047`).

![Sequence diagram for loading home and navigating to a work area](diagrams/sequence-load-and-navigate-home.png)

### Behaviour — adapt theme, viewport, reduced motion and route fallback

`ThemeAndMotionController` applies light or dark WCAG AA tokens across XS–XL viewports (`L2-047`) and enforces the proposed production policy capping transitions at `<= 10 ms` under `prefers-reduced-motion: reduce`, while `StaticRouteController` recovers safely from unknown routes and webfont failures (`L2-040`, `L2-047`).

![Sequence diagram for adapting theme, viewport, reduced motion and route fallback](diagrams/sequence-adapt-theme-and-viewport.png)

## Public runtime

Build the supplied Magic Patterns screens as isolated, client-only static assets with local images and fonts. Navigation uses in-memory state. The rendered HTML snapshots also serve as phone and desktop mocks in both color schemes. No private service, analytics or browser persistence is required.
