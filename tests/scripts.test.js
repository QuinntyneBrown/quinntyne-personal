// Acceptance Test
// Traces to: Personal issue 115
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import http from "node:http";
import test from "node:test";

function rawGet(port, path) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { host: "127.0.0.1", port, path, method: "GET" },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks).toString("utf8"),
          });
        });
      },
    );
    req.on("error", reject);
    req.end();
  });
}

test("selective public-site build succeeds for one site and rejects unknown site names", () => {
  const ok = spawnSync(
    process.execPath,
    ["scripts/build-public-sites.js", "personal"],
    { encoding: "utf8" },
  );
  assert.equal(ok.status, 0, ok.stderr || ok.stdout);
  for (const file of [
    "dist/personal/index.html",
    "dist/personal/site.js",
    "dist/personal/site.css",
    "dist/personal/_headers",
    "dist/personal/fonts/sans.woff2",
    "dist/personal/images/avatar-400.webp",
  ]) {
    assert.ok(existsSync(file), `missing build artifact: ${file}`);
  }

  const bad = spawnSync(
    process.execPath,
    ["scripts/build-public-sites.js", "unknown-site"],
    { encoding: "utf8" },
  );
  assert.notEqual(bad.status, 0, "expected unknown site name to fail");
});

test("single-site server redirects root, applies _headers, isolates other sites, and blocks traversal", async (t) => {
  const { serveSites } = await import("../scripts/dev.js");
  const server = await serveSites({
    sites: ["personal"],
    port: 0,
    build: false,
  });
  t.after(() => server.close());

  const root = await rawGet(server.port, "/");
  assert.equal(root.status, 302);
  assert.equal(root.headers.location, "/personal/");

  const noSlash = await rawGet(server.port, "/personal");
  assert.equal(noSlash.status, 302);
  assert.equal(noSlash.headers.location, "/personal/");

  const home = await rawGet(server.port, "/personal/");
  assert.equal(home.status, 200);
  assert.match(home.headers["content-type"] || "", /text\/html/);
  assert.equal(home.headers["x-content-type-options"], "nosniff");
  assert.equal(home.headers["referrer-policy"], "no-referrer");
  const headersFile = readFileSync("dist/personal/_headers", "utf8");
  const expectedCsp = headersFile
    .split(/\r?\n/)
    .find((line) => line.trim().startsWith("Content-Security-Policy:"))
    ?.split(":")
    .slice(1)
    .join(":")
    .trim();
  assert.ok(expectedCsp);
  assert.equal(home.headers["content-security-policy"], expectedCsp);

  assert.equal(
    (await rawGet(server.port, "/personal/fonts/sans.woff2")).status,
    200,
  );
  assert.equal(
    (await rawGet(server.port, "/personal/images/avatar-400.webp")).status,
    200,
  );
  assert.equal((await rawGet(server.port, "/coaching/")).status, 404);
  assert.equal((await rawGet(server.port, "/personal/_headers")).status, 404);

  const rawTraversal = await rawGet(server.port, "/../package.json");
  assert.ok([403, 404].includes(rawTraversal.status), String(rawTraversal.status));
  const encodedTraversal = await rawGet(server.port, "/%2e%2e/package.json");
  assert.ok(
    [403, 404].includes(encodedTraversal.status),
    String(encodedTraversal.status),
  );
});
