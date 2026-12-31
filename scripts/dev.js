import { once } from "node:events";
import { existsSync, readFileSync, statSync } from "node:fs";
import http from "node:http";
import { extname, join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import {
  buildSites,
  discoverSites,
  readSiteConfig,
} from "./build-public-sites.js";
function computeDefaultPorts() {
  const ports = {};
  let nextPort = 4282;
  for (const slug of discoverSites()) {
    const config = readSiteConfig(slug);
    if (Number.isInteger(config.devPort)) {
      ports[slug] = config.devPort;
    } else {
      while (Object.values(ports).includes(nextPort)) nextPort++;
      ports[slug] = nextPort++;
    }
  }
  return ports;
}

export const SITES = discoverSites();
export const DEFAULT_PORTS = computeDefaultPorts();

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
};

const DEFAULT_SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy":
    "default-src 'self'; connect-src 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
};

function parsePort(value) {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`Invalid port: ${value}`);
  }
  return port;
}

function optionValue(args, flag) {
  const index = args.indexOf(flag);
  if (index === -1) return undefined;
  const value = args[index + 1];
  if (value === undefined || value.startsWith("--")) {
    throw new Error(`Missing value for ${flag}`);
  }
  return value;
}

export function parseHeadersFile(filePath) {
  if (!existsSync(filePath)) return { ...DEFAULT_SECURITY_HEADERS };
  const headers = {};
  for (const rawLine of readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || line === "/*") continue;
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim();
    const value = line.slice(colon + 1).trim();
    if (key && value) headers[key] = value;
  }
  return { ...DEFAULT_SECURITY_HEADERS, ...headers };
}

function applyHeaders(res, headers) {
  for (const [key, value] of Object.entries(headers)) {
    res.setHeader(key, value);
  }
}

export async function serveSites({
  sites = discoverSites(),
  port = DEFAULT_PORTS[sites[0]],
  build = true,
} = {}) {
  const available = discoverSites();
  const allowedSites = [...new Set(sites)];
  if (allowedSites.length !== 1) {
    throw new Error(`Expected one site. Valid sites: ${available.join(", ")}`);
  }
  const invalid = allowedSites.filter((site) => !available.includes(site));
  if (invalid.length) {
    throw new Error(
      `Unknown site(s): ${invalid.join(", ")}. Valid sites: ${available.join(", ")}`,
    );
  }

  if (build) {
    await buildSites(allowedSites);
  }

  const distRoot = resolve("dist");
  const siteHeaders = new Map(
    allowedSites.map((site) => [
      site,
      parseHeadersFile(join(distRoot, site, "_headers")),
    ]),
  );

  const server = http.createServer((req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      applyHeaders(res, DEFAULT_SECURITY_HEADERS);
      return res.writeHead(405).end();
    }

    const rawUrl = (req.url || "/").split("?")[0];
    let pathname;
    try {
      pathname = decodeURIComponent(rawUrl);
    } catch {
      applyHeaders(res, DEFAULT_SECURITY_HEADERS);
      return res.writeHead(400).end();
    }

    if (pathname.includes("\0") || pathname.includes("\\")) {
      applyHeaders(res, DEFAULT_SECURITY_HEADERS);
      return res.writeHead(403).end();
    }

    const segments = pathname.split("/");
    if (segments.includes("..")) {
      applyHeaders(res, DEFAULT_SECURITY_HEADERS);
      return res.writeHead(403).end();
    }

    if (pathname === "/") {
      applyHeaders(res, siteHeaders.get(allowedSites[0]));
      return res.writeHead(302, { Location: `/${allowedSites[0]}/` }).end();
    }

    const topSegment = segments[1];
    if (allowedSites.includes(topSegment) && pathname === `/${topSegment}`) {
      applyHeaders(res, siteHeaders.get(topSegment));
      return res.writeHead(302, { Location: `/${topSegment}/` }).end();
    }

    if (!allowedSites.includes(topSegment)) {
      applyHeaders(res, DEFAULT_SECURITY_HEADERS);
      return res.writeHead(404).end();
    }

    if (segments.at(-1) === "_headers") {
      applyHeaders(res, DEFAULT_SECURITY_HEADERS);
      return res.writeHead(404).end();
    }

    const relative = pathname.replace(/^\/+/, "");
    let filePath = resolve(distRoot, relative);
    if (filePath !== distRoot && !filePath.startsWith(distRoot + sep)) {
      applyHeaders(res, DEFAULT_SECURITY_HEADERS);
      return res.writeHead(403).end();
    }

    if (pathname.endsWith("/")) {
      filePath = join(filePath, "index.html");
      if (!filePath.startsWith(distRoot + sep)) {
        applyHeaders(res, DEFAULT_SECURITY_HEADERS);
        return res.writeHead(403).end();
      }
    }

    if (!existsSync(filePath) || !statSync(filePath).isFile()) {
      applyHeaders(
        res,
        siteHeaders.get(topSegment) ?? DEFAULT_SECURITY_HEADERS,
      );
      return res.writeHead(404).end();
    }

    const ext = extname(filePath).toLowerCase();
    applyHeaders(res, siteHeaders.get(topSegment) ?? DEFAULT_SECURITY_HEADERS);
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    });
    if (req.method === "HEAD") return res.end();
    return res.end(readFileSync(filePath));
  });

  server.listen(port, "127.0.0.1");
  await once(server, "listening");
  const boundPort = server.address().port;
  const url = `http://127.0.0.1:${boundPort}/${allowedSites[0]}/`;
  const urls = Object.fromEntries(
    allowedSites.map((site) => [site, `http://127.0.0.1:${boundPort}/${site}/`]),
  );

  return {
    port: boundPort,
    url,
    urls,
    close: () => new Promise((resolveClose) => server.close(resolveClose)),
  };
}

async function runCli(args) {
  const [command, target] = args;
  const noBuild = args.includes("--no-build");
  const sitesList = discoverSites();
  const ports = computeDefaultPorts();

  if (command === "start") {
    if (sitesList.includes(target)) {
      const rawPort = optionValue(args, "--port") ?? process.env.PORT;
      const port = rawPort !== undefined ? parsePort(rawPort) : ports[target];
      const server = await serveSites({ sites: [target], port, build: !noBuild });

      let closing = false;
      const shutdown = async () => {
        if (closing) return;
        closing = true;
        await server.close();
        process.exit(0);
      };
      process.on("SIGINT", shutdown);
      process.on("SIGTERM", shutdown);

      console.log(`${target} running at ${server.url}`);
      return;
    }

    throw new Error(
      `Unknown start target: ${target}. Valid targets: ${sitesList.join(", ")}`,
    );
  }

  throw new Error("Usage: node scripts/dev.js start <site>");
}

const isEntrypoint =
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (isEntrypoint) {
  try {
    await runCli(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
