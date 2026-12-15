ARG NODE_IMAGE=public.ecr.aws/docker/library/node:26-alpine
ARG PNPM_VERSION=12.24.0
ARG RUNTIME_IMAGE=public.ecr.aws/docker/library/alpine:3.22

FROM ${NODE_IMAGE} AS builder

ARG PNPM_VERSION
ARG ADMIN_API_URL
ARG WEBSITE_ORIGIN

ENV NODE_ENV=production

WORKDIR /app

RUN npm install -g pnpm@${PNPM_VERSION}

COPY pnpm-workspace.yaml pnpm-lock.yaml package.json turbo.json ./
COPY admin/package.json ./admin/
COPY api/package.json ./api/
COPY cdk/package.json ./cdk/
COPY packages/admin-contract/package.json ./packages/admin-contract/
COPY packages/shared-contract/package.json ./packages/shared-contract/
COPY packages/ui/package.json ./packages/ui/
COPY packages/website-contract/package.json ./packages/website-contract/
COPY website/package.json ./website/

RUN pnpm install --frozen-lockfile \
    --filter @mileszko-landing-page/admin...

COPY admin ./admin
COPY packages/admin-contract ./packages/admin-contract
COPY packages/ui ./packages/ui

RUN echo "ADMIN_API_URL=${ADMIN_API_URL}" > ./admin/.env && \
    echo "WEBSITE_ORIGIN=${WEBSITE_ORIGIN}" >> ./admin/.env

RUN pnpm --filter @mileszko-landing-page/admin build

FROM ${RUNTIME_IMAGE}

RUN addgroup -g 1000 -S app && \
    adduser -S -u 1000 -G app app

WORKDIR /output

COPY --from=builder --chown=app:app /app/admin/dist/client ./

USER app
