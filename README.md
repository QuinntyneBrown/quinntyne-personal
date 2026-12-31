# Quinntyne · Personal

Standalone static Personal website for Quinntyne Brown. The app, design system, mocks, numbered issues and browser tests are under [apps/public-sites/personal](apps/public-sites/personal).

## Develop and test

Use Node.js 22.13 or later.

```sh
npm ci
npx --no-install playwright install chromium
npm run build
npm start
```

Open http://127.0.0.1:4282/personal/. Use `npm start -- --port 0` for a free port. On Linux, install Chromium's host dependencies with `npx --no-install playwright install --with-deps chromium`.

```sh
npm run test:personal
npm run test:isolation
npm test
```

`npm run screenshots` saves a local Chromium capture under `test-results/`.

## Serving the site

Serve `dist/personal/` as the document root, including the per-site `_headers` rules. The site includes pre-rendered pages, a local browser bundle, fonts and image derivatives. The existing local hostname is `quinntyne.local`. `npm run start:gateway` serves the built site over loopback HTTPS on port 4291 with HTTP redirects on 4290, using OpenSSL and checkout-local TLS files. Existing host forwarding, DNS and trust are managed separately. The photography link targets the existing `photography.quinntyne.local` site.

## Design and rollback

See the [current frame links](apps/public-sites/personal/docs/design-reference.md) and [verification](apps/public-sites/personal/docs/verification.md).

- Source checkpoint: [QuinntyneBrown/quinntyne at 38b6230](https://github.com/QuinntyneBrown/quinntyne/tree/38b6230128d165efb3d2abef55fed141f845f370/apps/public-sites/personal).
- Personal-only history follows `public-sites/personal` before it moved to `apps/public-sites/personal`. The extracted commits preserve authorship and include a `Source-commit` trailer.
- To recover the original build, check out `38b6230128d165efb3d2abef55fed141f845f370` in a separate monorepo clone, install its lockfile and run `npm run build -- personal`. Use the source checkpoint's Personal deployment configuration and the original MagicOS project if design recovery is needed.
- License and notices: [repository license](LICENSE) and [asset notices](apps/public-sites/personal/docs/design-system/README.md).
