# Personal local gateway

Use Node.js 22.13 or later and OpenSSL on `PATH`. Build from the repository root with `npm ci` and `npm run build`. The gateway serves `dist/personal` and applies its `_headers` rules.

## Standard-port configuration

For an isolated Personal installation, `npm run start:gateway:standard` listens on the source deployment’s IPv4 loopback address, `127.0.0.72`. It serves the `quinntyne.local` virtual host on TCP 443 and issues a 308 upgrade from TCP 80. Reserve that address and both ports for the gateway on the target machine. Where the OS requires it, configure a loopback alias first. On macOS the alias command is `sudo ifconfig lo0 alias 127.0.0.72 netmask 255.255.255.255`. Use an account allowed to bind the standard ports, or use the forwarding setup below.

For browser name resolution on the isolated machine, add this host entry. The probe below supplies that mapping per request.

```text
127.0.0.72 quinntyne.local
```

The first start generates a checkout-local CA and a server certificate with `DNS:quinntyne.local` in `.local-tls/`. Keep that directory private. For command-line verification, use the CA certificate explicitly. For browser use, import only `.local-tls/ca.pem` as a trusted root in the dedicated local test user's trust store.

```sh
curl --noproxy '*' --resolve quinntyne.local:80:127.0.0.72 -I http://quinntyne.local/
curl --noproxy '*' --resolve quinntyne.local:443:127.0.0.72 --cacert .local-tls/ca.pem -I https://quinntyne.local/
curl --noproxy '*' --resolve quinntyne.local:443:127.0.0.72 --cacert .local-tls/ca.pem -I 'https://quinntyne.local/portfolio/about.html?from=bookmark'
```

Expect `308` to `https://quinntyne.local/`, `200` with the site's security headers, and `302` to `https://photography.quinntyne.local/about.html`, respectively.

## Configuration behind the existing loopback forwarding

Use `npm run start:gateway` if the host already provides standard-port forwarding. This starts the same Personal TLS gateway on `127.0.0.1` and `::1`. The source deployment's forwarding map is:

| Frontend address | HTTP forward | HTTPS forward |
| --- | --- | --- |
| `127.0.0.72` | `127.0.0.1:4290` | `127.0.0.1:4291` |
| `fd71:7569:6e6e::1` | `[::1]:4290` | `[::1]:4291` |

Use TCP forwarding so the client’s TLS connection and HTTP host reach the Personal gateway. Point only `quinntyne.local` at the Personal installation's forwarding address. A shared source gateway needs a hostname-aware frontend to keep serving its other hostnames on the same addresses. The Photography host resolves and runs independently.

For rollback of a new isolated installation, stop the Personal process and remove its own hosts entry, added loopback alias and imported local CA. See the [source rollback map](../README.md#design-and-rollback) for the original gateway.
