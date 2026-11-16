# Builds and runs Allcess.
#
# One stage on purpose. The running server needs nearly everything the build
# does: Puppeteer's own Chrome and the system libraries it links against, and
# Prisma's CLI, which applies database migrations each time the container
# starts. A slimmer runtime stage would have to copy all of that back in.
#
# Railway builds on linux/amd64, which matters: Chrome for Testing has no
# ARM Linux build.

FROM node:24-bookworm-slim

WORKDIR /app

# Chrome downloads into the project rather than root's home directory, so the
# unprivileged user the server runs as can still find and execute it.
ENV PUPPETEER_CACHE_DIR=/app/.cache/puppeteer \
    NEXT_TELEMETRY_DISABLED=1 \
    PRISMA_HIDE_UPDATE_MESSAGE=true

# openssl before `npm ci`: Prisma picks which native migration engine to
# download by detecting the installed OpenSSL, and slim images have none.
# unzip: Puppeteer unpacks Chrome with it and the slim image doesn't ship it.
# Without it the first Railway builds failed, while every Mac, which has unzip
# built in, worked.
# The fonts are what the PDF report and scanned pages render with; without
# them Helvetica and Arial fall back to missing glyphs.
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates unzip fonts-liberation fonts-dejavu-core \
 && rm -rf /var/lib/apt/lists/*

# Dependencies first, so source edits don't redo the slow install layer.
# `npm ci` installs exactly package-lock.json, which matters here because
# package.json asks for "latest" on several packages. Dev dependencies are
# needed: Tailwind and TypeScript for the build, Prisma's CLI at release.
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
# prisma.config.ts reads DATABASE_URL when it loads, and the postinstall
# `prisma generate` needs it to exist, not to work. The real value only ever
# reaches the running container, never an image layer.
# PUPPETEER_SKIP_DOWNLOAD: Chrome gets its own step below, where a failure
# stops the build. Puppeteer's install script only prints a warning when the
# download fails, which once let an empty Chrome folder into the image.
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" PUPPETEER_SKIP_DOWNLOAD=true npm ci --include=dev

# Chrome, at the exact version this Puppeteer release is built for, plus the
# system libraries it needs. Puppeteer knows that list, but calls apt-get
# without refreshing the package index, which slim images ship empty, so
# refresh it first. Any leftover partial download is cleared before starting.
RUN apt-get update \
 && rm -rf "$PUPPETEER_CACHE_DIR" \
 && npx puppeteer browsers install chrome --install-deps \
 && rm -rf /var/lib/apt/lists/*

COPY . .

# NEXT_PUBLIC_ values are compiled into the JavaScript at build time, so they
# have to be present now; setting them only at runtime changes nothing.
# Railway passes a service variable in only when it is declared here.
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_CONTACT_EMAIL
ARG NEXT_PUBLIC_LEGAL_JURISDICTION
ARG NEXT_PUBLIC_LEGAL_NAME
ARG NEXT_PUBLIC_LEGAL_ADDRESS
# Paddle: the environment, the browser token and the four price ids.
ARG NEXT_PUBLIC_PADDLE_ENV
ARG NEXT_PUBLIC_PADDLE_CLIENT_TOKEN
ARG NEXT_PUBLIC_PADDLE_PRICE_STORE_MONTH
ARG NEXT_PUBLIC_PADDLE_PRICE_STORE_YEAR
ARG NEXT_PUBLIC_PADDLE_PRICE_AGENCY_MONTH
ARG NEXT_PUBLIC_PADDLE_PRICE_AGENCY_YEAR
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_CONTACT_EMAIL=$NEXT_PUBLIC_CONTACT_EMAIL \
    NEXT_PUBLIC_LEGAL_JURISDICTION=$NEXT_PUBLIC_LEGAL_JURISDICTION \
    NEXT_PUBLIC_LEGAL_NAME=$NEXT_PUBLIC_LEGAL_NAME \
    NEXT_PUBLIC_LEGAL_ADDRESS=$NEXT_PUBLIC_LEGAL_ADDRESS \
    NEXT_PUBLIC_PADDLE_ENV=$NEXT_PUBLIC_PADDLE_ENV \
    NEXT_PUBLIC_PADDLE_CLIENT_TOKEN=$NEXT_PUBLIC_PADDLE_CLIENT_TOKEN \
    NEXT_PUBLIC_PADDLE_PRICE_STORE_MONTH=$NEXT_PUBLIC_PADDLE_PRICE_STORE_MONTH \
    NEXT_PUBLIC_PADDLE_PRICE_STORE_YEAR=$NEXT_PUBLIC_PADDLE_PRICE_STORE_YEAR \
    NEXT_PUBLIC_PADDLE_PRICE_AGENCY_MONTH=$NEXT_PUBLIC_PADDLE_PRICE_AGENCY_MONTH \
    NEXT_PUBLIC_PADDLE_PRICE_AGENCY_YEAR=$NEXT_PUBLIC_PADDLE_PRICE_AGENCY_YEAR

RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" npm run build

ENV NODE_ENV=production

# The server writes its cache under .next at runtime; everything else stays
# read-only to it. Running as `node` rather than root limits what a page
# that broke out of Chrome's renderer could reach, since Chrome runs without
# its own sandbox in a container.
RUN chown -R node:node /app/.next
USER node

EXPOSE 3000
# Migrations first, then the server. They live here rather than in a Railway
# pre-deploy step because Railway stopped reading railway.json for services
# created after 28 August 2026, so that step never ran and the first deploy
# started against a database with no tables.
#
# `migrate deploy` only applies migrations not yet recorded, and holds a
# Postgres advisory lock while it does, so it is safe on every restart and when
# an old and new container briefly overlap during a deploy. If it fails, the
# container exits and never answers the health check, so Railway keeps the
# previous deployment serving.
#
# `exec` replaces the shell with the server, so Railway's shutdown signal
# reaches Next directly instead of stopping at sh. Next binds to Railway's PORT
# on all interfaces by default.
CMD ["sh", "-c", "node_modules/.bin/prisma migrate deploy && exec node_modules/.bin/next start"]
