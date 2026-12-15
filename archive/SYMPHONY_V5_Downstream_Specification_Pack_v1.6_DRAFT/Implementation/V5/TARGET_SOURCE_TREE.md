# V5 Target Source Tree (Design Proposal)

**Authority:** SDD v1.6 domain boundaries and module ownership. **Status:** proposed logical decomposition, not a claim that these directories already exist.

```text
apps/
  api/                         # HTTP composition, authentication, tenant context
  workspace/                   # tenant-local workspaces and recipient/provider workspaces
packages/
  contracts/                   # command, event, API and exchange schemas
  domain/
    identity/                  # person, enterprise profile, legal form, membership
    governance/                # cooperative/company governance adapters and authority
    geography/                 # tenant-local sites, areas, land-use authority
    projects/                  # project lifecycle and ProjectSite/ProjectArea associations
    assignments/               # assignment and versioned contribution scope
    activities/                # activity, locations, participants, shared allocation
    evidence/                  # evidence identity, provenance, custody, assurance
    operations/                # procurement, inventory, assets, production
    finance/                   # project budgets, funding, guarantee workflow records
    compliance/                # source catalogue, applicability and development actions
    exchange/                  # disclosure grants, reports, projections, packages, imports
    reporting/                 # indicator definitions and recipient-side aggregation
  db/                          # tenant-scoped persistence, constraints, migrations, RLS
  policy/                      # server-side authorization and disclosure policy
  testkit/                     # deterministic synthetic fixtures and integration helpers
  audit/                       # append-only audit/event conventions
Implementation/
  V5/qa/features/               # generated Gherkin acceptance specifications
  V5/work-packages/             # serial WP-V5-00..08 cards
```

The exact physical repository layout, package names, framework boundaries and migration naming must be reconciled with the actual Phase 1 code during WP-V5-00. This diagram is a logical target and must not be interpreted as a pre-existing source tree.
