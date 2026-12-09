# Test Strategy

## Required layers

- Unit: domain/application services, validators, policies.
- Integration: database repositories, transactions, authorization boundaries, external adapters.
- E2E: documented user workflows from UI/API entry point through persistence.
- Regression: each approved defect and each state transition.
- Security: authentication, role boundaries, input validation, secrets, file access, and audit protection.

## Evidence per test

Record requirement ID, scenario, preconditions, test data, steps, expected result, actual result, environment, execution date, and pass/fail. Do not claim compliance based only on test presence.
