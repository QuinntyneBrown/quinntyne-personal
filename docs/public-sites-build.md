# Static build contract for public sites

Every public site lives in its own self-contained folder under `apps/public-sites/<slug>/`. `scripts/build-public-sites.js` auto-discovers every subdirectory containing `site.json` — adding a new public site requires **zero edits** to shared build scripts, `package.json`, or other apps.

## Site manifest (`site.json`)

```json
{
  "title": "My Public Site",
  "pageTitlePrefix": "Quinntyne Brown · my-site",
  "description": "One-sentence meta description shown before hydration.",
  "cspExtra": "",
  "rootHeaders": false,
  "devPort": 4288,
  "localHost": "my-site.quinntyne.local",
  "fonts": {
    "display": "docs/design-system/assets/dm-serif-display-latin-400-normal.woff2",
    "sans": "docs/design-system/assets/dm-sans-latin-wght-normal.woff2",
    "serif": "@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2",
    "italic": "@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2",
    "mono": "@fontsource/dm-mono/files/dm-mono-latin-400-normal.woff2"
  },
  "css": ["src/base.css", "src/index.css", "src/theme.css"]
}
```

- Paths in `fonts` starting with `@` resolve from `node_modules/`; all other paths resolve relative to the site folder.
- Any `.jpg` files in `assets/images/` are converted to `400`, `960`, and `2000` px WebP derivatives under `dist/<slug>/images/`.
- Entry point `src/index.tsx` exports `default` (React 18 component accepting `{ start }`) and `pages` (`{ [pageName]: startValue }`).

## Output & boundaries

Each site builds to a completely self-contained `dist/<slug>/` containing:
- `<page>.html` (and `index.html` for `home`) pre-rendered via React SSR for readable HTML before hydration
- `site.js` (minified esbuild browser bundle)
- `site.css` (concatenated stylesheets declared in `site.json`)
- `fonts/` (local `.woff2` copies)
- `images/` (when `assets/images/` exists)
- `_headers` (strict static CSP with `connect-src 'none'`, `form-action 'none'`, plus optional `cspExtra`)

No workspace database, account keys, or server calls enter any public site build. No shared `dist/fonts/` or `dist/images/` directories are emitted.

## Verification

Every public site provides its own acceptance test suite under `apps/public-sites/<slug>/tests/*.test.js` covering pre-hydration HTML with JS disabled, CSP headers, hydration, local-only requests, responsive light/dark viewports, WCAG 2.1 A/AA checks, and site-specific behavior.
