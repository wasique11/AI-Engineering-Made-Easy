# syntax=docker/dockerfile:1
# AI Engineering Made Easy: multi-stage build.
#   dev   : Vite dev server with hot reload (source is bind-mounted by compose.yaml)
#   build : validates content and produces the static bundle in /app/dist
#   prod  : unprivileged Nginx serving the bundle with a health check
# Base images are pinned by version tag and digest for reproducible builds.

ARG NODE_IMAGE=node:22.21-alpine3.22@sha256:b2358485e3e33bc3a33114d2b1bdb18cdbe4df01bd2b257198eb51beb1f026c5
ARG NGINX_IMAGE=nginxinc/nginx-unprivileged:1.29-alpine@sha256:0c79d56aee561a1d81c63f00eee5fb5fe29279560cdc55e91425133104c7fbe6

# ---------- dependencies ----------
FROM ${NODE_IMAGE} AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# Behind a TLS-inspecting proxy, pass its CA bundle as a build secret (optional):
#   docker build --secret id=extra_ca,src=/path/to/ca.pem ...
RUN --mount=type=secret,id=extra_ca,required=false \
    if [ -f /run/secrets/extra_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/extra_ca; fi; \
    npm ci --no-audit --no-fund

# ---------- development ----------
FROM deps AS dev
ENV NODE_ENV=development
EXPOSE 5173
HEALTHCHECK --interval=15s --timeout=4s --start-period=20s --retries=5 \
  CMD wget -qO- http://127.0.0.1:5173/ >/dev/null || exit 1
CMD ["npm", "run", "dev"]

# ---------- build ----------
FROM deps AS build
ENV NODE_ENV=production
COPY . .
RUN npm run build

# ---------- production ----------
FROM ${NGINX_IMAGE} AS prod
LABEL org.opencontainers.image.title="AI Engineering Made Easy" \
      org.opencontainers.image.description="Interactive AI Engineering course served as a static site"
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1
