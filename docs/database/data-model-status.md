# Database Model Status

The current Prisma schema is a preliminary scaffold inherited from the starter project. Its enums and fields are **not confirmed business requirements**. In particular, role names, receipt states, quality states, quantity units, and production relationships must be checked against the approved data dictionary and SOPs.

Before generating a baseline migration:

1. Build the entity/data dictionary from source documents.
2. Confirm identifiers, units, precision, timezone policy, nullability, uniqueness, and retention.
3. Confirm relationship cardinality and delete/update behavior.
4. Confirm audit and soft-delete requirements per entity.
5. Review indexes and transaction boundaries.
6. Obtain stakeholder review before migration is treated as authoritative.
