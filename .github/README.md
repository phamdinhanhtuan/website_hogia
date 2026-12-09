# HOGIA GSP/GMP Warehouse Management System

**A Modular Warehouse and Production Management Platform**

HoGia is a software project focused on warehouse operations, inventory traceability, goods receiving, and production material management within a GSP/GMP-oriented operational environment.

The platform is organized as a TypeScript monorepo, with a NestJS backend, a Next.js web application, and shared packages. Its technical foundation is designed to support structured business workflows, role-based access, QR-based inventory identification, and auditable operational records.

> **Development status:** Initial development and technical foundation. The repository contains application scaffolding, preliminary data models, and workflow-oriented modules. Business rules, operational procedures, and regulatory validation requirements remain subject to confirmation against approved project documentation.

---

## Table of Contents

- [Project Overview](#1-project-overview)
- [Business Scope](#2-business-scope)
- [System Capabilities](#3-system-capabilities)
- [Technology Stack](#4-technology-stack)
- [System Architecture](#5-system-architecture)
- [Repository Structure](#6-repository-structure)
- [Backend Modules](#7-backend-modules)
- [Database Design](#8-database-design)
- [Application Configuration](#9-application-configuration)
- [Development Environment](#10-development-environment)
- [API and Application Conventions](#11-api-and-application-conventions)
- [Requirements Traceability](#12-requirements-traceability)
- [Security and Audit Considerations](#13-security-and-audit-considerations)
- [Testing and Quality Assurance](#14-testing-and-quality-assurance)
- [Development Roadmap](#15-development-roadmap)
- [Project Documentation](#16-project-documentation)
- [Important Notes](#17-important-notes)

---

## 1. Project Overview

| Attribute | Description |
|---|---|
| Project Name | HoGia |
| System | Warehouse Management System |
| Domain | Warehouse and Production Operations |
| Operational Context | GSP/GMP-oriented environment |
| Architecture | Modular Monorepo |
| Backend | NestJS, Node.js, TypeScript |
| Frontend | Next.js, React, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| API Style | RESTful API |
| Development Status | Initial Development |

### Project Objectives

The project establishes a centralized application foundation for managing key warehouse and production-related information.

Its technical direction focuses on:

1. Structuring goods receiving and receipt records.
2. Supporting inventory identification and traceability.
3. Managing lot-related information and expiration dates.
4. Recording production orders and material consumption.
5. Providing operational visibility through dashboard-oriented interfaces.
6. Applying role-based access and recording relevant system activities.
7. Establishing a maintainable architecture for future workflow implementation.

The final operational scope and acceptance criteria must follow the approved requirements and standard operating procedures (SOPs).

## 2. Business Scope

The current project structure is organized around four primary operational areas.

### 2.1 Goods Receiving

The receiving module provides the initial application structure for recording incoming goods and tracking receipt processing.

The current data model includes:

- Supplier information.
- Receipt reference number.
- Receipt processing status.
- Associated image reference.
- OCR result payload.

The defined receipt statuses are:

| Status | Description |
|---|---|
| DRAFT | Initial receipt record |
| OCR_PENDING | Awaiting OCR processing |
| RECONCILIATION_PENDING | Awaiting data reconciliation |
| APPROVED | Approved receipt |
| REJECTED | Rejected receipt |

These statuses are currently represented in the Prisma schema. Their complete transition rules, approval authority, and exception handling must be validated against the receiving SOP.

### 2.2 QR-Based Warehouse Management

The warehouse data model establishes QR-based identification for inventory packages.

Current data fields include:

- QR code.
- Item code.
- Lot number.
- Quantity in grams.
- Manufacturing date.
- Expiration date.
- Quality status.

The model also defines quality statuses:

- `PENDING`
- `PASSED`
- `FAILED`

This foundation supports future inventory lookup and lot traceability workflows.

Stock availability, release conditions, FEFO allocation, stock adjustments, and quality disposition rules must be implemented according to approved business requirements.

### 2.3 Production Management

The production module provides the initial structure for production orders and material consumption records.

The current schema includes:

- Production order number.
- Product code.
- Production order status.
- Referenced inventory package.
- Material consumption quantity.
- Consumption record timestamp.

The model provides a starting point for connecting production activities with warehouse inventory records.

Detailed production stages, weighing procedures, material issuance, returns, reconciliation, and authorization requirements remain subject to SOP validation.

### 2.4 Dashboard and Operational Monitoring

The application includes a dashboard-oriented module and a corresponding web entry point.

The intended scope is to provide a centralized view of warehouse and production operations, including relevant operational records and alerts.

The database currently defines three alert severity levels:

| Severity | Identifier |
|---|---|
| High | RED |
| Medium | ORANGE |
| Low | YELLOW |

Alert generation criteria, escalation policies, notification channels, and resolution workflows require further specification.

## 3. System Capabilities

The following table distinguishes the technical foundation from capabilities that still require implementation or validation.

| Area | Current foundation |
|---|---|
| Authentication | Authentication module and user/session models |
| Authorization | Role definitions and user-role relationships |
| Goods Receiving | Receiving module and receipt data model |
| OCR | Receipt OCR payload and processing status fields |
| Warehouse | Inventory package model and QR identifier |
| Lot Tracking | Lot number and expiration-date fields |
| Quality Control | Preliminary quality status model |
| Production | Production order and consumption models |
| Dashboard | Dashboard/UAT module and web entry point |
| Alerts | Severity and resolution fields |
| Audit | Audit event data model |

The existence of a module or database model does not imply that its complete business workflow has been implemented or accepted.

## 4. Technology Stack

### Backend

| Technology | Responsibility |
|---|---|
| Node.js | JavaScript runtime |
| NestJS | Backend application framework |
| TypeScript | Type-safe application development |
| Prisma | Database ORM and schema management |
| PostgreSQL | Relational data persistence |
| Passport | Authentication strategy integration |
| JWT | Token-based authentication |
| class-validator | Request validation |
| class-transformer | Data transformation |
| Helmet | HTTP security headers |

### Frontend

| Technology | Responsibility |
|---|---|
| Next.js 14 | Web application framework |
| React 18 | Component-based UI |
| TypeScript | Type-safe frontend development |
| Tailwind CSS | Utility-first styling |
| ZXing Browser | QR/barcode scanning integration |
| html5-qrcode | Browser-based QR scanning integration |

### Development and Tooling

| Tool | Responsibility |
|---|---|
| npm Workspaces | Monorepo package management |
| Git | Version control |
| GitHub | Source code hosting |
| Jest | Backend testing |
| ESLint | Code quality checks |
| TypeScript Compiler | Static type checking |

## 5. System Architecture

HoGia follows a modular monorepo architecture.

```text
                         HOGIA PLATFORM
                                |
                 +--------------+--------------+
                 |                             |
           WEB APPLICATION                BACKEND API
              Next.js                       NestJS
                 |                             |
        +--------+--------+          +---------+----------+
        |        |        |          |         |          |
      PC UI   Tablet UI  Shared    Auth    Receiving   Warehouse
                        UI Logic   Module    Module      Module
                                             |          |
                                             |       QR / Lot
                                             |       Tracking
                                             |
                                      Production Module
                                             |
                                      Dashboard / UAT
                                             |
                                      Database Layer
                                             |
                                        Prisma ORM
                                             |
                                        PostgreSQL

                 Shared Packages
                 +----------------------+
                 | Shared Types         |
                 | Validation           |
                 +----------------------+
```

### Architectural Responsibilities

**Frontend application (`apps/web`)**

Responsible for user interfaces, navigation, user interactions, and communication with backend APIs.

**Backend application (`apps/api`)**

Responsible for request processing, application services, authentication, authorization, validation, and business operations.

**Database layer**

Responsible for persistent application data and relational data access through Prisma.

**Shared packages**

Provide a foundation for sharing TypeScript contracts and validation logic between applications where appropriate.

**Infrastructure**

Contains supporting configuration and scripts for development and deployment environments.

The backend remains the authoritative enforcement point for business rules, permissions, and data integrity.

## 6. Repository Structure

```text
Website-HoGia/
│
├── apps/
│   │
│   ├── api/
│   │   ├── prisma/
│   │   │   └── schema.prisma
│   │   │
│   │   └── src/
│   │       ├── database/
│   │       ├── modules/
│   │       │   ├── auth/
│   │       │   ├── readonly-api/
│   │       │   ├── port-receiving/
│   │       │   ├── qr-warehouse/
│   │       │   ├── production/
│   │       │   └── dashboard-uat/
│   │       │
│   │       ├── app.module.ts
│   │       └── main.ts
│   │
│   └── web/
│       └── src/
│           └── app/
│               ├── receiving/
│               ├── warehouse/
│               ├── production/
│               ├── dashboard/
│               └── page.tsx
│
├── packages/
│   ├── shared-types/
│   └── validation/
│
├── infrastructure/
│   ├── docker/
│   └── scripts/
│
├── docs/
│   ├── api/
│   ├── architecture/
│   ├── database/
│   ├── requirements/
│   ├── testing/
│   └── workflows/
│
├── .github/
│   └── workflows/
│
├── package.json
└── README.md
```

## 7. Backend Modules

The backend is organized into feature-oriented NestJS modules.

| Module | Responsibility |
|---|---|
| `auth` | Authentication and user access |
| `readonly-api` | Read-only API functionality |
| `port-receiving` | Incoming goods and receipt processing |
| `qr-warehouse` | QR-based inventory identification |
| `production` | Production orders and material consumption |
| `dashboard-uat` | Dashboard and user acceptance testing foundation |
| `database` | Database integration and Prisma access |

### API Configuration

The current application bootstrap establishes:

- Global API prefix: `/api`
- Default API port: `4000`
- Configurable frontend CORS origin.
- Helmet security middleware.
- Global request validation.
- Whitelisting of accepted DTO properties.
- Automatic request data transformation.
- Rejection of non-whitelisted request properties.

These are application-level configurations, not a claim that every endpoint has been fully tested.

## 8. Database Design

The current Prisma schema uses PostgreSQL as its datasource.

### 8.1 Core Entities

| Entity | Purpose |
|---|---|
| `User` | User account information |
| `UserRole` | User-to-role assignment |
| `UserSession` | Session and token tracking |
| `AuditEvent` | System activity records |
| `PortReceipt` | Incoming goods receipt |
| `InventoryPackage` | Identifiable inventory package |
| `WorkOrder` | Production order |
| `ProductionConsumption` | Material consumption record |
| `SystemAlert` | Operational alert |

### 8.2 Role Definitions

The current schema defines six role identifiers:

| Role | Identifier |
|---|---|
| Administrator | `ADMIN` |
| Warehouse Manager | `WAREHOUSE_MANAGER` |
| Storekeeper | `STOREKEEPER` |
| Quality Control | `QC` |
| Production Operator | `PRODUCTION` |
| Viewer | `VIEWER` |

These identifiers are preliminary technical definitions. The complete permission matrix must be approved before production authorization rules are finalized.

### 8.3 Data Integrity Considerations

Database implementation must account for:

- Unique identifiers for users, QR codes, and production order numbers.
- Consistent relationships between users, roles, sessions, and operational records.
- Valid inventory quantities and measurement units.
- Correct lot and expiration-date handling.
- Transactional consistency for inventory-changing operations.
- Appropriate indexes for frequently queried records.
- Auditable changes to critical operational data.

The current schema is a foundation, not a finalized production database specification.

## 9. Application Configuration

The project uses environment-specific configuration files.

### Backend

Create a local environment file:

```bash
cp apps/api/.env.example apps/api/.env
```

Example configuration keys:

```env
PORT=4000
FRONTEND_ORIGIN=http://localhost:3000
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/hogia
JWT_SECRET=replace_with_a_secure_secret
```

Use the actual variables required by the current application configuration. Never commit real credentials.

### Frontend

Create the local environment file:

```bash
cp apps/web/.env.example apps/web/.env.local
```

Configure the API base URL and other environment-specific values according to the frontend implementation.

## 10. Development Environment

### Prerequisites

| Requirement | Version |
|---|---|
| Node.js | 20 or newer |
| npm | 10 or newer |
| PostgreSQL | Compatible configured version |
| Git | Recent stable version |

### Clone the Repository

```bash
git clone https://github.com/phamdinhanhtuan/Website-HoGia.git

cd Website-HoGia
```

### Install Dependencies

```bash
npm install
```

### Generate Prisma Client

After configuring the database environment:

```bash
npm run prisma:generate --workspace @hogia/api
```

### Start the Backend

```bash
npm run dev:api
```

Default API endpoint:

```text
http://localhost:4000/api
```

### Start the Frontend

Open another terminal:

```bash
npm run dev:web
```

Default web application endpoint:

```text
http://localhost:3000
```

Database migrations should only be executed after reviewing the Prisma schema and migration plan against the approved database specification.

## 11. API and Application Conventions

The project establishes the following implementation conventions:

- Use feature-oriented modules for backend business domains.
- Keep controllers responsible for HTTP concerns.
- Keep application orchestration within services.
- Validate incoming data on the server.
- Apply authorization at the backend boundary.
- Use database transactions for related state changes.
- Keep frontend components focused on presentation and interaction.
- Reuse shared types where application contracts are stable.
- Maintain consistent error handling and response structures.

Detailed API contracts should be documented separately from this repository overview.

## 12. Requirements Traceability

Business requirements must be traceable from their source documents to implementation and verification evidence.

The project uses four requirement statuses:

| Status | Meaning |
|---|---|
| `CONFIRMED` | Explicitly documented or formally approved |
| `DERIVED` | Technical requirement derived from an approved requirement |
| `PENDING` | Awaiting clarification or stakeholder approval |
| `OUT_OF_SCOPE` | Explicitly excluded from the agreed project scope |

Each requirement should be connected to:

1. Its source document and revision.
2. The relevant business process.
3. Its API and frontend implementation.
4. Its database impact.
5. Its validation and authorization rules.
6. Its test cases and acceptance evidence.
7. Its responsible owner and approval record.

Unconfirmed business behavior must not be implemented based solely on developer assumptions.

## 13. Security and Audit Considerations

Security and traceability are important architectural considerations for a GSP/GMP-oriented system.

The technical foundation includes:

- User accounts and password-hash storage.
- Role assignment.
- Session and token tracking.
- JWT-related dependencies.
- Request validation.
- Helmet security middleware.
- Audit event data structures.

Further implementation and verification are required for:

- Permission enforcement for each business operation.
- Secure token lifecycle and revocation.
- Password policy and account recovery.
- Audit event completeness and integrity.
- Before-and-after value tracking where required.
- Approval and electronic-signature controls where applicable.
- Data retention and backup policies.
- Access logging and security monitoring.

**Regulatory compliance must not be claimed without documented requirements, implemented controls, validation evidence, and formal approval.**

## 14. Testing and Quality Assurance

The backend workspace includes Jest-based testing and TypeScript type-checking scripts.

Available root commands include:

```bash
npm run typecheck:api
npm run typecheck:web

npm run build:api
npm run build:web

npm run test:api
npm run lint:api
```

Testing should progressively cover:

- Unit testing of application services.
- API validation and authorization.
- Database operations and transaction behavior.
- Inventory and lot-related business rules.
- Production material consumption.
- Exception and rejection paths.
- Integration testing.
- User acceptance testing against approved workflows.

The presence of scripts does not imply that all tests currently pass. Test results and acceptance evidence must be recorded.

## 15. Development Roadmap

The following roadmap represents an engineering sequence, not a claim that all milestones have been approved or completed.

| Phase | Focus | Status |
|---|---|---|
| 01 | Repository and application foundation | In progress |
| 02 | Requirements and workflow validation | Pending |
| 03 | Database model and API contract finalization | Pending |
| 04 | Authentication and authorization | Pending verification |
| 05 | Goods receiving workflow | Pending verification |
| 06 | QR inventory and traceability | Pending verification |
| 07 | Production and material consumption | Pending verification |
| 08 | Dashboard, alerts, and operational reporting | Pending verification |
| 09 | Integration and system testing | Pending |
| 10 | User acceptance and deployment readiness | Pending |

Progress should be updated only when supported by implementation and verification evidence.

## 16. Project Documentation

The `docs/` directory is intended to maintain the engineering documentation for the system.

| Directory | Documentation scope |
|---|---|
| `docs/requirements/` | Requirements, traceability, and decision register |
| `docs/architecture/` | Architecture overview and technical decisions |
| `docs/database/` | Data model and database design |
| `docs/api/` | API contracts and endpoint specifications |
| `docs/workflows/` | Workflow specifications and SOP mapping |
| `docs/testing/` | Test strategy and verification evidence |

Key reference documents:

- `docs/requirements/requirement-traceability.md`
- `docs/requirements/open-questions.md`
- `docs/architecture/architecture-overview.md`
- `docs/workflows/workflow-specification-template.md`

These documents currently provide a traceability framework, architectural guidance, open questions, and workflow specification templates. They should not be interpreted as a complete approved WBS or SOP collection.

## 17. Important Notes

### Requirements and Business Rules

The approved WBS, SOPs, database specification, state machines, and UX wireframes remain the authoritative sources for business behavior.

### Database and Migration Safety

The Prisma schema is preliminary. Review data relationships, constraints, transaction boundaries, and migration impacts before applying changes to shared or production databases.

### CI/CD

Automated CI workflows are deferred until the root npm workspace lockfile can be generated and installation, build, and test commands have been verified.

No green CI badge or automated quality-gate claim should be published before successful execution.

### Production Readiness

The current repository is an engineering foundation. Production deployment requires completed business workflows, verified security controls, approved data models, test evidence, operational documentation, and stakeholder acceptance.

---

## Repository

**Source Code:** [GitHub – phamdinhanhtuan/Website-HoGia](https://github.com/phamdinhanhtuan/Website-HoGia)

**Project:** HoGia GSP/GMP Warehouse Management System

