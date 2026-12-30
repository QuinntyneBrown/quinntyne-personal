// Acceptance Test
// Traces to: L2-040, L2-041, L2-042, L2-043, L2-044, L2-045, L2-046, L2-047, L2-058, L2-061, L2-069
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import { chromium } from "playwright";

async function openSite(t) {
  const url = pathToFileURL("dist/personal/index.html");
  assert.ok(existsSync(url), "missing personal build");
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const p = await browser.newPage();
  const external = [];
  p.on("request", (r) => {
    if (/^https?:/.test(r.url())) external.push(r.url());
  });
  t.after(() => assert.deepEqual(external, []));
  p.setDefaultTimeout(4000);
  await p.goto(url.href);
  return p;
}

test("personal biography, photography, project cycle, consulting and contact", async (t) => {
  const p = await openSite(t);
  const nav = (label) =>
    p.locator("nav").getByText(label, { exact: true }).click();
  await p.getByText("More about me").click();
  await p.getByText("See selected photographs").click();
  const photos = p.locator(".qb-stills img");
  assert.equal(await photos.count(), 3);
  await photos.first().click();
  await p.keyboard.press("ArrowLeft");
  await p.getByText("03 / 03").waitFor();
  await p.keyboard.press("Escape");
  await nav("Open source");
  assert.equal(
    await p.locator('.qb-index a[href^="https://github.com/"]').count(),
    3,
  );
  await p.locator(".qb-index button").first().click();
  const name = await p.locator("h1").innerText();
  for (let i = 0; i < 3; i++) await p.locator(".qb-band button").last().click();
  assert.equal(await p.locator("h1").innerText(), name);
  await nav("Consulting");
  await p.locator("main button").first().click();
  const subjects = await p
    .locator('a[href^="mailto:"]')
    .evaluateAll((links) =>
      links.map((l) => new URL(l.href).searchParams.get("subject")),
    );
  assert.deepEqual(subjects, [
    "Software consulting",
    "Hello, Quinntyne",
    "Photography",
  ]);
  await p.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: undefined,
      configurable: true,
    }),
  );
  await p.getByText("Copy", { exact: true }).click();
  await p.getByText("Selected", { exact: true }).waitFor();
  await p.getByText("Copy", { exact: true }).waitFor();
});

// Traces to L2-040 and the approved Home frame.
test("personal Home preserves the approved portrait bytes", async (t) => {
  const p = await openSite(t);
  const portrait = p.getByRole("img", { name: "Public GitHub profile photograph" });
  const source = await portrait.evaluate(async (image) => {
    await image.decode();
    return image.getAttribute("src");
  });
  const original = readFileSync("apps/public-sites/personal/assets/images/avatar.jpg");
  assert.ok(
    source === "data:image/jpeg;base64," + original.toString("base64"),
    "Home must render the original JPEG bytes",
  );
  const staticHome = readFileSync("dist/personal/home.html", "utf8");
  assert.ok(staticHome.includes('src="' + source + '"'));
});

// Traces to L2-040 and the approved Home frame.
test("personal home links ease into hover color and respect reduced motion", async (t) => {
  const p = await openSite(t);
  const link = p.getByRole("button", { name: "More about me" });
  const transition = () => link.evaluate((element) => {
    const style = getComputedStyle(element);
    return [style.transitionProperty, style.transitionDuration, style.transitionTimingFunction];
  });

  await p.emulateMedia({ reducedMotion: "no-preference" });
  await link.hover();
  assert.deepEqual(await transition(), ["--qb-hover-progress", "0.18s", "ease"]);

  await p.emulateMedia({ reducedMotion: "reduce" });
  assert.deepEqual(await transition(), ["none", "0s", "ease"]);
  for (const colorScheme of ["light", "dark"]) {
    await p.emulateMedia({ colorScheme });
    const colors = await link.evaluate((element) => {
      const style = getComputedStyle(element);
      return [style.color, style.getPropertyValue("--qb-hover-ink")];
    });
    assert.deepEqual(colors, colorScheme === "light"
      ? ["color(srgb 0.701961 0.192157 0.0666667)", "#b33111"]
      : ["color(srgb 1 0.584314 0.498039)", "#ff957f"]);
  }
});

// Traces to L2-040 and the links in the approved Home frame.
test("personal home navigation and work links ease hover in both themes", async (t) => {
  const p = await openSite(t);
  for (const width of [1280, 390]) {
    await p.setViewportSize({ width, height: 900 });
    if (width === 390) await p.getByRole("button", { name: "Open menu" }).click();
    const nav = p.getByRole("navigation", { name: "Site navigation" });
    const [about, work] = [
      nav.getByRole("button", { name: "About", exact: true }),
      p.getByRole("button", { name: "Open source Projects on GitHub" }),
    ];
    for (const colorScheme of ["light", "dark"]) {
      await p.emulateMedia({ colorScheme, reducedMotion: "no-preference" });
      for (const link of [about, work]) {
        await p.mouse.move(0, 0);
        await link.hover();
        const transition = await link.evaluate((button) => {
          const style = getComputedStyle(button);
          return [style.transitionProperty, style.transitionDuration, style.transitionTimingFunction];
        });
        assert.deepEqual(transition, ["--qb-hover-progress", "0.18s", "ease"]);
        await p.emulateMedia({ reducedMotion: "reduce" });
        const reduced = await link.evaluate((button) => {
          const style = getComputedStyle(button);
          return [style.transitionProperty, style.color];
        });
        assert.deepEqual(reduced, ["none", colorScheme === "light"
          ? "color(srgb 0.701961 0.192157 0.0666667)"
          : "color(srgb 1 0.584314 0.498039)"]);
        await p.emulateMedia({ reducedMotion: "no-preference" });
      }
    }
  }
});

// Traces to L2-042 and the approved Open Source frame.
test("open source uses a strong rule only above the first project", async (t) => {
  const p = await openSite(t);
  await p.locator("nav").getByText("Open source").click();
  const colorsByTheme = {
    light: ["rgb(29, 33, 30)", "rgb(204, 202, 193)"],
    dark: ["rgb(248, 247, 242)", "rgb(100, 105, 97)"],
  };
  for (const [colorScheme, [ink, line]] of Object.entries(colorsByTheme)) {
    await p.emulateMedia({ colorScheme });
    const rules = await p.locator(".qb-index button").evaluateAll((buttons) =>
      buttons.map((button) => getComputedStyle(button).borderTopColor),
    );
    assert.deepEqual(rules, [ink, line, line]);
  }
});

// Traces to L2-045 and the approved open Photography viewer.
test("photography viewer covers the viewport without a native border", async (t) => {
  const p = await openSite(t);
  await p.locator("nav").getByText("Photography", { exact: true }).click();
  const thumbnail = p.getByRole("button", { name: "Enlarge Portrait study" });
  const dialog = p.getByRole("dialog", { name: "Photograph viewer" });

  for (const { width, height } of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
    await p.setViewportSize({ width, height });
    for (const colorScheme of ["light", "dark"]) {
      await p.emulateMedia({ colorScheme });
      await thumbnail.click();
      await dialog.waitFor();
      const edge = await dialog.evaluate((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        const { borderWidth } = getComputedStyle(element);
        return { x, y, width, height, borderWidth };
      });
      assert.deepEqual(edge, { x: 0, y: 0, width, height, borderWidth: "0px" });
      await p.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
    }
  }
});

// Traces to L2-047 and the compact footer in the approved mobile frames.
test("personal mobile footer retains 24px controls within the compact layout", async (t) => {
  const p = await openSite(t);
  const footer = p.getByRole("contentinfo");
  for (const width of [390, 670]) {
    await p.setViewportSize({ width, height: 844 });
    for (const colorScheme of ["light", "dark"]) {
      await p.emulateMedia({ colorScheme });
      const layout = await footer.evaluate((element) => {
        const brand = element.querySelector(".qb-name").getBoundingClientRect();
        const footerBottom = element.getBoundingClientRect().bottom;
        const paddingBottom = parseFloat(getComputedStyle(element).paddingBottom);
        return [...element.querySelectorAll("a, button")]
          .filter((control) => !control.classList.contains("qb-name"))
          .map((control) => {
            const { width, height, top, bottom } = control.getBoundingClientRect();
            return [
              width >= 24,
              height >= 24,
              top > brand.bottom,
              bottom - footerBottom + paddingBottom,
            ];
          });
      });
      assert.deepEqual(layout, Array.from({ length: 3 }, () => [true, true, true, 2]));
    }
  }
});

test("personal responsive screens in both themes", async (t) => {
  const p = await openSite(t);
  for (const screen of [
    "home",
    "about",
    "source",
    "project",
    "consulting",
    "photo",
    "contact",
  ]) {
    await p.goto(pathToFileURL("dist/personal/" + screen + ".html").href);
    await p.locator("main").waitFor();
    for (const colorScheme of ["light", "dark"]) {
      await p.emulateMedia({ colorScheme });
      for (const width of [320, 360, 576, 768, 992, 1200, 1280]) {
        await p.setViewportSize({ width, height: 820 });
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          screen + " " + width,
        );
      }
    }
    assert.ok(
      await p.evaluate(() =>
        [...document.images].every((i) => i.alt && i.naturalWidth > 0),
      ),
      screen,
    );
  }
});

// Traces to L2-046 and the approved Contact frame.
test("contact aligns the email link and copy control in the primary action row", async (t) => {
  const p = await openSite(t);
  await p.locator("nav").getByText("Contact").click();
  const copy = p.getByRole("button", { name: "Copy", exact: true });

  for (const colorScheme of ["light", "dark"]) {
    await p.emulateMedia({ colorScheme });
    const layout = await copy.evaluate((button) => {
      const row = getComputedStyle(button.parentElement);
      const control = getComputedStyle(button);
      return [row.display, row.justifyContent, row.columnGap, control.display, control.alignItems];
    });
    assert.deepEqual(layout, ["flex", "center", "22px", "flex", "center"]);
  }
});

test("contact copy timer restarts", async (t) => {
  const p = await openSite(t);
  await p.locator("nav").getByText("Contact").click();
  await p.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (text) => (window.copied = text) },
    }),
  );
  await p.clock.install();
  await p.getByText("Copy", { exact: true }).click();
  await p.clock.fastForward(1900);
  await p.getByText("Copied", { exact: true }).click();
  await p.clock.fastForward(1800);
  assert.ok(await p.getByText("Copied", { exact: true }).isVisible());
  await p.clock.fastForward(800);
  assert.ok(await p.getByText("Copy", { exact: true }).isVisible());
  assert.equal(
    await p.evaluate(() => window.copied),
    await p.locator("#qb-email").innerText(),
  );
});

test("personal pages pass automated WCAG A and AA checks", async (t) => {
  const b = await chromium.launch();
  t.after(() => b.close());
  const p = await b.newPage();
  const violations = new Set();
  for (const screen of readdirSync("dist/personal").filter(
    (n) => n.endsWith(".html") && n !== "index.html",
  )) {
    await p.goto(pathToFileURL("dist/personal/" + screen).href);
    await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    for (const colorScheme of ["light", "dark"]) {
      await p.emulateMedia({ colorScheme });
      const result = await p.evaluate(async () =>
        (
          await axe.run({
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
            },
          })
        ).violations.map(
          (v) =>
            v.id +
            " " +
            v.nodes[0].target +
            " " +
            v.nodes[0].failureSummary.slice(0, 120),
        ),
      );
      for (const error of result)
        violations.add("personal " + colorScheme + " " + screen + " " + error);
    }
  }
  assert.equal([...violations].join("\n"), "");
});

test("personal static HTML and CSP headers are self-contained", async (t) => {
  const headers = readFileSync("dist/personal/_headers", "utf8");
  assert.match(headers, /connect-src 'none'/);
  assert.match(headers, /form-action 'none'/);
  assert.ok(!headers.includes("blob:"));
  const b = await chromium.launch();
  t.after(() => b.close());
  const p = await b.newPage({ javaScriptEnabled: false });
  await p.goto(pathToFileURL("dist/personal/index.html").href);
  assert.ok((await p.locator("main").innerText()).trim());
});

test("personal critical scripts and styles fit the transfer budget", () => {
  const bytes = ["js", "css"].reduce(
    (n, type) =>
      n + gzipSync(readFileSync("dist/personal/site." + type)).length,
    0,
  );
  console.log("personal", bytes);
  assert.ok(bytes <= 150000);
});

test("personal backlog links stay within app and cover L2-040..047 and J48..J53", () => {
  const appRoot = resolve("apps/public-sites/personal");
  const root = "apps/public-sites/personal/docs/issues/";
  const index = readFileSync(root + "README.md", "utf8");
  const ids = new Set();
  for (const file of readdirSync(root).filter((f) => /^\d{3}-/.test(f))) {
    assert.ok(index.includes("(" + file + ")"), file);
    const body = readFileSync(root + file, "utf8");
    assert.equal(body.match(/^\*\*Status:\*\*/gm)?.length, 1, file);
    for (const [, link] of body.matchAll(/\]\(([^)#]+)/g)) {
      if (/^https?:\/\//.test(link)) continue;
      const target = resolve(root, link);
      assert.ok(target.startsWith(appRoot + sep), `Cross-app link: ${link}`);
      assert.ok(existsSync(target), `Missing link: ${link}`);
    }
    if (!body.includes("**Type:** Slice")) continue;
    for (const id of body.match(/L2-\d{3}|J\d{2}/g) || []) ids.add(id);
  }
  for (let n = 40; n <= 47; n++) assert.ok(ids.has("L2-0" + n), "L2-0" + n);
  for (let n = 48; n <= 53; n++) assert.ok(ids.has("J" + n), "J" + n);
});

// L2-042 AC1, AC3 · issue 046
test("repository actions fit the approved listing rows without overlapping details", async (t) => {
  const p = await openSite(t);
  await p.goto(pathToFileURL("dist/personal/source.html").href);
  await p.evaluate(() => document.fonts.ready);
  for (const colorScheme of ["light", "dark"]) {
    await p.emulateMedia({ colorScheme });
    for (const [width, height, expected] of [[390, 844, 1145], [768, 1024, 1160], [1280, 900, 923]]) {
      await p.setViewportSize({ width, height });
      const rows = p.locator(".qb-index > div");
      assert.equal(await rows.count(), 3);
      for (const row of await rows.all()) {
        const detail = await row.getByRole("button").boundingBox();
        const link = await row.getByRole("link").boundingBox();
        assert.ok(link.height >= 24 && link.y >= detail.y + detail.height);
        assert.ok(link.x >= 0 && link.x + link.width <= width);
      }
      const actual = await p.evaluate(() => document.documentElement.scrollHeight);
      assert.equal(actual, expected, colorScheme + " listing at " + width);
    }
  }
});
