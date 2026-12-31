# FE (Next) + API (Hono BFF) + worker/cron dùng chung image
FROM postgres:16-bookworm AS pg-tools

FROM node:20-bookworm-slim AS base

COPY --from=pg-tools /usr/lib/postgresql/16/bin/pg_dump /usr/bin/pg_dump
COPY --from=pg-tools /usr/lib/postgresql/16/bin/pg_isready /usr/bin/pg_isready

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    unzip \
    libpq5 \
  && curl -fsSL https://rclone.org/install.sh | bash \
  && rm -rf /var/lib/apt/lists/*

RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Dev: mount source + pnpm dev (hot reload) — docker-compose.dev.yml
FROM deps AS dev
ENV NODE_ENV=development
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
COPY . .
EXPOSE 3000
ENTRYPOINT ["docker/entrypoint-app.sh"]
CMD ["pnpm", "dev", "--hostname", "0.0.0.0", "--port", "3000"]

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# next build pre-renders pages; DB không có lúc build image
ENV DATABASE_URL=postgresql://vinfast:vinfast@127.0.0.1:5432/vinfast
ENV BETTER_AUTH_SECRET=docker-build-placeholder-min-32-chars
ENV LANDING_API_KEY=docker-build-placeholder-key
# Public GA4 ID only; disabled unless privacy review is explicitly complete.
ARG NEXT_PUBLIC_GA4_MEASUREMENT_ID=
ARG NEXT_PUBLIC_GA4_PRIVACY_READY=false
ENV NEXT_PUBLIC_GA4_MEASUREMENT_ID=${NEXT_PUBLIC_GA4_MEASUREMENT_ID}
ENV NEXT_PUBLIC_GA4_PRIVACY_READY=${NEXT_PUBLIC_GA4_PRIVACY_READY}
RUN pnpm build

FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000

COPY --from=build /app ./

RUN chmod +x docker/entrypoint-app.sh

EXPOSE 3000

ENTRYPOINT ["docker/entrypoint-app.sh"]
CMD ["pnpm", "exec", "next", "start", "--hostname", "0.0.0.0", "--port", "3000"]