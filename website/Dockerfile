ARG NODE_IMAGE=public.ecr.aws/docker/library/node:26-alpine
ARG PNPM_VERSION=12.24.0
ARG RUNTIME_IMAGE=public.ecr.aws/docker/library/alpine:3.22

FROM ${NODE_IMAGE} AS builder

ARG PNPM_VERSION
ARG HOST_NAME
ARG API_URL
ARG GOOGLE_TAG_MANAGER_ID
ARG INDEXNOW_KEY

ENV NODE_ENV=production

WORKDIR /app

RUN npm install -g pnpm@${PNPM_VERSION}

COPY pnpm-workspace.yaml pnpm-lock.yaml package.json turbo.json ./
COPY website/package.json ./website/
COPY api/package.json ./api/
COPY packages/contracts/package.json ./packages/contracts/

RUN pnpm install --frozen-lockfile \
    --filter @mileszko-landing-page/website... \
    --filter @mileszko-landing-page/api...

COPY website ./website
COPY api ./api
COPY packages/contracts ./packages/contracts

RUN echo "HOST_NAME=${HOST_NAME}" > ./website/.env && \
    echo "API_URL=${API_URL}" >> ./website/.env && \
    echo "GOOGLE_TAG_MANAGER_ID=${GOOGLE_TAG_MANAGER_ID}" >> ./website/.env && \
    echo "INDEXNOW_KEY=${INDEXNOW_KEY}" >> ./website/.env

RUN pnpm --filter @mileszko-landing-page/api build && \
    pnpm --filter @mileszko-landing-page/website build

FROM ${RUNTIME_IMAGE}

RUN addgroup -g 1000 -S app && \
    adduser -S -u 1000 -G app app

WORKDIR /output

COPY --from=builder --chown=app:app /app/website/dist/client ./

USER app
