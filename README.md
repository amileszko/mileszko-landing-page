# Amadeusz Mileszko — Landing Page & Admin Inbox

Public monorepo powering [mileszko.pl](https://mileszko.pl) — a B2B engineering site, interactive `/wycena` pricing configurator, technical guides, Vike Admin Inbox SPA (`admin.mileszko.pl`), and serverless AWS CDK backend.

## 📋 Project Overview

Independent Software & Cloud Architect (1:1 B2B collaboration from Poznań / EU) covering five core pillars:

- **Web Apps, MVPs & Vibecoding Foundations** — B2B portals, SaaS products, and production-ready foundations from Blueprint to EU cloud deployment
- **Vibecoding Rescue & Legacy Modernization** — hardening AI-generated prototypes (Cursor, Lovable, Bolt, Claude Code), project takeovers, and zero-downtime modernization
- **Process Automation, Integrations & Private AI** — ERP/CRM/KSeF integrations, AI assistants, hybrid search / RAG knowledge bases, and MCP tool agents aligned with GDPR/DPA
- **Independent Code, Security & FinOps Audits** — code/architecture/OWASP reviews, AWS/Azure/GCP/AI cost reduction, and vendor or quote verification
- **Technology Advisory & Architecture Retainers** — 1:1 decision sessions, ongoing vibecoding oversight, and technical supervision

**Live Site:** [mileszko.pl](https://mileszko.pl) · **Pricing Configurator:** [mileszko.pl/wycena](https://mileszko.pl/wycena)

## 🏗️ Monorepo Structure

This project uses **Turborepo** with **pnpm workspaces** to manage the application packages, shared domain packages, and the admin SPA:

```
├── website/                    # React-based landing page (Vike framework)
├── admin/                      # Admin inbox SPA (Vike, React, served from CloudFront)
├── api/                        # AWS Lambda functions (modules/contact, modules/inbox, shared)
├── cdk/                        # AWS CDK infrastructure as code
├── packages/configuration/     # Pricing catalog, calculation engine, URL codec, and summary schema (./summary)
├── packages/contact/           # Contact limits, CooperationType, route, storage keys, validation codes, and Zod API schemas
├── packages/inbox/             # Admin inbox routes, storage keys, error codes, message/reply schemas, and jitless Zod entrypoint
├── packages/ui/                # Shared theme and UI primitives
├── tests/                      # Cross-package E2E, visual, helper and contract tests
├── scripts/                    # QA, audit, delivery and mutation scripts
└── README.md                   # This file
```

## 🛠️ Technology Stack

### Frontend (`website/`)
- **Framework**: [Vike](https://vike.dev/) 0.4 (React meta-framework)
- **React**: v19.3 with React Query 5
- **Styling**: Tailwind CSS v4.3
- **Build Tool**: Vite 8
- **Animations**: Motion 14 (Framer Motion successor)
- **UI Components**: Radix UI primitives
- **Internationalization**: i18next 27 / react-i18next 18 (Polish primary, English planned)
- **Forms**: React Hook Form with Zod validation

### Admin (`admin/`)
- **Framework**: [Vike](https://vike.dev/) 0.4 prerendered SPA shell (`ssr: false`, `prerender: true`)
- **React**: v19.3 with React Query 5
- **Styling**: Tailwind CSS v4.3 with the shared `packages/ui` theme and primitives
- **Auth**: Cognito Authorization Code + PKCE in `sessionStorage` (shared keys with the previous admin)
- **Internationalization**: i18next 27 / react-i18next 18
- **Forms**: React Hook Form with Zod validation
- **Config**: `ADMIN_API_URL` and `WEBSITE_ORIGIN` are validated and baked into the bundle at build time via `admin/src/config/publicEnv.ts`

### Backend (`api/`)
- **Runtime**: AWS Lambda (Node.js 26)
- **Language**: TypeScript
- **Build Tool**: esbuild 0.28
- **Email Templates**: React Email with Tailwind CSS 4
- **API**: Contact API uses OpenAPI 3.0 with Zod schema validation; the admin API uses an HTTP API with a Cognito JWT authorizer
- **Structure**: Internal vertical slices under `api/src/modules/contact/` and `api/src/modules/inbox/`, with cross-module helpers in `api/src/shared/`
- **AWS Services**: SES, SNS, DynamoDB, S3, SQS, KMS, Cognito

### Infrastructure (`cdk/`)
- **Infrastructure as Code**: AWS CDK 2.278
- **CI/CD**: AWS CodePipeline + CDK Pipelines
- **Hosting**: CloudFront + S3
- **Domain**: Route 53 DNS management
- **SSL**: AWS Certificate Manager

### Development Tools
- **Monorepo**: Turborepo 2.11
- **Package Manager**: pnpm 12.24
- **Code Quality**: ESLint 10 with type-aware rules
- **Type Checking**: TypeScript 6 compiler API plus TypeScript 7 native fast check
- **Tests**: Vitest unit/contract/security tests, Playwright full-stack E2E, and local-only Playwright visual regression baselines
- **Containerization**: Docker support for production builds

## 🚀 Quick Start

### Prerequisites

- **Node.js** 26 LTS (see `.nvmrc`; the minimum supported by the package engines is 24)
- **pnpm** 12.24
- **AWS CLI** (for deployment)
- **AWS CDK** v2 (installed locally in the `cdk` workspace)

### Installation

```bash
# Clone the repository
git clone https://github.com/amileszko/mileszko-landing-page.git
cd mileszko-landing-page

# Install dependencies for all workspaces
pnpm install
```

### Environment Setup

Create the website env file from the example:

```bash
cp website/.env.example website/.env
```

Required values:

```bash
API_URL=https://api.mileszko.pl
HOST_NAME=https://mileszko.pl
```

`GOOGLE_TAG_MANAGER_ID` is optional. `HOST_NAME` is required for production builds so canonical URLs and the sitemap cannot silently fall back to `localhost`.

`INDEXNOW_KEY` is optional in `website/.env` and left empty for local builds. Production always supplies it from `cdk/config/config.ts`, where the public IndexNow verification token is committed (it is not a secret). When the key is set, the build emits the public `/<key>.txt` verification file. Run `pnpm ping-indexnow` from `website/` after a deploy to submit every sitemap URL to IndexNow partners.

Create the admin env file from the example:

```bash
cp admin/.env.example admin/.env
```

Required values:

```bash
ADMIN_API_URL=https://api.admin.mileszko.pl
WEBSITE_ORIGIN=https://mileszko.pl
```

`pnpm admin:build` and `pnpm admin:start` fail fast if either value is missing or is not a valid URL. For UI work against the local fake API, run `pnpm admin:dev:api` in one terminal and `ADMIN_API_URL=http://127.0.0.1:4175 pnpm admin:start` in another (see `admin/.env.example`).

## 🏃‍♂️ Development

### Start Development Server

```bash
# Start website in development mode
pnpm website:start

# The site will be available at https://localhost:3000
```

### Build Commands

```bash
# Build all packages
pnpm build

# Build specific packages
pnpm website:build
pnpm api:build

# Type checking across all packages
pnpm check-types

# Linting
pnpm lint

# Unit tests
pnpm test

# Visual regression (local-only)
# 1. On a clean branch, generate the baseline BEFORE changing UI:
pnpm website:build
pnpm test:visual:update

# 2. After the UI change, rebuild and compare against that baseline:
pnpm website:build
pnpm test:visual

# 3. If every diff is intentional, accept the new local baseline:
pnpm test:visual:update
```

Visual baselines live in `tests/visual/__screenshots__/`, are gitignored, and are not run by CodePipeline. Each developer must generate them from a clean branch before UI work; otherwise the comparison has no meaningful baseline.

## 🌐 Website Features

### Content Structure
- **Multi-language Support**: Polish (primary), English (planned)
- **Service Pages**: Five offer pages covering MVP delivery, private AI/RAG, app rescue, app/cost audit, and technology advisory
- **Decision Guides**: Seven SEO guides with Markdown content, TL;DR summaries, FAQs, and cost breakdowns
- **Pricing Configurator**: Interactive `/wycena` flow with live estimates, shareable quote-resume links, and an emailed configuration ledger
- **Portfolio**: Four production case studies with architecture decisions and measurable outcomes
- **Profile**: Unlisted recruiter page with a technical summary and CV download
- **Contact Form**: Integrated with backend API

### Performance Optimizations
- **SSG**: Static generation via Vike
- **Code Splitting**: Route-based splitting
- **Assets**: WebP images and optimized local assets
- **SEO**: Meta tags, canonical URLs, sitemap, structured data
- **Analytics**: Google Tag Manager with Consent Mode defaults

## 🔧 API Services

### Contact Form Handler
- Validates form submissions using Zod schemas
- Stores messages in DynamoDB and uploads validated attachments to S3
- Publishes an SNS event that triggers the confirmation and notification email handlers

### Email System
- **Templates**: Responsive HTML emails built with React Email and Tailwind CSS 4
- **Delivery**: AWS SES with DKIM signing
- **Notifications**: Email alerts for new contact messages
- **Feedback handling**: SES configuration set with bounce/complaint rate alarms; no SES feedback event SNS topic

### API Endpoints

**Public contact API** (`api.mileszko.pl`)
- `POST /contact/messages` - Submit contact form
- Error responses use field-level validation codes (e.g. `INVALID_EMAIL`, `TOO_MANY_ATTACHMENTS`) and `INTERNAL_ERROR` (500), plus an English default `message` and `requestId`
- OpenAPI 3.0 specification auto-generated from Zod schemas

**Admin API** (`api.admin.mileszko.pl`)
- `GET /admin/config` - Public login bootstrap (Cognito client ID/domain, redirect URI, reply limit)
- Cognito-protected routes:
  - `GET /admin/messages` - List inbox messages with direction filtering and cursor pagination
  - `GET /admin/messages/{messageId}` - Fetch a message and presigned attachment download URLs
  - `POST /admin/messages/{messageId}/reply` - Send a reply
  - `DELETE /admin/messages/{messageId}` - Delete a message and its attachments

## ☁️ Infrastructure & Deployment

### AWS Architecture
- **Frontend**: CloudFront CDN + S3 static hosting
- **API**: API Gateway + Lambda functions
- **Database**: DynamoDB for message storage
- **Email**: SES for transactional emails
- **Monitoring**: CloudWatch logs and metrics

### Deployment Pipeline
Deployment is handled by the AWS CDK Pipeline (`LandingPagePipeline`) on pushes to `main`. It is the single CI/CD source of truth for production application stacks; there is no GitHub Actions workflow.

The `Synth` CodeBuild stage runs fail-fast gates with `CI=true` before any deployment:

1. `lint`, `check-types`, unit coverage (`api`, `cdk`, shared packages, `admin`)
2. fail-closed dependency audit and secrets scan
3. full Stryker mutation baseline (threshold `>=80%`)
4. Playwright Chromium E2E + E2E coverage
5. production website build, bundle-size gate and SEO build gate
6. production admin build, bundle-size gate and CSP shell check
7. `cdk synth`

Production then requires manual approval before the five application stacks deploy: `PublicInfrastructureStack`, `ApiStack`, `WebsiteEdgeStack`, `AdminWebsiteStack`, and `WebsiteStack`. After deployment, `PostDeployDelivery` runs the lean `scripts/check-delivery.mjs` smoke check (Node `fetch` only) against the live website, admin, API and admin API origins.

```bash
# Validate infrastructure locally (requires Docker)
pnpm cdk:synth

# Bootstrap/update the pipeline stack; application stacks still deploy via CodePipeline
pnpm cdk:deploy
```

### Production Domains
- **Website**: `mileszko.pl`
- **Admin panel**: `admin.mileszko.pl`
- **API**: `api.mileszko.pl`
- **Admin API**: `api.admin.mileszko.pl`
- **Business email**: `b2b.mileszko.pl` (`kontakt@`, `amadeusz@`, `dmarc@`; `powiadomienia@` is send-only)
- **Private email**: root `mileszko.pl` MX stays on Apple iCloud

## 📊 Monitoring & Analytics

- **Google Tag Manager**: Consent-aware analytics setup
- **AWS CloudWatch**: Lambda logs, error + throttle alarms for all five handlers, DLQ not-empty alarms, a contact API server-error alarm, and SES bounce/complaint alarms
- **SES**: Domain verification, DKIM signing, configuration set, and reputation alarms
- **Retention**: DynamoDB TTL, deletion protection and point-in-time recovery, plus S3 lifecycle; no AWS Backup or S3 versioning on application buckets
- **Deployment**: production is updated as a separate, approved deployment step.

## 🔒 Security Features

- **HTTPS Everywhere**: ACM certificates and CloudFront HTTPS redirect
- **TLS**: CloudFront minimum TLS 1.2_2021; API custom domain TLS 1.2
- **Input Validation**: Zod schemas for API inputs
- **CORS**: Contact API restricted to the website origin; admin API restricted to the admin website origin
- **Private Storage**: S3 public access blocked; DynamoDB/S3 encrypted at rest
- **Application controls**: CSP/HSTS/security headers, contact-endpoint rate limiting, PII retention, static email templates, and file validation are implemented in source
- **Edge controls**: OAC, response headers, cache headers, AAAA/CAA records, and a us-east-1 certificate stack are defined in CDK
- **Deployment**: production application stacks are updated only through CodePipeline after manual approval; local `cdk deploy` bootstraps or updates the pipeline stack itself.

## 🧪 Quality Assurance

### Code Quality
- **ESLint**: 10 with one shared root config, type-aware rules, and domain-boundary (`eslint-plugin-boundaries`), Playwright, Vitest, security (`eslint-plugin-no-unsanitized`), React, Tailwind, and i18n plugins
- **Linting workflow**: Turborepo runs and caches ESLint per workspace in parallel; `pnpm lint` also enforces runtime circular dependencies with `dpdm`
- **TypeScript**: TS 6 compiler API plus TS 7 native fast check
- **Formatting**: ESLint Stylistic rules
- **Import Organization**: Automated import sorting

### Testing
- **Unit tests**: Vitest for API handlers/schemas/templates, CDK assertions and `cdk-nag`, contracts, SEO utilities, admin auth/inbox logic, and CloudFront functions
- **Unit coverage gate**: `test:coverage:unit` runs four V8 gates: `api/src/**` (including React Email `.tsx`), `cdk/lib/**` (excluding test helpers), shared domain packages/SEO/configurator sources plus the dependency-audit script, and `admin/src/**/*.ts` (excluding pages, i18n, and component `.tsx` files)
- **E2E coverage gate**: `test:coverage:e2e` collects Playwright Chromium V8 coverage for every eligible browser-executed file under `website/src/**`, `admin/src/**`, and `packages/ui/src/**` through Monocart with per-module thresholds (server/prerender-only website modules are excluded and covered by unit tests)
- **Combined command**: `test:coverage` runs both gates and writes separate reports under `coverage/`
- **E2E integrity**: every `tests/e2e` spec imports `./fixtures` for console/CSP/coverage guards; the mobile project runs article, configurator, navigation and admin inbox assertions at `390×844`
- **Mutation testing**: StrykerJS proves tests catch injected bugs. `test:mutation` runs the expanded baseline (`break: 80`); `test:mutation:diff` scopes changed files using `MUTATION_BASE_REF`, `origin/main`, then `HEAD~1`, and runs the full baseline when no git history is available
- **Visual regression (local-only)**: Playwright PNG baselines for all public routes, the 404 page, the three rendered email templates, and the admin inbox (desktop + mobile). Baselines are gitignored and not run in CodePipeline; generate them from a clean branch before UI changes, then compare after the change.
- **Functional smoke test**: full contact form → local API → admin reply/delete round-trip through real Lambda handlers and in-memory AWS fakes
- **Build verification**: `pnpm build` for the monorepo packages, `pnpm verify:build` for the production website bundle plus SEO gate, and `pnpm cdk:synth` for infrastructure

## 📚 Project Scripts

```bash
# Development
pnpm website:start       # Start website dev server
pnpm website:preview     # Preview production build
pnpm admin:start         # Start admin dev server (requires ADMIN_API_URL, WEBSITE_ORIGIN)
pnpm admin:dev:api       # Local fake API for admin UI work
pnpm admin:preview       # Preview production admin build

# Building
pnpm build               # Build all workspaces
pnpm website:build       # Build website for production
pnpm admin:build         # Build admin for production (requires ADMIN_API_URL, WEBSITE_ORIGIN)
pnpm api:build           # Build all Lambda functions
pnpm verify:build        # Production website build + SEO gate
pnpm cdk:synth           # Generate CloudFormation templates

# Quality
pnpm lint                # Cached per-workspace ESLint + circular dependency check
pnpm lint:root           # Root configs, scripts, and tests ESLint pass
pnpm check:cycles        # Runtime circular dependency check (dpdm)
pnpm check-types         # TypeScript 6 + TypeScript 7 checks
pnpm check-types:fast    # TypeScript 7 native only
pnpm test                # Vitest unit tests
pnpm test:coverage       # Unit + E2E coverage gates (separate per-module reports)
pnpm test:coverage:unit  # Fast gate for api/, cdk/, shared packages, and admin/
pnpm test:coverage:e2e   # Build, run E2E and gate website/, admin/, and packages/ui/
pnpm test:e2e            # Playwright full-stack E2E
pnpm test:a11y           # Playwright accessibility scan
pnpm test:mutation       # Stryker mutation baseline (incremental)
pnpm test:mutation:diff  # Mutation check for changed files with base fallback
pnpm test:visual         # Local PNG comparison; run website:build and admin:build first
pnpm test:visual:update  # Regenerate local PNG baselines after intentional UI changes
pnpm audit:dependencies  # Fail-closed pnpm audit for new high/critical advisories
pnpm scan:secrets        # Repository secret scan
pnpm check:build-size    # Website and admin production bundle budgets
pnpm check:seo           # Prerendered SEO/JSON-LD/sitemap/llms.txt gate
pnpm check:delivery      # Post-deploy live origin smoke checks

# Deployment
pnpm cdk:deploy          # Bootstrap/update the CDK pipeline stack
```

## 🤝 Contributing

This is a personal project, but if you're interested in the architecture or have suggestions:

1. Review the code structure and patterns
2. Check the issue tracker for known items
3. Feel free to fork for your own landing page needs

## 📄 License

This is a personal, proprietary project. The public repository is provided for portfolio and review purposes; no open-source license is granted unless a `LICENSE` file is added.

## 📞 Contact

- **Website**: [mileszko.pl](https://mileszko.pl)
- **Email**: kontakt@b2b.mileszko.pl
- **LinkedIn**: Connect via the website

---

**Built with**: React 19.3 • TypeScript 6/7 • Vite 8 • Vike 0.4 • AWS CDK 2.278 • Turborepo • Tailwind CSS 4.3

*This README serves as both documentation and a showcase of technical communication skills.*
