# Repository Standards

## Naming

- Directories and files: kebab-case.
- TypeScript classes/types: PascalCase.
- Variables/functions: camelCase.
- Environment variables: UPPER_SNAKE_CASE.
- Database identifiers: follow the approved database naming convention; do not rename source-defined identifiers without a migration decision.

## Module boundaries

- API modules own their use cases and expose explicit controller contracts.
- Controllers handle transport concerns; services orchestrate use cases.
- Database writes that represent one business action must use a transaction when required by the approved workflow.
- Authorization must be enforced on the server for every protected operation.
- External providers (OCR, object storage, printers, notifications) must be behind adapters and tested with deterministic fakes.
- Shared packages must not become a dumping ground for business logic.

## Change control

- Link every business change to an RTM requirement or an approved decision.
- Add/update tests with the change.
- Database changes require a reviewed Prisma migration; do not edit applied migrations.
- Never commit credentials, production data, customer documents, or real OCR samples.
- Mark incomplete or provisional code honestly in pull requests and release notes.
