# Browse open-source projects

> Historical design proposal from the monorepo. See the [current design index](../../design-reference.md) and [verification](../../verification.md).

## Overview

The open-source listing screen (`0Source`, screen [Open source](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=aTWxLxRiZsDtaidwxxweqs)) and the project detail screen (`0Project`, screen [Project detail](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=iCdVL3wEvBkryTsT5mr3QL)) form one continuous reading flow within the personal public website ([Quinntyne Brown](https://www.magicpatterns.com/os/vfRT1YhdYcz4PCJu93XGxd?file=wLA5drg4JRYvaa1siW3n8q)). Visitors scan every published open-source project on `0Source`—seeing its purpose, technology stack, external GitHub link, and link to `0Project`—then open a project on `0Project` to inspect its steps and details and advance cyclically across the ordered project list via `Next`.

This document defines three local terms at first use:

- **open-source project entry** — immutable static record describing one public repository with its slug, title, purpose, technology stack, implementation steps, and validated `https://` GitHub URL
- **ordered project catalog** — prebuilt static sequence of `N >= 1` open-source project entries bundled into the personal website with deterministic 1-based positions `1..N`
- **cyclic project advance** — state transition on `0Project` moving from position `i` (`1 <= i < N`) to `i + 1` and wrapping from position `N` back to position `1`

The feature operates strictly client-side on prebuilt static assets served over HTTPS. No Quinntyne Life OS workspace backend, GitHub API token, or live repository sync runs on the public site.

## Description

Existing repository artifacts include the requirements (`docs/specs/L1.md`, `docs/specs/L2.md`), shared CSS tokens (`docs/mocks/assets/tokens.css`), the local workspace site editor (`docs/mocks/pages/page-editor/www-quinton-com.html` showing the `Open source` tab for `www.quinton.com`), and local workspace repository mocks (`docs/mocks/pages/repositories/default.html`, illustrating public repositories such as `tutti`, `tutti-protocol`, and `gattsby`). No static HTML mocks for `0Source` or `0Project` and no production personal-site source code exist in the repository yet. Every runtime component, policy helper, and model named below is a **proposed** type introduced by this design.

The vertical slice spans static catalog delivery, browser views for `0Source` and `0Project`, URL validation, and cyclic navigation state:

- **`OpenSourceListPage`** *(proposed UI view for `0Source`)* — reads the `OrderedProjectCatalog`, renders every `OpenSourceProject` card with its purpose, technology stack, validated external GitHub link, and keyboard-focusable navigation anchor to `0Project`, and reflows cleanly across `XS`–`XL` viewports (`scrollWidth <= clientWidth`) in light and dark WCAG AA themes.
- **`ProjectDetailPage`** *(proposed UI view for `0Project`)* — displays the selected `OpenSourceProject` title, steps and details, keyboard-focusable `https://` GitHub link, and the `Next` control for cyclic progression.
- **`ProjectCatalogNavigator`** *(proposed client controller)* — owns `CatalogViewState` (`Listing`, `DetailActive`, `EmptyCatalog`, `UnknownProjectFallback`) and `activeIndex: number` (`1..N`). Activating a project on `0Source` resolves that exact entry in `<= 100 ms` locally (`Listing -> DetailActive`). Activating `Next` computes `nextIndex = activeIndex < N ? activeIndex + 1 : 1`, advancing `i -> i + 1` for `1 <= i < N` and wrapping `N -> 1` (including safe self-wrap when `N = 1`).
- **`ExternalLinkPolicy`** *(proposed client validation helper)* — parses and validates every external `githubUrl` so only `https:` URLs pass. On `0Project` (`L2-043`), every rendered GitHub link uses a validated `https://` URL. Under the **proposed production policy** in `L2-042`, external GitHub links rendered on `0Source` enforce the `https://` scheme and attach `rel="noopener noreferrer"` whenever opening a new browsing context (`target="_blank"`).
- **`StaticProjectCatalogStore`** *(proposed read-only static module)* — exposes the immutable `OrderedProjectCatalog` compiled offline into the static site bundle, omitting private and local-only workspace repositories.
- **`OpenSourceProject`** *(proposed immutable model)* — holds `slug: string`, `position: number`, `name: string`, `purpose: string`, `technologyStack: string[]`, `steps: string[]`, and `githubUrl: string`.
- **`ValidatedExternalLink`** *(proposed value object)* — holds `status: ExternalLinkStatus` (`ValidHttps` | `RejectedUnsafe`), `href: string | null`, `opensNewContext: boolean`, and `relAttribute: string`.

### State transitions and failure handling

- **Listing to detail:** Selecting any project entry on `0Source` transitions `Listing -> DetailActive(slug, position)` locally within `100 ms` with zero network calls.
- **Cyclic `Next` transitions:** In `DetailActive`, `next()` advances `position` from `i` to `i + 1` when `1 <= i < N`, and wraps from `N` to `1` when `position = N`.
- **Unsafe or malformed GitHub URL:** If a catalog record carries a non-`https://` scheme (such as `http://` or `javascript:`) or malformed URL, `ExternalLinkPolicy` returns `RejectedUnsafe`, omits the unsafe `href` from the DOM, and renders plain non-interactive text rather than an unsafe link.
- **Unknown project slug or empty catalog:** If a visitor opens `0Project` with an unrecognized slug, `ProjectCatalogNavigator` transitions to `UnknownProjectFallback` and recovers cleanly to project index `1` (when `N >= 1`) or `EmptyCatalog` (when `N = 0`) without throwing an unhandled error or calling a backend.
- **Proposed production policy (reduced motion):** Under the **proposed production policy** in `L2-047`, when `prefers-reduced-motion: reduce` is enabled, transitions between `0Source` and `0Project` and across `Next` project switches disable non-essential motion or cap duration at `<= 10 ms`.

### Open design decisions

- Exact curated list of public open-source repositories and step narratives shipped in the initial `0Source` / `0Project` static catalog: `<TO SUPPLY>`
- Whether external GitHub links open in the same tab or a new browsing context (`target="_blank"` with `rel="noopener noreferrer"`): `<TO SUPPLY>`
- Canonical route pattern for `0Source` and `0Project` project slugs: `<TO SUPPLY>`

## Requirements

The feature realizes the following level-2 (L2) requirements. Each L2 requirement refines a level-1 (L1) requirement, cited by identifier.

| L2 ID | Refines (L1) | Requirement |
|-------|--------------|-------------|
| `L2-042` | `L1-013` | The open-source listing screen (`0Source`) must display every listed project with its purpose, technology stack, GitHub link, and link to its project detail view (`0Project`). |
| `L2-043` | `L1-013` | The project detail screen (`0Project`) must display the selected project's steps/details, its GitHub link, and cyclic `Next` navigation across the ordered project list of length `N >= 1`. |
| `L2-047` | `L1-013` | All seven personal public website screens must enforce responsive layout across XS–XL viewports, keyboard accessibility, WCAG AA contrast in light and dark themes, non-shifting media rendering, and static client-only security boundaries. |

## Diagrams

### System context

A public visitor browses open-source projects on `0Source` and `0Project` within the static personal public website and may follow validated `https://` links outward to GitHub. No workspace backend participates at runtime.

![C4 system context for browsing open-source projects](diagrams/c4-context.png)

### Containers

The static web host delivers the prebuilt static site bundle containing the curated open-source project catalog to the visitor's browser, where the static web application renders `0Source` and `0Project` and links externally to GitHub.

![C4 container view for browsing open-source projects](diagrams/c4-container.png)

### Components

Inside the static web application, `OpenSourceListPage` and `ProjectDetailPage` read projects from `StaticProjectCatalogStore`, enforce URL safety through `ExternalLinkPolicy`, and coordinate project selection and cyclic `Next` progression through `ProjectCatalogNavigator`.

![C4 component view for browsing open-source projects](diagrams/c4-component.png)

### Class structure

`StaticProjectCatalogStore` provides `OrderedProjectCatalog` containing `OpenSourceProject` records, `ExternalLinkPolicy` produces `ValidatedExternalLink` values, and `ProjectCatalogNavigator` drives `CatalogViewState` transitions for `OpenSourceListPage` and `ProjectDetailPage`.

![Class diagram for browsing open-source projects](diagrams/class-structure.png)

### Behaviour — list open-source projects and open project detail

`OpenSourceListPage` renders every project with purpose, stack, validated `https://` GitHub link (including `rel="noopener noreferrer"` under the proposed production policy for new browsing contexts, `L2-042`), and `0Project` anchor; selecting a project opens `0Project` on that exact project locally within `100 ms` (`L2-042`, `L2-043`, `L2-047`).

![Sequence diagram for listing open-source projects and opening project detail](diagrams/sequence-list-and-open-project.png)

### Behaviour — cyclically advance to next project on `0Project`

Activating `Next` on `0Project` advances from index `i` to `i + 1` while `1 <= i < N`, wraps from index `N` back to index `1`, and preserves validated `https://` GitHub links and `<= 100 ms` local transitions (`L2-043`, `L2-047`).

![Sequence diagram for cyclically advancing to the next project](diagrams/sequence-cycle-next-project.png)

### Behaviour — reject unsafe URLs and recover from unknown slugs or empty catalog

When a project carries a non-`https://` GitHub URL, `ExternalLinkPolicy` blocks rendering an unsafe `href` (`L2-042`, `L2-043`); when an unknown slug is opened or the catalog is empty, `ProjectCatalogNavigator` recovers cleanly without unhandled errors or backend calls (`L2-043`, `L2-047`).

![Sequence diagram for project link validation and catalog fallback](diagrams/sequence-project-link-and-catalog-fallback.png)

## Public runtime

Build the supplied Magic Patterns screens as isolated, client-only static assets with local images and fonts. Navigation uses in-memory state. The rendered HTML snapshots also serve as phone and desktop mocks in both color schemes. No private service, analytics or browser persistence is required.

### 046 · Repository actions

The approved Source frame has one detail button per row. L2-042 also requires a GitHub link. Keep the two controls as siblings in tab order. Use 24 px of the existing lower inset for the link, retaining its underline, icon, theme and focus styling. Use minimum sizing and normal flow so zoom can expand the row. The standalone mock is a placeholder. Check the built snapshot in both themes.
