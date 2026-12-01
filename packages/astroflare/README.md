# @at-flux/astroflare

[![npm version](https://img.shields.io/npm/v/@at-flux/astroflare.svg)](https://www.npmjs.com/package/@at-flux/astroflare)
[![CI](https://github.com/at-flux/astroflare/actions/workflows/ci.yml/badge.svg)](https://github.com/at-flux/astroflare/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Reusable headless components, styles, and utilities for Astro + Tailwind v4 + Cloudflare projects.

For type-safe DOM helpers, use the separate package **`@at-flux/dom`**.

## Package entrypoints

| Subpath                            | Contents                                      |
| ---------------------------------- | --------------------------------------------- |
| `@at-flux/astroflare`              | **Core** — forms utilities (same as `./core`) |
| `@at-flux/astroflare/core`         | Forms; also exposes the `forms` namespace     |
| `@at-flux/astroflare/forms`        | Resend email + form HTML helpers              |
| `@at-flux/astroflare/components/*` | Astro components (source)                     |
| `@at-flux/astroflare/styles/*`     | CSS (source)                                  |

### Examples

```ts
// Flat imports from core
import { sendEmail } from "@at-flux/astroflare";

// Explicit subpaths
import { renderEmailTemplate } from "@at-flux/astroflare/forms";

// Namespaced (from core / root)
import { forms } from "@at-flux/astroflare/core";
```

## Contents

### Components (Astro)

- `Modal.astro` — Headless modal using native `<dialog>` and `<app-modal>` web component (`class` applies to the panel)
- `ModalTrigger.astro` — Trigger that opens a modal by ID using `<modal-trigger>` web component
- `ContactModalCta.astro` — Opinionated contact button (solid pill or text link) wrapped in `ModalTrigger`
- `InstagramProfileLink.astro` — Small Instagram icon + `@handle` link with safe defaults
- `Section.astro` — Page section with optional `narrow` and `contentOnly` (inner width wrapper without outer padding)
- `SectionHeader.astro` — Medallion / title / subtitle / tagline block that opens a section or a page; every visible class is a prop
- `EmojiIcon.astro` — One emoji in a round medallion, decorative unless given a `label`, tinted from `--af-emoji-accent`
- `ThemeToggle.astro` — Dark/light mode toggle using `<theme-toggle>` web component
- `IconButton.astro` — Accessible icon-only control that renders `<button>` or `<a>`
- `ClientRouterLoadingSpinner.astro` — Loading spinner for Astro view transitions
- `Suspense.astro` — One primitive for anything a page waits on: media that loads, a block gated on the viewport or on a modal opening, an HTML fragment fetched on demand, or a wait you resolve yourself
- `Tooltip.astro` — Lightweight hover/focus tooltip wrapper for compact metadata summaries
- `ListSummary.astro` — Generic inline list truncation with `+N` overflow and tooltip details
- `TagSummary.astro` — Generic deterministic tag pill list with `+N` tooltip overflow
- `MediaProtect.astro` — Style-agnostic media wrapper that applies no-save classes with delegated drag/context-menu protection
- `FilterPills.astro` — Tag-colored filter chips with an `all` option and active-state styling
- `Pager.astro` — Pagination UI primitive for both browser-only and link-driven query pagination
- `CollectionQuery.astro` — Unified collection filtering/pagination component (client mode by default; URL-driven server mode with `useServer`)
- `PagedGrid.astro` — Client-paged grid with declared column steps and filler cells, so every page is the same height and no row is part-filled
- `CollectionFooterControls.astro` — Server-only row: optional `summary` slot, `Pager`, and page-size `<form>` (same query contract as `CollectionQuery` server mode)

#### Component props reference

- `Modal.astro`: `id`, `class`, `backdropClass`, `panelClass`, `closeButtonClass`, `contentClass`
- `ModalTrigger.astro`: `modalId`, `class`
- `ContactModalCta.astro`: `modalId`, `label`, `variant`, `class`
- `InstagramProfileLink.astro`: `handle`, `href`, `class`, `aria-label`
- `Section.astro`: `id`, `class`, `narrow`, `contentOnly`
- `SectionHeader.astro`: `title`, `titleId`, `subtitle`, `tagline`, `emoji`, `emojiSize`, `emojiLabel`, `as`, `titleClass`, `subtitleClass`, `taglineClass`, `iconWrapClass`, `class` — slots `icon`, `subtitle`, `tagline`
- `EmojiIcon.astro`: `emoji`, `size`, `label`, `class`, passthrough attributes
- `ThemeToggle.astro`: `class`
- `IconButton.astro`: `label`, `href`, `class`, `id`, passthrough attributes
- `Tooltip.astro`: `text`, `position`, `class`, `panelClass`
- `ListSummary.astro`: `items`, `visibleCount`, `separator`, `class`, `emptyLabel`, `overflowClass`, `tooltipPosition`, `itemCase`
- `TagSummary.astro`: `items`, `visibleCount`, `class`, `itemClass`, `overflowClass`, `itemCase`, `colorOverrides`
- `MediaProtect.astro`: `class`, `containerClass`, `drag`, `contextMenu`
- `FilterPills.astro`: `items`, `includeAll`, `allLabel`, `allHref`, `active`, `itemCase`, `colorOverrides`, `class`
- `Pager.astro`: `pageCount`, `activePage`, `items`, `class`
- `Suspense.astro`: `when`, `ready`, `src`, `rootMargin`, `minDisplay`, `graceDelay`, `timeout`, `aspectRatio`, `minHeight`, `duration`, `skeleton`, `accent`, `background`, `frame`, `rounded`, `loadingLabel`, `id`, `class` — slots `placeholder` and `error`
- `CollectionQuery.astro`: `useServer`, `pathname`, `query`, `totalPages`, `currentPage`, `filters`, `maxPageButtons`, `filtersClass`, `pagerClass`, `perPage`, `class`
- `PagedGrid.astro`: `columns`, `rows`, `perPage`, `pad`, `placeholderAspect`, `gap`, `gridClass`, `pagerClass`, `maxPageButtons`, `class`
  - when `useServer` is `true`, `pathname`, `query`, `totalPages`, and `currentPage` are required
- `CollectionFooterControls.astro`: `pathname`, `query`, `totalPages`, `currentPage`, `sizeOptions`, `maxPageButtons`, `class` — slot `summary` for “Showing X–Y of Z” text

### Server Islands Pattern

`CollectionQuery.astro` supports two modes:

- client mode (default): static cards are filtered/paged in the browser
- server mode (`useServer`): renders querystring links for filters + pager

For server mode, mount with `server:defer` at the page callsite:

```astro
<CollectionQuery
  useServer
  pathname={Astro.url.pathname}
  query={activeQuery}
  totalPages={pageData.totalPages}
  currentPage={currentPage}
  filters={filters}
  server:defer
/>
```

The package styleguide uses the Node adapter, so the server-island pattern can be exercised there with `server:defer`.

### Slot customization (headless overrides)

Use named slots to replace the default filter/pager rendering:

```astro
<CollectionQuery useServer {...props}>
  <div slot="filters">
    <!-- your custom filter UI -->
  </div>

  <!-- default slot: your collection items -->
  <div>...</div>

  <div slot="pager">
    <!-- your custom pager UI -->
  </div>
</CollectionQuery>
```

### Paged grid

A gallery paged in the browser, where the grid geometry is declared rather than
derived:

```astro
<PagedGrid columns={[2, 4]} rows={2}>
  {tiles.map((tile) => (
    <a data-card href={tile.href}>
      <img src={tile.src} alt={tile.alt} loading="lazy" />
    </a>
  ))}
</PagedGrid>
```

- **Column steps, not `auto-fill`.** `[2, 4]` means two columns below `48rem` and
  four above it, and never three, so no tile is left alone on a row. Each step
  must divide the page size or the build fails with the arithmetic.
- **Every page the same height.** A last page holding three of eight tiles is
  topped up with outlined filler cells, so paging back and forth never moves the
  content below the grid. `pad={false}` turns that off.
- **Later pages cost nothing.** Hidden pages are `display: none`, and browsers do
  not fetch a `loading="lazy"` image inside one, so mark gallery images that way.
- **Paging is progressive enhancement.** Without JavaScript every tile renders
  and the fillers stay hidden.
- **The page is drivable.** After hydration the `<collection-query>` element
  carries `afGoToPage(page)` (clamped, returns the page shown) and `afGetPage()`,
  and every render fires a bubbling `af:page-change` carrying
  `{ page, totalPages, totalCards, filter }`. That is how a lightbox stepping
  past the end of a page, or a link arriving with `?page=3`, moves the grid:

  ```ts
  import type { CollectionQueryElement } from "@at-flux/astroflare/runtime/collection-query";

  const grid =
    document.querySelector<CollectionQueryElement>("collection-query");
  grid?.addEventListener("af:page-change", (event) => {
    history.replaceState(
      null,
      "",
      `?page=${(event as CustomEvent).detail.page}`,
    );
  });
  grid?.afGoToPage(3);
  ```

### Waiting states

`Suspense.astro` covers every case: wrap an `<img>` and it holds the frame until
the image settles, add `when="visible"` and it gates on the viewport, add `src`
and it fetches an HTML fragment on demand. The placeholder waits `graceDelay` ms
before it paints, so anything already cached swaps in without a flash, and stays
`minDisplay` ms once painted, so a resource that is slow by a hair cannot strobe.
Slotted content is faded rather than removed, so it is still there without
JavaScript.

Behind `when="visible"` or `when="dialog-open"`, the media inside does not
download until the gate opens: images, `<source>`s, video, audio and iframes
render with `src`, `srcset` and `poster` parked in `data-af-*` attributes, which the
runtime restores. Every element keeps its `alt`, size and `sizes`, so search
engines and screen readers still see what is there, and a `<noscript>` copy
holds the original. Wrap anything below the fold this way to keep it from
competing with the page's largest paint. `af-suspense:open` fires on the host
when the gate opens (it bubbles; check `event.target` when hosts nest), for a
script that should start only then. Scripts themselves are not held: Astro
writes a component's script once per page, at its first use, so holding it
would hold every other use too. CSS backgrounds, SVG `<image>`, `<object>` and
`<embed>` load as usual, and a nested gated Suspense keeps its own gate. `src`
mode is unaffected: the fetched fragment is the content.

```astro
<Suspense aspectRatio="16/9" rounded="rounded-2xl">
  <Image src={hero} alt="…" />
</Suspense>

<Suspense when="visible" aspectRatio="1">
  <Picture src={photo} alt="…" loading="lazy" />
</Suspense>

<Suspense src="/fragments/policy/" when="dialog-open" minHeight="12rem">
  <p slot="error">That didn't load. Reload the page to try again.</p>
</Suspense>
```

**Removed:** `ImageSuspense.astro`, its `ImageFade` alias, and
`LazyContent.astro` were presets over `Suspense` exposing a subset of its props.
Rewrite call sites this way:

| Was                    | Write instead                                           |
| ---------------------- | ------------------------------------------------------- |
| `<ImageSuspense …>`    | `<Suspense frame …>`, `spinnerColor` → `accent`         |
| `<LazyContent src=… >` | `<Suspense src=… when="dialog-open" minHeight="12rem">` |
| `when="immediate"`     | `when="eager"`                                          |
| `loading` slot         | `placeholder` slot                                      |

### Styles (CSS)

- `styles/prose.css` — Markdown prose styling using CSS custom properties
- `styles/no-save.css` — Image protection utilities (prevent right-click, drag, select)
- `styles/accessibility.css` — Focus styles, reduced motion, selection styling
- `styles/scrollbar.css` — Branded scrollbar styling

### Utilities

- `now()` / `nowMs()` / `setClock(source)` / `resetClock()` / `withClock(source, fn)` — one source of "now" for the package, so a test can pin the instant and a styleguide can preview a date-dependent component out of season. Used by the email footer stamp and the submit-time timestamp fields
- `getTagPalette(tag, options?)` — Deterministic, readable tag color assignment with optional explicit overrides
- `formatDisplayDate(date, config?)` — Consistent card/detail date formatting with locale override support
- `parseCollectionQuery` + `paginateCollection` + `buildCollectionHref` + `buildPageSequence` + `matchesCollectionFilters` + `formatCollectionRangeLabel` + `resolveIslandSearchString` — URL-driven filtering and pagination (`filters` as stringified JSON). `resolveIslandSearchString` is for server islands (pass the page’s search from the page; fall back to `Referer`). `formatCollectionRangeLabel` is for “Showing result N of T” / “Showing results a–b of T” footers.
- `astroflare-link-local` is **shipped in this package**; run it from any project that depends on `@at-flux/astroflare` (it walks up to the nearest `package.json` that lists the dep). `status` shows whether a local overlay is active. See **Local checkout** below.

## Usage

### Local checkout without changing package.json or lockfile

Keep **`@at-flux/astroflare`** on a normal semver range in `package.json` and run **`pnpm install`** so the lockfile records the registry version. Then overlay the install with a symlink (only under `node_modules`):

```bash
pnpm exec astroflare-link-local link /absolute/or/relative/path/to/astroflare/packages/astroflare
# or
ASTROFLARE_LOCAL_PATH=../../ts-libs/astroflare/packages/astroflare pnpm exec astroflare-link-local
```

- **`USE_LOCAL_ASTROFLARE=1`** (or `true` / `yes`) is supported only together with **`ASTROFLARE_LOCAL_PATH`** or **`USE_LOCAL_ASTROFLARE_PATH`** (path to `packages/astroflare`).
- **`unlink`** removes the overlay and runs **`pnpm install`** again so `node_modules` matches the lockfile:

```bash
pnpm exec astroflare-link-local unlink
```

- **`status`** shows whether an overlay is active.

Re-running **`pnpm install`** may replace the symlink with the store copy; run **`link`** again if that happens.

### Local Import (file: protocol) — alternative

```json
{
  "dependencies": {
    "@at-flux/astroflare": "file:../../ts-libs/astroflare/packages/astroflare"
  }
}
```

### Components

```astro
---
import Modal from '@at-flux/astroflare/components/Modal.astro';
import ModalTrigger from '@at-flux/astroflare/components/ModalTrigger.astro';
---
```

### Styles

```css
@import "@at-flux/astroflare/styles/prose.css";
@import "@at-flux/astroflare/styles/no-save.css";
```

## Testing

From repo root:

```bash
pnpm install
pnpm --filter @at-flux/astroflare test
```

Or in `packages/astroflare`:

```bash
pnpm test
```

## Styleguide (dev-only)

Use the package-local styleguide to preview all astroflare components in one place.

```bash
pnpm styleguide:dev
```
