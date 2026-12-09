# HOGIA GSP/GMP WMS

Monorepo foundation for the HOGIA warehouse and production management system.

> **Project status: foundation / requirements pending validation.** This repository is not a production-ready or regulatory-validated GSP/GMP system. Existing scaffold code and provisional database fields must be reviewed against the approved WBS, SOPs, database schema, state machine, validation logic, and UX wireframes before being treated as requirements.

## Technology

- API: NestJS + TypeScript
- Web: Next.js App Router + React + TypeScript
- Database: PostgreSQL + Prisma
- Package manager: npm workspaces

Versions and integrations are recorded in the respective workspace manifests. Object storage, OCR/AI Vision, QR/barcode, realtime, PWA, CI/CD, and deployment are integration targets; they must be implemented only to the extent confirmed by project documents.

## Repository layout

```text
apps/
  api/                 NestJS API and Prisma schema
  web/                 Next.js web application
packages/
  shared-types/        Cross-app contracts (only confirmed contracts)
  validation/          Shared validation (only confirmed rules)
infrastructure/
  docker/              Container configuration
  scripts/             Local and operational scripts
docs/
  requirements/        WBS, traceability, open questions
  architecture/        Architecture decisions and diagrams
  database/            Data model and migration notes
  api/                 API contracts
  workflows/           State machines and SOP mappings
  testing/             Test strategy and evidence
.github/workflows/     CI workflows
```

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- PostgreSQL version to be confirmed against the deployment environment

## Install

```bash
npm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Configure secrets locally. Never commit real credentials.

## Run locally

```bash
# Generate Prisma Client (after configuring DATABASE_URL)
npm run prisma:generate --workspace @hogia/api

# Start API
npm run dev:api

# Start web app in another terminal
npm run dev:web
```

Database migration commands must be run only after the schema and migration plan have been reviewed. Do not create a production migration from provisional fields.

## Quality commands

```bash
npm run typecheck:api
npm run typecheck:web
npm run build:api
npm run build:web
npm run test:api
```

The commands are configured as workspace scripts; successful execution has not yet been established for this foundation snapshot.

## Source-of-truth policy

Every business requirement must map to an approved source document and a test or acceptance criterion. See:

- `docs/requirements/requirement-traceability.md`
- `docs/requirements/open-questions.md`
- `docs/architecture/architecture-overview.md`
- `docs/workflows/workflow-specification-template.md`

Use `CONFIRMED`, `DERIVED`, `PENDING`, and `OUT_OF_SCOPE` labels. Never promote a pending assumption into production logic without approval.

## Security and regulated-workflow warning

Before production use, the project requires documented access control, audit integrity, electronic-signature and approval requirements (if applicable), retention rules, backup/restore verification, security review, operational SOP mapping, validation evidence, and user acceptance. This README does not claim regulatory compliance.
