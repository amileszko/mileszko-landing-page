ARG NODE_IMAGE=public.ecr.aws/docker/library/node:26-alpine
ARG PNPM_VERSION=12.24.0
ARG RUNTIME_IMAGE=public.ecr.aws/docker/library/alpine:3.22

FROM ${NODE_IMAGE} AS builder

ARG PNPM_VERSION

ENV NODE_ENV=production

WORKDIR /app

RUN npm install -g pnpm@${PNPM_VERSION}

COPY pnpm-workspace.yaml pnpm-lock.yaml package.json turbo.json ./
COPY api/package.json ./api/
COPY packages/admin-contract/package.json ./packages/admin-contract/
COPY packages/shared-contract/package.json ./packages/shared-contract/
COPY packages/website-contract/package.json ./packages/website-contract/

RUN pnpm install --frozen-lockfile --filter @mileszko-landing-page/api...

COPY packages/admin-contract ./packages/admin-contract
COPY packages/shared-contract ./packages/shared-contract
COPY packages/website-contract ./packages/website-contract
COPY api ./api

RUN pnpm --filter @mileszko-landing-page/api build

FROM ${RUNTIME_IMAGE}

RUN addgroup -g 1000 -S app && \
    adduser -S -u 1000 -G app app

WORKDIR /output

COPY --from=builder --chown=app:app /app/api/dist ./

USER app
