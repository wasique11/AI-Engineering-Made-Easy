# Docker guide

The project ships one multi-stage `Dockerfile` and a `compose.yaml` with two services.

| Service | Target | Port | Purpose |
|---|---|---|---|
| `dev` | `dev` | 5173 (`DEV_PORT`) | Vite dev server with hot reload; the source folder is bind-mounted |
| `prod` | `prod` | 8080 (`PROD_PORT`) | Unprivileged Nginx serving the built site; behind the `prod` profile |

Requirements: Docker Engine with BuildKit (Docker 23 or newer) and Docker Compose v2.

## Development

```bash
docker compose up --build dev
# open http://localhost:5173
```

- The project folder is mounted at `/app`; `node_modules` lives in a named volume so the host's own `node_modules` (if any) does not leak in.
- File watching uses polling (`CHOKIDAR_USEPOLLING=true`), which works on Docker Desktop for macOS and Windows where file events do not cross the mount.
- Edit any file under `src/` and the browser updates. CSS changes apply without a reload; JS changes trigger a page reload.
- To use another port: `DEV_PORT=5180 docker compose up dev` (the HMR client port follows it).
- After changing `package.json`, rebuild: `docker compose build dev && docker compose up -V dev` (`-V` recreates the `node_modules` volume).

## Production

```bash
docker compose --profile prod up -d --build prod
curl http://localhost:8080/healthz          # ok
docker compose --profile prod ps            # STATUS shows (healthy)
docker compose --profile prod down
```

Without Compose:

```bash
docker build --target prod -t ai-engineering-made-easy:prod .
docker run -d --name aieme -p 8080:8080 --read-only --tmpfs /tmp --tmpfs /var/cache/nginx \
  --cap-drop ALL --security-opt no-new-privileges:true ai-engineering-made-easy:prod
```

### What the build does

1. `deps`: `npm ci` from the lockfile on `node:22.21-alpine3.22`.
2. `build`: copies the source and runs `npm run build`, which regenerates the syllabus, **validates all 489 lessons** and bundles the site. A content error fails the image build.
3. `prod`: copies `dist/` into `nginxinc/nginx-unprivileged:1.29-alpine`. Node and the source code are not in the final image.

Both base images are pinned by tag and by digest in the `ARG` lines at the top of the `Dockerfile`. To update, pull the new tag, read its digest with `docker inspect --format '{{index .RepoDigests 0}}' <image>`, and replace the value.

### Runtime hardening

- Runs as the `nginx` user (UID 101), never root.
- Read-only root filesystem; `/tmp` and `/var/cache/nginx` are tmpfs.
- All Linux capabilities dropped and `no-new-privileges` set. Port 8080 needs no privileges.
- Security headers on every response: CSP (`default-src 'self'`, no inline scripts), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`. `server_tokens off`.
- Fingerprinted files under `/assets/` are cached for a year (`immutable`); `index.html` uses `no-cache` so a new deployment is picked up at once.
- Unknown paths fall back to `index.html` so deep links like `/lesson/p8-5-hybrid-search` work; a missing file under `/assets/` returns 404.

### Health checks

| Image | Check | Interval |
|---|---|---|
| `prod` | `wget http://127.0.0.1:8080/healthz` (Nginx returns `ok` without touching disk) | 30 s, 3 retries |
| `dev` | `wget http://127.0.0.1:5173/` | 15 s, 5 retries, 20 s start period |

## Building behind a TLS-inspecting proxy

If `npm ci` fails with a certificate error inside the build, pass the proxy's CA bundle as a BuildKit secret. The secret is used only for that `RUN` step and is not stored in any image layer.

```bash
docker build --secret id=extra_ca,src=/path/to/proxy-ca.pem \
  --build-arg HTTPS_PROXY=$HTTPS_PROXY --target prod -t ai-engineering-made-easy:prod .
```

Without the secret the step runs normally.

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| Container restarts with `socket() [::]:8080 failed (97: Address family not supported)` | An IPv6 `listen` line on a host without IPv6. The shipped config listens on IPv4 only for this reason. If you need IPv6, add `listen [::]:8080;` to `nginx/default.conf` on hosts that support it |
| Build stops at `npm run build` with `error p..-..: ...` | A lesson failed validation. The message names the lesson and the rule. Fix the content; do not skip the validator |
| Dev server does not see edits | Make sure `CHOKIDAR_USEPOLLING=true` is set (it is in `compose.yaml`) |
| Port already in use | Set `DEV_PORT` or `PROD_PORT` |
| Page loads but fonts look wrong | Check the browser console for CSP errors. Fonts must be served as files from `/assets/` (`vite.config.js` keeps them from being inlined) |

## How this setup was verified (2026-12-09)

- Fresh build with `--no-cache` of both targets succeeded.
- `prod` became `healthy`. `/` and a deep lesson route returned 200, `/healthz` returned `ok`, response headers contained the CSP and other headers above, assets were gzip-encoded with `immutable` caching, a missing asset returned 404, the process ran as UID 101, and writing to the root filesystem failed as expected.
- `dev` became `healthy` on a non-default port. A scripted browser test changed a CSS variable in a mounted file and confirmed the page picked it up without a reload, while Vite logged an `hmr update`.
- The Playwright suite (`tests/e2e.mjs`) ran against the `prod` container: 12 of 12 tests passed, including opening all 489 lessons with no console errors.
