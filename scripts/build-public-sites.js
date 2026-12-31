import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import React from "react";
import { renderToString } from "react-dom/server";
import sharp from "sharp";

const require = createRequire(import.meta.url);

export const PUBLIC_SITES_DIR = "apps/public-sites";

export function discoverSites() {
  if (!existsSync(PUBLIC_SITES_DIR)) return [];
  return readdirSync(PUBLIC_SITES_DIR, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        existsSync(join(PUBLIC_SITES_DIR, entry.name, "site.json")),
    )
    .map((entry) => entry.name)
    .sort();
}

export const SITES = discoverSites();

export function readSiteConfig(slug) {
  const configPath = join(PUBLIC_SITES_DIR, slug, "site.json");
  if (!existsSync(configPath)) {
    throw new Error(`Missing site config: ${configPath}`);
  }
  return JSON.parse(readFileSync(configPath, "utf8"));
}

function resolveFontSource(siteDir, source) {
  if (source.startsWith("@")) {
    return join("node_modules", source);
  }
  return join(siteDir, source);
}

function escapeAttr(value) {
  return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function buildSites(selected = discoverSites()) {
  const available = discoverSites();
  const list = [...new Set(selected)];
  if (!list.length) {
    throw new Error(
      `No sites selected. Available sites: ${available.join(", ")}`,
    );
  }
  const invalid = list.filter((site) => !available.includes(site));
  if (invalid.length) {
    throw new Error(
      `Unknown site(s): ${invalid.join(", ")}. Available sites: ${available.join(", ")}`,
    );
  }

  for (const slug of list) {
    const siteDir = join(PUBLIC_SITES_DIR, slug);
    const config = readSiteConfig(slug);
    const outDir = join("dist", slug);
    mkdirSync(join(outDir, "fonts"), { recursive: true });

    const imagesDir = join(siteDir, "assets", "images");
    if (existsSync(imagesDir)) {
      const outImagesDir = join(outDir, "images");
      mkdirSync(outImagesDir, { recursive: true });
      for (const file of readdirSync(imagesDir).filter((name) =>
        name.endsWith(".jpg"),
      )) {
        const image = sharp(join(imagesDir, file)).rotate();
        for (const width of [400, 960, 2000]) {
          const dest = join(
            outImagesDir,
            file.replace(".jpg", `-${width}.webp`),
          );
          await image
            .clone()
            .resize({ width, withoutEnlargement: true })
            .webp({ quality: 80 })
            .toFile(dest);
        }
      }
    }

    for (const [name, source] of Object.entries(config.fonts || {})) {
      copyFileSync(
        resolveFontSource(siteDir, source),
        join(outDir, "fonts", `${name}.woff2`),
      );
    }

    const entry = `./${PUBLIC_SITES_DIR}/${slug}/src/index.tsx`;
    const shared = {
      bundle: true,
      define: { "process.env.NODE_ENV": '"production"' },
    };

    const ssr = await build({
      ...shared,
      entryPoints: [entry],
      platform: "node",
      packages: "external",
      write: false,
    });
    const mod = { exports: {} };
    new Function("module", "exports", "require", ssr.outputFiles[0].text)(
      mod,
      mod.exports,
      require,
    );
    const { default: Component, pages } = mod.exports;

    await build({
      ...shared,
      minify: true,
      stdin: {
        contents: `import React from 'react';import {hydrateRoot} from 'react-dom/client';import App from '${entry}';hydrateRoot(document.getElementById('root'),<App start={document.body.dataset.start}/>)`,
        loader: "tsx",
        resolveDir: process.cwd(),
      },
      outfile: join(outDir, "site.js"),
    });

    const cssFiles = config.css || [
      "src/base.css",
      "src/index.css",
      "src/theme.css",
    ];
    writeFileSync(
      join(outDir, "site.css"),
      cssFiles
        .map((rel) => readFileSync(join(siteDir, rel), "utf8"))
        .join("\n"),
    );

    const cspExtra = config.cspExtra || "";
    const headersPath = join(outDir, "_headers");
    writeFileSync(
      headersPath,
      `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Content-Security-Policy: default-src 'self'; connect-src 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'${cspExtra}
`,
    );
    if (config.rootHeaders === true) {
      copyFileSync(headersPath, join("dist", "_headers"));
    }

    const titlePrefix = config.pageTitlePrefix || `Quinntyne Brown · ${slug}`;
    const metaDescription = config.description
      ? `<meta name="description" content="${escapeAttr(config.description)}">`
      : "";

    for (const [name, start] of Object.entries(pages)) {
      const html =
        `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">` +
        `<title>${escapeHtml(titlePrefix)} · ${escapeHtml(name)}</title>` +
        metaDescription +
        `<link rel="stylesheet" href="./site.css"><body data-start="${escapeAttr(start)}">` +
        `<a class="skip-link" href="#main">Skip to content</a><div id="root">` +
        renderToString(React.createElement(Component, { start })) +
        `</div><script src="./site.js"></script></body></html>`;
      writeFileSync(join(outDir, `${name}.html`), html);
      if (name === "home") {
        writeFileSync(join(outDir, "index.html"), html);
      }
    }
  }
}

const isEntrypoint =
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (isEntrypoint) {
  const requested = process.argv.slice(2);
  try {
    await buildSites(requested.length ? requested : undefined);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
