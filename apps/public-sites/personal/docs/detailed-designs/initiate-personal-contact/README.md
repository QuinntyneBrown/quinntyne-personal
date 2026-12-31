# Initiate personal contact

> Historical design proposal from the monorepo. See the [current design index](../../design-reference.md) and [verification](../../verification.md).

## Overview

The personal contact screen (`0Contact`, screen [Contact](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=xzV6vLgFfJReSDBWSHLyq2)) within the personal public website ([Quinntyne Brown](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=wLA5drg4JRYvaa1siW3n8q)) lets visitors start an email conversation with Quinntyne without forms, databases, or server-side mail relays. It provides three topic-prefilled `mailto:` links (`Hello, Quinntyne`, `Software consulting`, and `Photography`) together with a visible email address and a `Copy` button that supports Clipboard API copying, DOM text-selection fallback, and a `2500 ms` automatic label reset.

This document defines three local terms at first use:

- **topic-prefilled `mailto:` link** — static anchor targeting the public contact address with one percent-encoded `subject` query parameter matching an approved contact topic
- **copy feedback cycle** — timed button-label state machine transitioning from `Copy` to `Copied` or `Selected` and reverting to `Copy` after `2500 ms`, replacing any pending timer on repeated activation
- **selection fallback** — programmatic DOM `Range` and `Selection` highlight of the visible email address text when `navigator.clipboard.writeText` is absent or rejects

All behavior on `0Contact` runs strictly inside the visitor's browser from prebuilt static files served over HTTPS. No Quinntyne Life OS workspace backend, server-side endpoint, outbound HTTP call, cookie, `localStorage`, or `sessionStorage` write occurs during any contact interaction.

## Description

Existing repository artifacts comprise the requirements (`docs/specs/L1.md`, `docs/specs/L2.md`), shared CSS tokens (`docs/mocks/assets/tokens.css`), and workspace site editor references (`docs/mocks/pages/page-editor/www-quinton-com.html` showing the `Contact` tab for `www.quinton.com`). No static HTML mock for `0Contact` and no production personal-site source code exist in the repository yet. Every runtime component, URI builder, controller, and data type listed below is a **proposed** type introduced by this design.

The vertical slice spans static contact configuration, `mailto:` URI encoding, clipboard and DOM selection APIs, and timer-managed button feedback:

- **`PersonalContactPage`** *(proposed UI view for `0Contact`)* — displays the visible public email address element, renders the three keyboard-focusable `mailto:` links (`Hello, Quinntyne`, `Software consulting`, and `Photography`), and renders the `Copy` action button with live feedback (`Copy`, `Copied`, or `Selected`) across `XS`–`XL` viewports in WCAG AA light and dark themes (`>= 4.5:1` normal text, `>= 3:1` UI controls, `scrollWidth <= clientWidth`).
- **`MailtoUriBuilder`** *(proposed client pure helper)* — constructs each `mailto:` URI strictly as `mailto:<address>?subject=<encodeURIComponent(subject)>` for the three approved `ContactTopic` subjects (`Hello, Quinntyne` -> `Hello%2C%20Quinntyne`, `Software consulting` -> `Software%20consulting`, `Photography` -> `Photography`), rejecting any CR/LF characters or extra header injection.
- **`EmailCopyController`** *(proposed client state controller)* — owns `CopyFeedbackState` (`Idle`, `Copied`, `Selected`), `buttonLabel: CopyButtonLabel` (`"Copy"`, `"Copied"`, `"Selected"`), and `pendingTimerId: number | null` alongside `resetDelayMs = 2500`. On activation, it calls `ClipboardAdapter.writeText(email)`. If writing resolves, it transitions to `Copied` (`"Copied"`). If `ClipboardAdapter` is unavailable or rejects, it delegates to `DomSelectionFallback.selectElementText(emailElement)` and transitions to `Selected` (`"Selected"`). Before scheduling the `2500 ms` reset timer, it clears any existing `pendingTimerId` so repeated activations always hold the updated label for a full `2500 ms` from the latest click.
- **`ClipboardAdapter`** *(proposed browser API wrapper)* — checks availability of `navigator.clipboard.writeText` and returns a typed `CopyOutcome` (`ClipboardWritten` | `ClipboardUnavailableOrRejected`).
- **`DomSelectionFallback`** *(proposed browser API wrapper)* — creates a DOM `Range` over the visible email address text node, applies `window.getSelection()` to highlight it, and reports whether selection succeeded.
- **`StaticContactStore`** *(proposed read-only static module)* — exposes immutable `ContactConfig` (`emailAddress` and the three `ContactTopicLink` definitions) compiled offline into the static site bundle, with zero browser storage reads or writes and zero workspace API references.

### State transitions and failure handling

- **User-initiated `mailto:` invocation:** Activating any of the three links hands the encoded `mailto:` URI to the browser and operating system mail client. The page triggers zero `fetch`, `XMLHttpRequest`, `sendBeacon`, cookie, `localStorage`, or `sessionStorage` operations. If the visitor has no default OS email handler configured, the visible email address and `Copy` button remain directly usable on `0Contact`.
- **Copy state machine (`CopyFeedbackState`):**
  - `Idle ("Copy")` + Clipboard API success -> `Copied ("Copied")`, starts `2500 ms` timer -> `Idle ("Copy")` on expiry.
  - `Idle ("Copy")` + Clipboard API unavailable or rejected -> `DomSelectionFallback` selects visible email text -> `Selected ("Selected")`, starts `2500 ms` timer -> `Idle ("Copy")` on expiry.
  - `Copied` or `Selected` + second `Copy` activation before `2500 ms` elapses -> cancels `pendingTimerId`, re-runs copy/selection attempt, sets fresh `2500 ms` timer from the latest activation so the label stays updated for a full `2500 ms`.
- **DOM selection failure:** If both Clipboard API and programmatic DOM selection fail (for example in a restricted browser environment), `EmailCopyController` prevents an uncaught exception and leaves the visible email address text manually selectable without mutating browser storage.
- **Proposed production policy (reduced motion):** Under the **proposed production policy** in `L2-047`, when `prefers-reduced-motion: reduce` is enabled, button feedback visual transitions disable non-essential motion or cap duration at `<= 10 ms` while preserving the exact `2500 ms` label-reset behavior from `L2-046`.

### Open design decisions

- Canonical public contact email address displayed and encoded in `0Contact` `mailto:` links: `<TO SUPPLY>`
- Production frontend framework and static build toolchain: `<TO SUPPLY>`
- Whether `Copy` button feedback updates an `aria-live="polite"` status region in addition to changing the button label: `<TO SUPPLY>`

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-046` | `L1-013` | The personal contact screen (`0Contact`) must provide three topic-prefilled `mailto:` links and an email address copy button with clipboard-success feedback, text-selection fallback, and timed label reset, without any server storage or automatic outbound transmission. |
| `L2-047` | `L1-013` | All seven personal public website screens must enforce responsive layout across XS–XL viewports, keyboard accessibility, WCAG AA contrast in light and dark themes, non-shifting media rendering, and static client-only security boundaries. |

## Diagrams

### System context

A public visitor opens `0Contact` on the static personal public website to launch their local email client via a topic-prefilled `mailto:` link or copy the visible email address to their clipboard. No workspace backend or server-side mail endpoint exists on the public site.

![C4 system context for initiating personal contact](diagrams/c4-context.png)

### Containers

The static web host serves prebuilt HTML, CSS, JavaScript, and static contact configuration to the visitor's browser, where the static web application invokes only browser platform APIs and the operating system `mailto:` handler with zero storage or network writes.

![C4 container view for initiating personal contact](diagrams/c4-container.png)

### Components

Inside the static web application, `PersonalContactPage` reads `ContactConfig` from `StaticContactStore`, formats the three `mailto:` anchors via `MailtoUriBuilder`, and delegates copy attempts, selection fallback, and `2500 ms` timer replacement to `EmailCopyController`.

![C4 component view for initiating personal contact](diagrams/c4-component.png)

### Class structure

`StaticContactStore` supplies `ContactConfig` and three `ContactTopicLink` records; `MailtoUriBuilder` generates encoded `mailto:` URIs; and `EmailCopyController` orchestrates `ClipboardAdapter`, `DomSelectionFallback`, and `CopyFeedbackState` transitions.

![Class diagram for initiating personal contact](diagrams/class-structure.png)

### Behaviour — invoke topic-prefilled `mailto:` link with zero storage or network traffic

`PersonalContactPage` renders the three `mailto:` links with exact URL-encoded subjects (`Hello, Quinntyne`, `Software consulting`, and `Photography`, `L2-046`), and user activation invokes the local OS email client directly while writing zero browser storage and issuing zero outbound HTTP requests (`L2-046`, `L2-047`).

![Sequence diagram for invoking topic-prefilled mailto links](diagrams/sequence-invoke-mailto-link.png)

### Behaviour — copy email via Clipboard API and replace `2500 ms` reset timer

When `ClipboardAdapter` resolves, `EmailCopyController` updates the label to `Copied` and schedules a `2500 ms` reset to `Copy`; a second activation before `2500 ms` elapses cancels and replaces the pending timer so the full `2500 ms` window restarts from the latest click (`L2-046`, `L2-047`).

![Sequence diagram for copying email via Clipboard API and resetting timer](diagrams/sequence-copy-email-and-reset-timer.png)

### Behaviour — handle Clipboard API unavailability via DOM text-selection fallback

When the Clipboard API is unavailable or rejects, `EmailCopyController` selects the visible email address in the DOM via `DomSelectionFallback`, displays `Selected`, and resets to `Copy` after `2500 ms`, with graceful fallback if DOM selection also fails (`L2-046`, `L2-047`).

![Sequence diagram for clipboard fallback to DOM text selection](diagrams/sequence-copy-clipboard-fallback.png)

## Public runtime

Build the supplied Magic Patterns screens as isolated, client-only static assets with local images and fonts. Navigation uses in-memory state. The rendered HTML snapshots also serve as phone and desktop mocks in both color schemes. No private service, analytics or browser persistence is required.
