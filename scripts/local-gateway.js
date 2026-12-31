import { spawnSync } from "node:child_process";
import { once } from "node:events";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import http from "node:http";
import https from "node:https";
import { extname, join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { discoverSites, readSiteConfig } from "./build-public-sites.js";
import { parseHeadersFile } from "./dev.js";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
};

const FALLBACK_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy":
    "default-src 'self'; connect-src 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
};

export const DEFAULT_HTTP_PORT = Number(process.env.GATEWAY_HTTP_PORT || 4290);
export const DEFAULT_HTTPS_PORT = Number(process.env.GATEWAY_HTTPS_PORT || 4291);
export const DEFAULT_TLS_DIR = resolve(".local-tls");

const STANDARD_PORT_PROFILE = {
  addresses: ["127.0.0.72"],
  httpPort: 80,
  httpsPort: 443,
};

export function discoverLocalTargets() {
  const targets = [];
  const seenHosts = new Set();

  for (const slug of discoverSites()) {
    const config = readSiteConfig(slug);
    if (!config.localHost) continue;
    const host = config.localHost.toLowerCase();
    if (seenHosts.has(host)) {
      throw new Error(`Duplicate localHost configured: ${host}`);
    }
    seenHosts.add(host);
    targets.push({
      kind: "site",
      key: slug,
      slug,
      title: config.title || slug,
      host,
    });
  }

  return targets;
}

function runOpenssl(args) {
  const result = spawnSync("openssl", args, { encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(
      `openssl ${args[0]} failed:\n${result.stderr || result.stdout}`,
    );
  }
}

export function ensureTlsCerts({ tlsDir = DEFAULT_TLS_DIR, hosts } = {}) {
  const hostList = [
    ...new Set(
      (hosts || discoverLocalTargets().map((t) => t.host)).map((h) =>
        h.toLowerCase(),
      ),
    ),
  ].sort();

  if (!hostList.length) {
    throw new Error("No local hosts configured for TLS certificate.");
  }

  mkdirSync(tlsDir, { recursive: true, mode: 0o700 });
  const caPath = join(tlsDir, "ca.pem");
  const caKeyPath = join(tlsDir, "ca-key.pem");
  const certPath = join(tlsDir, "server.pem");
  const keyPath = join(tlsDir, "server-key.pem");
  const hostsMetaPath = join(tlsDir, "hosts.json");
  const serialPath = join(tlsDir, "ca.srl");

  let caRegenerated = false;
  if (!existsSync(caPath) || !existsSync(caKeyPath)) {
    runOpenssl([
      "req",
      "-x509",
      "-newkey",
      "rsa:2048",
      "-nodes",
      "-sha256",
      "-days",
      "3650",
      "-subj",
      "/CN=Quinntyne Local CA",
      "-addext",
      "basicConstraints=critical,CA:TRUE",
      "-addext",
      "keyUsage=critical,keyCertSign,cRLSign",
      "-keyout",
      caKeyPath,
      "-out",
      caPath,
    ]);
    chmodSync(caKeyPath, 0o600);
    caRegenerated = true;
  }

  let currentHosts = null;
  if (existsSync(hostsMetaPath)) {
    try {
      currentHosts = JSON.parse(readFileSync(hostsMetaPath, "utf8"));
    } catch {
      currentHosts = null;
    }
  }
  const hostsMatch =
    Array.isArray(currentHosts) &&
    currentHosts.length === hostList.length &&
    currentHosts.every((h, i) => h === hostList[i]);

  if (
    caRegenerated ||
    !existsSync(certPath) ||
    !existsSync(keyPath) ||
    !hostsMatch
  ) {
    const csrPath = join(tlsDir, "server.csr");
    const extPath = join(tlsDir, "server.ext");
    const san = hostList.map((h) => `DNS:${h}`).join(",");
    writeFileSync(
      extPath,
      [
        "basicConstraints=CA:FALSE",
        "keyUsage=critical,digitalSignature,keyEncipherment",
        "extendedKeyUsage=serverAuth",
        `subjectAltName=${san}`,
        "",
      ].join("\n"),
    );
    runOpenssl([
      "req",
      "-newkey",
      "rsa:2048",
      "-nodes",
      "-sha256",
      "-subj",
      `/CN=${hostList[0]}`,
      "-keyout",
      keyPath,
      "-out",
      csrPath,
    ]);
    runOpenssl([
      "x509",
      "-req",
      "-sha256",
      "-days",
      "825",
      "-in",
      csrPath,
      "-CA",
      caPath,
      "-CAkey",
      caKeyPath,
      "-CAcreateserial",
      "-CAserial",
      serialPath,
      "-extfile",
      extPath,
      "-out",
      certPath,
    ]);
    chmodSync(keyPath, 0o600);
    writeFileSync(hostsMetaPath, JSON.stringify(hostList, null, 2) + "\n");
  }

  return {
    tlsDir,
    caPath,
    certPath,
    keyPath,
    hosts: hostList,
    cert: readFileSync(certPath),
    key: readFileSync(keyPath),
  };
}

function normalizeHost(headerValue) {
  if (!headerValue) return "";
  const trimmed = headerValue.trim().toLowerCase();
  if (trimmed.startsWith("[")) {
    const close = trimmed.indexOf("]");
    return close === -1 ? trimmed : trimmed.slice(0, close + 1);
  }
  const colon = trimmed.indexOf(":");
  return colon === -1 ? trimmed : trimmed.slice(0, colon);
}

function applyHeaders(res, headers) {
  for (const [key, value] of Object.entries(headers)) {
    res.setHeader(key, value);
  }
}

export async function startGateway({
  addresses = ["127.0.0.1", "::1"],
  httpPort = DEFAULT_HTTP_PORT,
  httpsPort = DEFAULT_HTTPS_PORT,
  tlsDir = DEFAULT_TLS_DIR,
  distRoot = resolve("dist"),
  targets = discoverLocalTargets(),
} = {}) {
  const byHost = new Map(targets.map((t) => [t.host.toLowerCase(), t]));
  const siteHeaders = new Map(
    targets
      .filter((t) => t.kind === "site")
      .map((t) => [t.slug, parseHeadersFile(join(distRoot, t.slug, "_headers"))]),
  );
  const hosts = targets.map((t) => t.host.toLowerCase());
  const tls = ensureTlsCerts({ tlsDir, hosts });

  const serveStatic = (target, req, res) => {
    const headers = siteHeaders.get(target.slug) || FALLBACK_HEADERS;
    if (req.method !== "GET" && req.method !== "HEAD") {
      applyHeaders(res, FALLBACK_HEADERS);
      return res.writeHead(405).end();
    }
    const rawUrl = (req.url || "/").split("?")[0];
    let pathname;
    try {
      pathname = decodeURIComponent(rawUrl);
    } catch {
      applyHeaders(res, FALLBACK_HEADERS);
      return res.writeHead(400).end();
    }
    if (pathname.includes("\0") || pathname.includes("\\")) {
      applyHeaders(res, FALLBACK_HEADERS);
      return res.writeHead(403).end();
    }
    const segments = pathname.split("/");
    if (segments.includes("..")) {
      applyHeaders(res, FALLBACK_HEADERS);
      return res.writeHead(403).end();
    }
    if (segments.at(-1) === "_headers") {
      applyHeaders(res, FALLBACK_HEADERS);
      return res.writeHead(404).end();
    }

    const siteRoot = resolve(distRoot, target.slug);
    const relative = pathname.replace(/^\/+/, "");
    let filePath = relative ? resolve(siteRoot, relative) : siteRoot;
    if (filePath !== siteRoot && !filePath.startsWith(siteRoot + sep)) {
      applyHeaders(res, FALLBACK_HEADERS);
      return res.writeHead(403).end();
    }
    if (pathname === "/" || pathname.endsWith("/")) {
      filePath = join(filePath, "index.html");
    }

    if (!existsSync(filePath) || !statSync(filePath).isFile()) {
      if (segments[1] === "portfolio") {
        const suffix = pathname.slice("/portfolio".length) || "/";
        applyHeaders(res, headers);
        return res
          .writeHead(302, { Location: `https://photography.quinntyne.local${suffix}` })
          .end();
      }
      applyHeaders(res, headers);
      return res.writeHead(404).end();
    }

    const ext = extname(filePath).toLowerCase();
    applyHeaders(res, headers);
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    });
    if (req.method === "HEAD") return res.end();
    return res.end(readFileSync(filePath));
  };

  const httpServers = [];
  const httpsServers = [];
  let boundHttpPort = httpPort;
  let boundHttpsPort = httpsPort;

  for (const address of addresses) {
    const httpServer = http.createServer((req, res) => {
      const hostname = normalizeHost(req.headers.host);
      const target = byHost.get(hostname);
      if (!target) {
        res.writeHead(421, { "Content-Type": "text/plain; charset=utf-8" });
        return res.end("Unknown local host");
      }
      const location = `https://${hostname}${req.url || "/"}`;
      res.writeHead(308, { Location: location });
      return res.end();
    });
    httpServers.push(httpServer);
    httpServer.listen(boundHttpPort, address);
    await once(httpServer, "listening");
    boundHttpPort = httpServer.address().port;

    const httpsServer = https.createServer(
      {
        cert: tls.cert,
        key: tls.key,
        minVersion: "TLSv1.2",
      },
      (req, res) => {
        const hostname = normalizeHost(req.headers.host);
        const target = byHost.get(hostname);
        if (!target) {
          res.writeHead(421, { "Content-Type": "text/plain; charset=utf-8" });
          return res.end("Unknown local host");
        }
        return serveStatic(target, req, res);
      },
    );
    httpsServers.push(httpsServer);
    httpsServer.listen(boundHttpsPort, address);
    await once(httpsServer, "listening");
    boundHttpsPort = httpsServer.address().port;
  }

  return {
    httpPort: boundHttpPort,
    httpsPort: boundHttpsPort,
    hosts,
    tls,
    targets,
    close: async () => {
      const all = [...httpServers, ...httpsServers];
      await Promise.all(
        all.map((srv) => new Promise((resolveClose) => srv.close(resolveClose))),
      );
    },
  };
}

const isEntrypoint =
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (isEntrypoint) {
  const gateway = await startGateway(
    process.argv.includes("--standard-ports") ? STANDARD_PORT_PROFILE : undefined,
  );
  let closing = false;
  const shutdown = async () => {
    if (closing) return;
    closing = true;
    await gateway.close();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  console.log(
    `Local gateway listening (HTTP :${gateway.httpPort} -> HTTPS :${gateway.httpsPort}):`,
  );
  for (const target of gateway.targets) {
    console.log(`  - https://${target.host} (${target.key})`);
  }
}
