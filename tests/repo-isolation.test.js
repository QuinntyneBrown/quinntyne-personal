// Repository isolation guard
// The standalone checkout must build and test exactly one public site.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import test from "node:test";
import { discoverSites } from "../scripts/build-public-sites.js";

const REQUIRED_APP_DOCS = [
  "docs/specs/L1.md",
  "docs/specs/L2.md",
  "docs/design-system/tokens/tokens.css",
  "docs/design-system/README.md",
  "docs/detailed-designs/README.md",
  "docs/issues/README.md",
  "docs/issues/TEMPLATE.md",
  "docs/mocks/README.md",
  "docs/journeys.md",
  "docs/verification.md",
];

function discoveredApps() {
  return discoverSites().map((slug) => ({
    name: `public-sites/${slug}`,
    slug,
    dir: join("apps/public-sites", slug),
  }));
}

function walkFiles(dir, extensions, results = []) {
  if (!existsSync(dir)) return results;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, extensions, results);
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

test("every application owns independent specs, design system, detailed designs, issues, mocks, journeys, verification and tests", () => {
  const apps = discoveredApps();
  assert.equal(apps.length, 1, "expected exactly one public site");
  assert.deepEqual(readdirSync("apps"), ["public-sites"]);
  assert.deepEqual(readdirSync("dist").sort(), ["_headers", apps[0].slug].sort());

  for (const app of apps) {
    for (const rel of REQUIRED_APP_DOCS) {
      assert.ok(existsSync(join(app.dir, rel)), `${app.name} missing ${rel}`);
    }
    const testFiles = readdirSync(join(app.dir, "tests")).filter((f) =>
      f.endsWith(".test.js"),
    );
    assert.ok(testFiles.length >= 1, `${app.name} has no tests/*.test.js`);

    assert.ok(
      existsSync(join(app.dir, "site.json")),
      `${app.name} missing site.json`,
    );
    assert.ok(
      existsSync(join(app.dir, "src/index.tsx")),
      `${app.name} missing src/index.tsx`,
    );
    assert.ok(
      existsSync(join("dist", app.slug, "index.html")),
      `${app.name} missing dist/${app.slug}/index.html`,
    );
    assert.ok(
      existsSync(join("dist", app.slug, "_headers")),
      `${app.name} missing dist/${app.slug}/_headers`,
    );
    assert.ok(
      existsSync(join("dist", app.slug, "fonts")),
      `${app.name} missing dist/${app.slug}/fonts`,
    );
  }

  assert.ok(!existsSync("dist/fonts"), "shared dist/fonts must not exist");
  assert.ok(!existsSync("dist/images"), "shared dist/images must not exist");
});

test("every application backlog is self-indexed with valid intra-app links", () => {
  for (const app of discoveredApps()) {
    const appRoot = resolve(app.dir);
    const issuesDir = join(app.dir, "docs/issues");
    const index = readFileSync(join(issuesDir, "README.md"), "utf8");
    for (const file of readdirSync(issuesDir).filter((f) => /^\d{3}-/.test(f))) {
      assert.ok(
        index.includes(`(${file})`),
        `${app.name} issues/README.md missing ${file}`,
      );
      const body = readFileSync(join(issuesDir, file), "utf8");
      assert.equal(
        body.match(/^\*\*Status:\*\*/gm)?.length,
        1,
        `${app.name} ${file} must have exactly one **Status:** line`,
      );
      for (const [, link] of body.matchAll(/\]\(([^)#]+)/g)) {
        if (/^https?:\/\//.test(link)) continue;
        const target = resolve(issuesDir, link);
        assert.ok(
          target === appRoot || target.startsWith(appRoot + sep),
          `${app.name} ${file} links outside its app: ${link}`,
        );
        assert.ok(
          existsSync(target),
          `${app.name} ${file} has broken link: ${link}`,
        );
      }
    }
  }
});

test("no cross-app imports, shared public-site assets, or hardcoded site lists in build script", () => {
  const buildScript = readFileSync("scripts/build-public-sites.js", "utf8");
  for (const slug of discoverSites()) {
    assert.ok(
      !new RegExp(`["'\`]${slug}["'\`]`).test(buildScript),
      `scripts/build-public-sites.js hardcodes site name "${slug}"`,
    );
  }

  const apps = discoveredApps();
  for (const app of apps) {
    const appRoot = resolve(app.dir);
    const files = walkFiles(app.dir, [".js", ".ts", ".tsx", ".css", ".html"]);
    for (const file of files) {
      const content = readFileSync(file, "utf8");
      assert.ok(
        !content.includes("public-sites/shared"),
        `${file} references retired public-sites/shared`,
      );
      assert.ok(!content.includes("frontend/projects/components/"), `${file} references the workspace frontend`);
      for (const match of content.matchAll(
        /(?:from|import)\s+["'](\.[^"']+)["']|(?:href|src)=["'](\.\.?\/[^"'#?]+)/g,
      )) {
        const rel = match[1] || match[2];
        if (!rel || /^https?:/.test(rel)) continue;
        const resolved = resolve(join(file, ".."), rel);
        if (
          resolved.includes(`${sep}apps${sep}`) &&
          resolved !== appRoot &&
          !resolved.startsWith(appRoot + sep)
        ) {
          assert.fail(`${file} crosses app boundary via "${rel}"`);
        }
      }
    }
  }
});

test("no retired root directories or monolithic doc/test files remain", () => {
  for (const retired of [
    "public-sites",
    "server",
    "frontend",
    "benchmarks",
    "docs/specs",
    "docs/design-system",
    "docs/detailed-designs",
    "docs/issues",
    "docs/mocks",
    "docs/journeys.md",
    "docs/verification.md",
    "tests/public.test.js",
    "tests/public-static.test.js",
    "tests/public-access.test.js",
    "tests/backlog.test.js",
  ]) {
    assert.ok(!existsSync(retired), `retired path still exists: ${retired}`);
  }
});
