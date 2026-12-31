# Explore consulting services

> Historical design proposal from the monorepo. See the [current design index](../../design-reference.md) and [verification](../../verification.md).

## Overview

The consulting services screen (`0Consulting`, screen [Consulting](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=i5SKNfPHpmW4D35A6UQ9Fd)) within the personal public website ([Quinntyne Brown](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=wLA5drg4JRYvaa1siW3n8q)) outlines Quinntyne's software consulting engagements and connects prospective clients directly to two next steps: reviewing open-source work on `0Source` or reaching out through `0Contact` with the `Software consulting` topic ready for use. No Quinntyne Life OS workspace backend, CRM endpoint, or visitor tracking service runs on the public site.

This document defines two local terms at first use:

- **consulting offering** — static service description on `0Consulting` summarizing a consulting capability, engagement scope, and expected deliverables
- **topic-linked contact handoff** — client-side navigation transition from `0Consulting` to `0Contact` carrying the `Software consulting` topic context in route state without browser storage writes or server transmission

Visitors browse consulting offerings across extra small (`< 576 px`) through extra large (`>= 1200 px`) viewports in light or dark theme and activate either the open-source link or the consulting contact link via pointer or keyboard within `100 ms` locally.

## Description

Existing repository artifacts comprise the requirements (`docs/specs/L1.md`, `docs/specs/L2.md`), shared CSS tokens (`docs/mocks/assets/tokens.css`), and the workspace site editor mock (`docs/mocks/pages/page-editor/www-quinton-com.html` showing the `Consulting` tab for `www.quinton.com`). No static HTML mock for `0Consulting` and no production personal-site source code exist in the repository yet. Every runtime component, controller, and data structure listed below is a **proposed** type introduced by this design.

The vertical slice spans static content delivery, the `0Consulting` UI view, and client-side handoff controllers:

- **`ConsultingServicesPage`** *(proposed UI view for `0Consulting`)* — renders the list of `ConsultingOffering` entries, a keyboard-focusable link to `0Source`, and a keyboard-focusable consulting contact call-to-action targeting `0Contact`. Every control exposes an accessible name, visible focus indicator, and WCAG AA contrast (`>= 4.5:1` normal text, `>= 3:1` large text and UI controls) in light and dark themes without horizontal overflow across `XS`–`XL`.
- **`ConsultingHandoffController`** *(proposed client controller)* — owns `ConsultingRouteState` (`Rendered`, `NavigatingToSource`, `NavigatingToContact`, `TopicFallback`, `ContentUnavailable`). Activating the open-source link transitions locally to `0Source` within `100 ms`. Activating the consulting contact link builds a typed `ContactTopicHandoff` with `topicKey = SoftwareConsulting` (`Software consulting`) and routes locally to `0Contact` within `100 ms` without writing to `localStorage`, `sessionStorage`, or cookies.
- **`ContactTopicResolver`** *(proposed client helper on `0Contact`)* — validates the incoming `ContactTopicHandoff` topic key against the allowed set (`HelloQuinntyne`, `SoftwareConsulting`, `Photography`). When `SoftwareConsulting` is received, it marks the `Software consulting` `mailto:` link as the highlighted or focused ready-to-use contact option. When an unrecognized or stripped topic parameter arrives, it transitions to `TopicFallback` and presents `0Contact` with all three topic options intact.
- **`StaticConsultingStore`** *(proposed read-only static module)* — exposes immutable `ConsultingDocument` data compiled offline into the static site bundle, excluding private workspace consulting engagements (`/business` data never leaves Life OS).
- **`ConsultingOffering`** *(proposed immutable value object)* — holds `id: string`, `title: string`, `summary: string`, and `deliverables: string[]`.
- **`ContactTopicHandoff`** *(proposed value object)* — holds `topicKey: ContactTopicKey`, `subjectText: string`, and `targetRoute: string`.

### State transitions and failure handling

- **Open-source handoff:** `Rendered -> NavigatingToSource` resolves `0Source` locally within `100 ms` with zero network requests.
- **Topic-linked contact handoff:** `Rendered -> NavigatingToContact(SoftwareConsulting)` opens `0Contact` locally within `100 ms` with the `Software consulting` contact option visible, focusable, and ready for activation.
- **Malformed or missing topic parameter:** If a visitor navigates directly with a tampered or missing topic parameter, `ContactTopicResolver` transitions to `TopicFallback`, discards the unrecognized value without DOM injection (strict text escaping), and keeps the `Software consulting` option available on `0Contact`.
- **Missing static consulting payload:** If `StaticConsultingStore` returns `null`, `ConsultingServicesPage` transitions to `ContentUnavailable`, displays a static fallback message, and preserves primary links to `0Source` and `0Contact` without calling any workspace API.
- **Proposed production policy (reduced motion):** Under the **proposed production policy** in `L2-047`, when `prefers-reduced-motion: reduce` is enabled, transitions from `0Consulting` to `0Source` or `0Contact` disable non-essential motion or cap duration at `<= 10 ms`.

### Open design decisions

- Final consulting service descriptions, engagement tiers, and copy on `0Consulting`: `<TO SUPPLY>`
- Exact URL representation for topic handoff (e.g., hash fragment vs. query parameter on `0Contact`): `<TO SUPPLY>`
- Production frontend framework and static build toolchain: `<TO SUPPLY>`

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-044` | `L1-013` | The consulting screen (`0Consulting`) must present Quinntyne's consulting services with direct links to open-source work (`0Source`) and topic-linked contact (`0Contact`). |
| `L2-047` | `L1-013` | All seven personal public website screens must enforce responsive layout across XS–XL viewports, keyboard accessibility, WCAG AA contrast in light and dark themes, non-shifting media rendering, and static client-only security boundaries. |

## Diagrams

### System context

A public visitor explores Quinntyne's consulting services on `0Consulting` within the static personal public website and transitions locally to `0Source` or `0Contact`. No workspace backend or booking server exists on the public site.

![C4 system context for exploring consulting services](diagrams/c4-context.png)

### Containers

The static web host serves prebuilt HTML, CSS, JavaScript, and static consulting content to the visitor's browser, where the static web application renders `0Consulting` and routes locally to `0Source` and `0Contact`.

![C4 container view for exploring consulting services](diagrams/c4-container.png)

### Components

Inside the static web application, `ConsultingServicesPage` loads `ConsultingDocument` from `StaticConsultingStore` and delegates navigation to `ConsultingHandoffController`, which routes to `OpenSourceListPage` (`0Source`) or hands off the `Software consulting` topic to `ContactTopicResolver` on `PersonalContactPage` (`0Contact`).

![C4 component view for exploring consulting services](diagrams/c4-component.png)

### Class structure

`StaticConsultingStore` supplies `ConsultingDocument` and its `ConsultingOffering` entries to `ConsultingServicesPage`; `ConsultingHandoffController` emits `ContactTopicHandoff` records validated by `ContactTopicResolver`.

![Class diagram for exploring consulting services](diagrams/class-structure.png)

### Behaviour — view consulting services and navigate to open-source work

`ConsultingServicesPage` renders service offerings across XS–XL viewports in light or dark WCAG AA theme (`L2-044`, `L2-047`) and handles pointer or keyboard activation of the open-source link to display `0Source` locally within `100 ms` (`L2-044`, `L2-047`).

![Sequence diagram for viewing consulting services and navigating to open-source work](diagrams/sequence-view-consulting-and-open-source.png)

### Behaviour — hand off consulting contact topic to `0Contact`

Activating the consulting contact link on `0Consulting` creates a `ContactTopicHandoff` for `Software consulting`, opens `0Contact` locally within `100 ms` with zero browser storage writes or network calls, and makes the `Software consulting` contact option ready for immediate use (`L2-044`, `L2-047`).

![Sequence diagram for handing off consulting contact topic to 0Contact](diagrams/sequence-handoff-consulting-contact.png)

### Behaviour — recover from invalid topic handoff, missing content and reduced motion

When an unrecognized topic parameter arrives at `0Contact`, `ContactTopicResolver` safely falls back to the default `0Contact` state without unsafe rendering (`L2-044`, `L2-047`), while `prefers-reduced-motion: reduce` enforces the proposed `<= 10 ms` transition cap (`L2-047`).

![Sequence diagram for consulting topic fallback and reduced motion](diagrams/sequence-consulting-topic-fallback.png)

## Public runtime

Build the supplied Magic Patterns screens as isolated, client-only static assets with local images and fonts. Navigation uses in-memory state. The rendered HTML snapshots also serve as phone and desktop mocks in both color schemes. No private service, analytics or browser persistence is required.
