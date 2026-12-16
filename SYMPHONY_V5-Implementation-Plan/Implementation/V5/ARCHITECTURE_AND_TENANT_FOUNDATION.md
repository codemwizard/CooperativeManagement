# V5 Architecture and Tenant Foundation

**Scope:** Shared development foundation for WP-V5-00. This document describes implemented cross-domain boundaries and the handoff to serial product work packages; it does not claim that the product modules or APIs assigned to those packages exist.

## Shared command boundary

- Authenticated server composition supplies `TrustedTenantPrincipal`. The command envelope is checked against that trusted actor and tenant before transaction work begins.
- `CommandBus` runs receipt lookup, policy evaluation, tenant-scoped aggregate load, handler execution, and persistence under one tenant transaction. Repository ports require a tenant for aggregate reads; event and aggregate contracts carry `tenantId`.
- Operational writes use `CommandBus.dispatchOperational`. It requires a non-empty `projectId` or `sharedAllocationRootId` before the handler is called. This is a presence invariant; the owning domain must still resolve the referenced project/allocation and prove the actor can use it.
- This is the selected WP-V5-00 development default for every V5 operational write. `dispatch` remains for non-operational and Phase 1 compatibility commands. The default is provisional pending formal architecture-owner ratification; it is recorded for independent review and does not pause implementation.
- Before persistence callbacks or receipt/state/event/outbox writes, the bus verifies that returned aggregate state and every returned event remain in the trusted tenant. Mismatch returns `DOMAIN_VIOLATION` / `TENANT_OWNERSHIP_MISMATCH` and writes nothing.
- Handlers return transitions; command-path database writes belong to the bus transaction. The repository and PostgreSQL row-level security remain independent tenant-isolation controls.

## Persistence, schema, and audit conventions

- Schema evolution is additive and ordered through `migrations/NNNN_*.sql`; each WP adds database types, migration replay coverage, and least-privilege/RLS policy entries with its owned tables.
- Tenant-owned rows include an explicit tenant key or resolve tenant ownership through a constrained parent relation. Reads pass a trusted tenant parameter; writes must preserve the command tenant. PostgreSQL transactions set local `app.tenant_id` and actor context; RLS fails closed when context is absent.
- Commands use strict, versioned payload schemas and the shared command envelope. Results use registered schemas. Events carry tenant, aggregate, event type, sequence, occurred time, and recorded time. Command receipts, security attempts, and append-only events retain the audit/replay evidence required by the kernel.
- No V5 domain threshold, authority, or cross-tenant access is inferred from a role label or hardcoded in the shared kernel.
- Development integration tests start a disposable loopback OpenBao service when a specifically provisioned test instance is not requested. They mount Transit and create AES-256-GCM96 and HMAC keys at version 1. This exercises the real HTTP Transit integration while keeping test secrets ephemeral. QA/UAT will replace endpoint, authentication, key rotation and policy values with approved environment configuration.
- The development evidence adapter targets the local SeaweedFS S3-compatible service and separates owner and CI development credentials. A locally loaded CI development identity only demonstrates the adapter and start-gate preflight; hosted green exit evidence requires the repository-hosted workflow to execute on the candidate branch and publish its candidate-bound green bundle. A successful local expected-red retrieval is start evidence, not WP exit evidence.

## Requirement ownership and serial handoff

WP-V5-00 owns the reusable invariant and architecture contract for DOM-001 through DOM-010. Feature-specific persistence, command handlers, APIs, and acceptance behavior remain with their implementation package in the approved sequence:

| Requirement | Shared WP-V5-00 contract | Product implementation handoff |
| --- | --- | --- |
| DOM-001 | Operational context and trusted-tenant enforcement at command dispatch | WP-V5-02 shared allocation; WP-V5-03 Activity and assignment; later operational WPs for their write APIs |
| DOM-002, DOM-003 | Tenant-scoped relationship and repository conventions; no cross-tenant relationship resolution | WP-V5-02 project/site/area cardinality and linking behavior |
| DOM-004 | Separate tenant ownership from project/resource ownership; generic transaction and policy boundary | WP-V5-02 project ownership; WP-V5-06 finance, asset, and inventory behavior |
| DOM-005 | Enrolment must not create project/site/assignment state as a shared boundary rule | WP-V5-01 person, membership, and legal-form onboarding |
| DOM-006 | Tenant identity and resource owner remain distinct; authorization uses trusted actor/tenant context | WP-V5-01 identity and WP-V5-02/03 project access and assignment behavior |
| DOM-007 | Provider/source access is explicit and tenant-scoped; no direct source-table path is introduced by the kernel | WP-V5-07 controlled exchange and provider workflow |
| DOM-008 | Operational records/events retain tenant and command context; shared writes are atomic | WP-V5-03 Activity attribution; later operational WPs for their records |
| DOM-009 | Shared policy boundary separates tenant, organization, actor, and delegated authority | WP-V5-07 affiliation and disclosure behavior |
| DOM-010 | Shared code does not encode an unapproved numeric eligibility threshold | WP-V5-02 land eligibility assessment and project activation |

The traceability matrix retains canonical requirement ownership. The package handoff specifies which later implementation must exercise each product behavior. The WP-V5-00 start gate selects only AT-004 because it is the only scenario whose primary inventory owner is WP-V5-00; scenarios owned by later WPs remain supporting coverage and are executed by those WPs.

## Implementation references

- Trusted context and transition tenant check: `packages/domain/src/tenant/tenant-context.ts`
- Shared command boundary: `packages/domain/src/kernel/command-bus.ts`
- Contract tests: `packages/domain/src/kernel/__tests__/command-bus.test.ts`
- Scope and serial handoff: `qa/wp-v5-00-scope-reconciliation.json`
- Gate selection: `tools/ci/gate-manifests/v5-wp-00.json`
