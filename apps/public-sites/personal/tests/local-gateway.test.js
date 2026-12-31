// Acceptance Test
// Traces to: Personal L2-048 and issue 115
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import http from "node:http";
import https from "node:https";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { startGateway } from "../../../../scripts/local-gateway.js";

const hostname = "quinntyne.local";
const tlsDir = mkdtempSync(join(tmpdir(), "personal-gateway-test-"));
let gateway;
let ca;

before(async () => {
  gateway = await startGateway({ httpPort: 0, httpsPort: 0, tlsDir });
  ca = readFileSync(gateway.tls.caPath);
});

after(async () => {
  await gateway?.close();
  rmSync(tlsDir, { recursive: true, force: true });
});

function request(path, { secure = true, method = "GET", host = hostname } = {}) {
  const transport = secure ? https : http;
  return new Promise((resolve, reject) => {
    const req = transport.request(
      {
        hostname: "127.0.0.1",
        port: secure ? gateway.httpsPort : gateway.httpPort,
        agent: false,
        headers: { host },
        ...(secure ? { servername: hostname, ca } : {}),
        path,
        method,
      },
      (res) => {
        res.resume();
        resolve(res);
      },
    );
    req.on("error", reject);
    req.end();
  });
}

test("Personal gateway upgrades HTTP and serves the static site with trusted TLS and security headers", async () => {
  assert.deepEqual(gateway.hosts, [hostname]);
  const upgrade = await request("/portfolio/about.html?from=personal", { secure: false });
  assert.equal(upgrade.statusCode, 308);
  assert.equal(upgrade.headers.location, "https://quinntyne.local/portfolio/about.html?from=personal");

  const home = await request("/");
  assert.equal(home.statusCode, 200);
  assert.match(home.headers["content-security-policy"], /connect-src 'none'/);
  assert.equal(home.headers["x-content-type-options"], "nosniff");
  assert.equal(home.headers["referrer-policy"], "no-referrer");
  assert.equal((await request("/_headers")).statusCode, 404);
  assert.equal((await request("/", { host: "unknown.local" })).statusCode, 421);
  assert.equal((await request("/", { host: "photography.quinntyne.local" })).statusCode, 421);
});

test("legacy Photography redirects match the source gateway's path and query handling", async () => {
  const origin = "https://photography.quinntyne.local";
  const cases = [
    ["/portfolio", "/"],
    ["/portfolio/", "/"],
    ["/portfolio/home.html", "/home.html"],
    ["/portfolio/about.html", "/about.html"],
    ["/portfolio/index.html", "/index.html"],
    ["/portfolio/images/gallery.webp?cache=1", "/images/gallery.webp"],
    ["/portfolio%2Fabout.html", "/about.html"],
  ];
  for (const [path, suffix] of cases) {
    for (const method of ["GET", "HEAD"]) {
      const response = await request(path, { method });
      assert.equal(response.statusCode, 302, `${method} ${path}`);
      assert.equal(response.headers.location, origin + suffix);
    }
  }
  assert.equal((await request("/portfolios/about.html")).statusCode, 404);
  assert.equal((await request("/portfolio/_headers")).statusCode, 404);
  assert.equal((await request("/portfolio/", { method: "POST" })).statusCode, 405);
});
