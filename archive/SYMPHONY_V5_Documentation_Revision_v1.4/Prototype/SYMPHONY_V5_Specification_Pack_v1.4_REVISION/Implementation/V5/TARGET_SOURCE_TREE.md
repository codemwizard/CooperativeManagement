# V5 target source tree

## 1. Decision

Extend the existing monorepo. Do not create a second V5 source tree or a parallel application.

Keep bounded contexts as directories inside the existing `packages/domain`, `packages/contracts` and `packages/db` packages at first. Enforce dependency boundaries with TypeScript project references and dependency-cruiser. Split a bounded context into its own npm workspace package only after an approved architecture decision demonstrates a real need.

## 2. Target layout

```text
Prototype/
├── AGENTS.md
├── Draft_Requirements/             # V5 BRD, addenda, PRS and SDD
├── Implementation/V5/              # V5 implementation authority
├── legacy/AGENT.md                 # archived static-demo instructions
├── src/                             # legacy static prototype; isolated
├── data/                            # legacy prototype fixtures; isolated
├── apps/
│   ├── api/src/
│   │   ├── routes/                  # HTTP transport only
│   │   ├── commands/                # application command handlers/orchestration
│   │   ├── queries/                 # query/read-model handlers
│   │   └── composition/             # dependency wiring
│   └── workspace/src/
│       ├── routes/                  # user journeys/screens
│       ├── components/              # reusable UI
│       ├── api/                     # typed API clients
│       └── presenters/              # read-only view mapping
├── packages/
│   ├── domain/src/
│   │   ├── kernel/                  # existing command/event primitives
│   │   ├── identity/                # existing identity foundations + person identity
│   │   ├── authz/                   # existing policy/capacity foundations
│   │   ├── privacy/                 # existing consent/PII/retention foundations
│   │   ├── organization/            # enterprise, cooperative and membership rules
│   │   ├── authority/               # positions, appointments and authority records
│   │   ├── evidence/                # evidence, versions, standing and findings
│   │   ├── governance/              # meetings, minutes, resolutions and by-laws
│   │   ├── site-project/            # sites, tenure, projects, areas and assignments
│   │   ├── operations/              # production, procurement, stock, assets and harvest
│   │   ├── finance-records/         # cashbook, sales, expenses and reconciliation
│   │   ├── development/             # development plans, interventions and TA
│   │   ├── institutional-adapters/  # buyer, supplier, sponsor and institution boundaries
│   │   └── reporting/               # derived projections and reporting rules
│   ├── contracts/src/               # strict commands, queries, events and response schemas
│   ├── db/src/
│   │   └── repositories/            # PostgreSQL adapters
│   └── testkit/src/                 # synthetic fixtures, builders and BDD support
├── migrations/                      # current additive SQL migration convention
├── features/                        # PRS-linked Gherkin acceptance scenarios
├── tests/                           # cross-package, integration, browser and architecture tests
└── tools/                           # verification, migration and evidence tooling
```

This is a target layout, not a statement that every directory or file already exists. Create a directory only when its first approved vertical slice needs it. Do not create empty scaffolding for every context in advance.

## 3. Layer responsibilities

| Layer | Owns | Must not own |
|---|---|---|
| Domain | Pure business rules, entities/value objects, state transitions, policy decisions and domain events | SQL, HTTP, React, filesystem or network calls |
| Contracts | Strict input/output schemas and versioned event/command shapes | Business orchestration or persistence |
| Database | SQL, repositories, transactions, RLS-aware persistence and migrations | UI or HTTP concerns |
| API | Authentication context, validation, command/query orchestration and safe HTTP responses | Re-implementing domain rules |
| Workspace | Screens, interaction, API clients and read-only presenters | Authoritative permissions or domain decisions |
| Testkit/tests | Synthetic fixtures, builders, contract suites and acceptance evidence | Real personal or production data |

## 4. Project ownership and context

Project creation must use trusted server-side workspace context:

- In a cooperative workspace, the owner is that cooperative. Do not expose an owning-cooperative selector.
- In a farmer's independent enterprise workspace, the owner is that enterprise. Do not expose an owner-organisation selector.
- The command payload must not allow a client to substitute a different owner. The server resolves the owner from the authenticated workspace and authority context.
- A project has exactly one owner and exactly one site anchor. Site-use authority is checked separately from project ownership.
- A project can begin with no assignments. Assignments are explicit and are never inferred from membership.

The UI may display the derived owner as read-only context, but it must not offer an owner-selection control.

## 5. Import and dependency rules

- Domain modules do not import database, API or workspace modules.
- Contracts do not import domain implementations or infrastructure.
- Database adapters may depend on domain ports and contracts where appropriate.
- API may depend on domain, contracts and database composition.
- Workspace may depend on contracts and read-only API clients/presenters. It must not import database or domain internals.
- V5 packages and apps must not import from legacy `src/` or legacy demo data.
- Do not create circular dependencies between bounded contexts. Prefer explicit ports and application orchestration.

Enforce these boundaries through the existing `.dependency-cruiser.cjs` and `npm run verify:arch`. Add rules only through an approved work package.


## v1.4 Owner-clarification implementation overlay
- Project geography is many-to-many across project and sites; site/plot/activity-area identity is not synonymous with project ownership.
- Add explicit activity-location allocation, member participation and contribution attribution dimensions; support non-contiguous sites and shared land subject to independently validated use authority.
- Treat contribution scope as typed/configurable/versioned; enforce server-side and reauthorize offline sync; revocation prevents future actions.
- Strict tenant isolation is invariant. No cross-tenant FK/reference or implicit shared projection. Any information exchange must be purpose-limited, authorized, portable, recipient-owned on import and auditable.
- Implement platform-wide evidence provenance, acquisition/custody, integrity, attestations, verification, supersession, correction/dispute and controlled export.
- Legal-form governance authority remains distinct for companies and cooperatives.
- Do not claim implementation status without repository evidence; identifiers WP-V5-00…08 remain proposed pending engineering approval.
