# View photography showcase

> Historical design proposal from the monorepo. See the [current design index](../../design-reference.md) and [verification](../../verification.md).

## Overview

The personal photography showcase screen (`0Photography`, screen [Photography](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=wv1oPbTW4PwuYLGRL9geog)) within the personal public website ([Quinntyne Brown](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=wLA5drg4JRYvaa1siW3n8q)) introduces Quinntyne's photography through a fixed three-image showcase paired with an interactive modal viewer, a link to the standalone public photography portfolio (`h4TRcp6wwoWg5vNibS1813`), and a session contact link to `0Contact`. The screen runs entirely in the visitor's browser from prebuilt static HTML, CSS, JavaScript, and web-derivative image assets served over HTTPS, with no Quinntyne Life OS workspace backend, media API, or server-side session state.

This document defines three local terms at first use:

- **showcase triad** — fixed ordered tuple of three curated public photographs (positions `1`, `2`, and `3`) displayed as fixed-aspect thumbnail buttons on `0Photography`
- **showcase modal** — full-overlay dialog presenting one active photograph from the showcase triad together with `Previous`, `Next`, and `Close` controls
- **focus trap** — proposed production keyboard boundary confining `Tab` and `Shift+Tab` traversal strictly to interactive controls inside an open showcase modal until dismissal

In its default closed state, `0Photography` renders all three thumbnails with non-empty descriptive `alt` text and explicit aspect-ratio dimensions so thumbnails and modal transitions produce zero layout shift. Activating image `k` (`1`, `2`, or `3`) opens the modal on image `k` within `100 ms` locally; `Previous` and `Next` step cyclically across `1 <-> 2 <-> 3 <-> 1`; and `Close` or `Escape` dismisses the modal while returning keyboard focus to the triggering showcase control.

## Description

The native dialog fills the viewport with the theme’s viewer surface. Its component style removes the browser’s default border so the surface extends to the viewport edges. The dialog’s focus outlines remain on the interactive controls.

Existing repository artifacts supply the requirements (`docs/specs/L1.md`, `docs/specs/L2.md`), shared CSS tokens (`docs/mocks/assets/tokens.css`, including `--color-bg-backdrop`, `--z-modal`, light/dark tokens, and `prefers-reduced-motion: reduce`), workspace site editor references (`docs/mocks/pages/page-editor/www-quinton-com.html` showing the `Photography` tab and public image selection for `www.quinton.com`), and sample local JPEG assets under `docs/mocks/assets/`. No static HTML mock for `0Photography` and no production personal-site source code exist in the repository yet. Every runtime component, controller, and data model described below is a **proposed** type introduced by this design.

The vertical slice spans static asset delivery, the `0Photography` showcase grid, the modal viewer, cyclic index state, and keyboard focus management:

- **`PersonalPhotographyPage`** *(proposed UI view for `0Photography`)* — renders the three `ShowcasePhoto` thumbnail buttons in fixed-aspect containers (`width`, `height`, and CSS `aspect-ratio` preventing layout shift), the keyboard-focusable link to the standalone photography portfolio (`h4TRcp6wwoWg5vNibS1813`), and the keyboard-focusable session contact link to `0Contact` across `XS`–`XL` viewports in WCAG AA light and dark themes.
- **`ShowcaseModalDialog`** *(proposed UI modal component)* — renders `role="dialog"` and `aria-modal="true"` when open, displaying the active `ShowcasePhoto` inside a fixed-dimension stage (`CLS = 0`), its descriptive `alt` text, and keyboard-focusable `Previous`, `Next`, and `Close` controls with accessible names and visible focus rings.
- **`ShowcaseModalController`** *(proposed client state controller)* — owns `ShowcaseModalState` (`Closed`, `Open`), `activeIndex: ShowcaseSlideIndex` (`1 | 2 | 3`), and `triggerControlId: string | null`. Opening on index `k` transitions `Closed -> Open(k, triggerControlId)` within `100 ms` locally with zero network calls. `next()` maps `1 -> 2`, `2 -> 3`, and wraps `3 -> 1`. `previous()` maps `3 -> 2`, `2 -> 1`, and wraps `1 -> 3`. `dismiss()` transitions `Open -> Closed` and instructs `ModalFocusManager` to restore focus to `triggerControlId`.
- **`ModalFocusManager`** *(proposed client keyboard accessibility manager)* — records the triggering showcase button reference before opening, moves initial focus into `ShowcaseModalDialog`, handles `Escape` dismissal, and returns focus to the triggering control on close (`L2-045`). Under the **proposed production policy** in `L2-045`, it intercepts `Tab` and `Shift+Tab` keydown events while open to wrap focus strictly between the first and last focusable controls inside `ShowcaseModalDialog`.
- **`StaticShowcaseStore`** *(proposed read-only static module)* — exposes the immutable `ShowcaseTriad` (exact cardinality `3`), the validated `https://` photography portfolio link, and the local `0Contact` session route from the prebuilt static bundle.
- **`ShowcasePhoto`** *(proposed immutable value object)* — holds `slideIndex: ShowcaseSlideIndex` (`1 | 2 | 3`), `src: string`, `altText: string` (guaranteed non-empty), `intrinsicWidth: number`, `intrinsicHeight: number`, and `loadStatus: ImageLoadStatus` (`Loaded` | `DecodeFailed`).

### State transitions and failure handling

- **Open and close transitions:** `Closed -> Open(k)` on pointer click or `Enter`/`Space` on showcase image `k` (`1`, `2`, or `3`) settles within `100 ms` locally. `Open(k) -> Closed` on `Close` activation or `Escape` restores focus to the triggering showcase button (`triggerControlId`).
- **Cyclic navigation transitions:** While `Open`, `Next` transitions `1 -> 2`, `2 -> 3`, and `3 -> 1`; `Previous` transitions `3 -> 2`, `2 -> 1`, and `1 -> 3`. Every switch renders within `100 ms` locally with zero layout shift and zero unrequested network requests.
- **Image decode or load failure:** If a static showcase image fails to load or decode, `ShowcasePhoto.loadStatus` becomes `DecodeFailed`; both the thumbnail tile and `ShowcaseModalDialog` retain their fixed aspect-ratio box (`CLS = 0`) and render the photo's descriptive `altText` cleanly without collapsing layout or blocking `Previous`/`Next`/`Close` controls.
- **Out-of-range slide index or missing trigger reference:** If `open(k)` receives an index outside `{1, 2, 3}`, `ShowcaseModalController` clamps or rejects the call without entering an invalid state. If the recorded trigger element is no longer connected to the DOM when closing, `ModalFocusManager` moves focus to the `0Photography` heading or first showcase thumbnail button so keyboard focus is never lost to `document.body`.
- **Proposed production policies:** Focus trapping on `Tab` / `Shift+Tab` inside the open modal (`L2-045`) and disabling or capping non-essential modal and screen transitions at `<= 10 ms` under `prefers-reduced-motion: reduce` (`L2-047`) are preserved explicitly as **proposed production policies** for review.

### Open design decisions

- Final curated triad of three web-derivative photographs and their exact `alt` descriptions for `0Photography`: `<TO SUPPLY>`
- Canonical production hostname for the standalone photography portfolio link (`photography.quinton.com` in workspace mocks): `<TO SUPPLY>`
- Whether `ArrowLeft` / `ArrowRight` keyboard shortcuts supplement the `Previous` / `Next` controls inside `ShowcaseModalDialog`: `<TO SUPPLY>`

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-045` | `L1-013` | The personal photography showcase (`0Photography`) must render a three-image showcase (images `1`, `2`, and `3`) with a modal viewer supporting cyclic previous/next navigation, close dismissal, a link to the photography portfolio (`h4TRcp6wwoWg5vNibS1813`), and a session contact link (`0Contact`). |
| `L2-047` | `L1-013` | All seven personal public website screens must enforce responsive layout across XS–XL viewports, keyboard accessibility, WCAG AA contrast in light and dark themes, non-shifting media rendering, and static client-only security boundaries. |

## Diagrams

### System context

A public visitor views the three-image photography showcase and modal on `0Photography` within the static personal public website and may follow the portfolio link to the standalone photography portfolio or navigate locally to `0Contact`. No workspace backend participates at runtime.

![C4 system context for viewing photography showcase](diagrams/c4-context.png)

### Containers

The static web host delivers prebuilt HTML, CSS, JavaScript, and stripped web-derivative photographs to the visitor's browser, where the static web application manages the three-image showcase and modal locally without workspace APIs.

![C4 container view for viewing photography showcase](diagrams/c4-container.png)

### Components

Inside the static web application, `PersonalPhotographyPage` renders the three fixed-aspect thumbnails from `StaticShowcaseStore`, opens `ShowcaseModalDialog` through `ShowcaseModalController`, and coordinates focus restoration and focus trapping through `ModalFocusManager`.

![C4 component view for viewing photography showcase](diagrams/c4-component.png)

### Class structure

`StaticShowcaseStore` holds the three-element `ShowcaseTriad` of `ShowcasePhoto` items; `ShowcaseModalController` owns `ShowcaseModalState` and `ShowcaseSlideIndex` cyclic transitions while `ModalFocusManager` enforces focus restoration and proposed focus trapping.

![Class diagram for viewing photography showcase](diagrams/class-structure.png)

### Behaviour — open showcase modal, trap focus and dismiss with focus restoration

Activating showcase image `k` (`1`, `2`, or `3`) opens `ShowcaseModalDialog` on image `k` within `100 ms` locally (`L2-045`, `L2-047`), traps `Tab` / `Shift+Tab` inside the modal under the proposed production policy (`L2-045`), and returns keyboard focus to the triggering showcase control on `Close` or `Escape` (`L2-045`).

![Sequence diagram for opening and dismissing the showcase modal](diagrams/sequence-open-and-dismiss-modal.png)

### Behaviour — cyclically navigate modal images with zero layout shift

Inside an open modal, `Next` advances `1 -> 2`, `2 -> 3`, and wraps `3 -> 1`, while `Previous` retreats `3 -> 2`, `2 -> 1`, and wraps `1 -> 3`, maintaining zero layout shift (`L2-045`, `L2-047`) and honoring the proposed `<= 10 ms` reduced-motion cap (`L2-047`).

![Sequence diagram for cyclically navigating modal images](diagrams/sequence-cycle-modal-images.png)

### Behaviour — handle image decode failure, invalid index and disconnected trigger focus

When a showcase image fails to decode, fixed aspect-ratio framing and descriptive `alt` text prevent layout shift (`L2-045`, `L2-047`); out-of-range slide requests are guarded, and a missing trigger element falls back cleanly to a valid `0Photography` focus target on dismissal (`L2-045`, `L2-047`).

![Sequence diagram for showcase image and focus fallbacks](diagrams/sequence-showcase-image-and-focus-fallback.png)

## Public runtime

Build the supplied Magic Patterns screens as isolated, client-only static assets with local images and fonts. Navigation uses in-memory state. The rendered HTML snapshots also serve as phone and desktop mocks in both color schemes. No private service, analytics or browser persistence is required.
