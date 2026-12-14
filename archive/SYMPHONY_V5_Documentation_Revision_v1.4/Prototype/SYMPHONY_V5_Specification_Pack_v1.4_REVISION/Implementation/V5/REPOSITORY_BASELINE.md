# V5 repository baseline

**Baseline source:** `Prototype_Draft_Requirements.zip`, supplied 10 December 2026.  
**Purpose:** Describe what is present in the supplied repository snapshot. This is not a claim about an external checkout or a live database.

## 1. Repository shape

The repository is an npm-workspaces monorepo. It contains a legacy static prototype and a newer database-backed application.

| Path | Observed responsibility | V5 treatment |
|---|---|---|
| `src/`, `data/` | Legacy static prototype and fixtures | Preserve during transition. Do not build V5 domain features here. |
| `apps/api/` | Fastify API, routes, composition and API tests | Extend for V5 commands and queries. |
| `apps/workspace/` | React workspace, routes, components, presenters and UI tests | Extend for V5 workflows. |
| `packages/domain/` | Pure TypeScript domain foundations | Extend with V5 bounded-context directories. |
| `packages/contracts/` | Shared schemas and API contracts | Add strict V5 command/query/event contracts. |
| `packages/db/` | PostgreSQL client, migrations, transaction code and repositories | Extend additively. |
| `packages/testkit/` | Shared fixtures, builders and BDD support | Add V5 test builders and step support. |
| `migrations/` | SQL migration history | Preserve applied migrations. Add only approved additive migrations. |
| `features/` | Gherkin acceptance specifications | Add or revise V5 acceptance scenarios under owner-approved requirements. |
| `tests/` | Unit, integration, browser, tooling and traceability tests | Extend with V5 acceptance and architecture coverage. |
| `tools/` | Verification, migration, BDD and CI helper scripts | Reuse and extend after approval. |
| `Draft_Requirements/` | V5 BRD, PRS and SDD | Current V5 requirement/design documents. |
| `Implementation/V5/` | V5 execution instructions | Current implementation authority. |
| `Implementation-Plan-V4/`, `Phase2-SDD/` | Older implementation material | Reference only; not V5 requirements authority. |

## 2. Existing foundations to preserve

### Domain (`packages/domain/src/`)

Observed directories and symbols include:

- `kernel/`: `command-bus.ts`, `command-digest.ts`, `command-envelope.ts`, `command-result.ts`, `ports.ts`.
- `identity/`: `auth-service.ts`, `credential-lifecycle.ts` and password blocklist data.
- `authz/`: `policy-engine.ts`, `capacity-service.ts`.
- `privacy/`: consent, data-mode, blind-index, key-provider and retention services.

The snapshot does not yet show the full V5 `organization`, `evidence`, `governance`, `site-project`, `operations`, `finance-records`, `development`, `institutional-adapters` or `reporting` domain directories.

### Contracts (`packages/contracts/src/`)

Observed contracts include authentication, command HTTP, command receipts, API errors, capacity/delegation, verified findings and workspace context. Add V5 contracts to this package. Do not create competing contract definitions inside the API or workspace.

### Database (`packages/db/src/`)

Observed foundations include command transactions, event/receipt persistence, reconciliation, auth sessions, authority scopes, capacity/delegation, consent, credentials, identifiers, verified findings and workspace context repositories. Reuse these where their contracts satisfy the V5 design.

### API (`apps/api/src/`)

Observed routes include authentication, commands, consent, demo reset, identifiers, members and workspace context. Existing command and security composition should remain the shared entry path for new state changes.

### Workspace (`apps/workspace/src/`)

Observed routes include login, members, evidence register, institutional findings and components. Presenters already handle evidence and workspace context. V5 workflows should extend the route, presenter and API-client structure.

## 3. Migration snapshot

The supplied archive contains SQL migration files from `0001_kernel.sql` through `0049_auth_session_lookup_owner.sql`, with gaps and two files using the `0022` numeric prefix:

- `0022_backfill_all_actor_authority_scopes.sql`
- `0022_wp2_3_ta_semantic_identity.sql`

The archive does not prove which migrations are applied to any database. The actual migration head and applied state must be inspected in an authorised disposable/test database before a new migration is proposed. This is already an open SDD item (SDD-OD-01).

Do not renumber, edit, reorder or delete any applied migration. Do not infer that the next migration number is `0050` until the migration runner and database state are checked.

## 4. Toolchain snapshot

| Tool | Pin |
|---|---|
| Node.js | `26.7.0` (`.nvmrc`, `toolchain.json`, `package.json`) |
| npm | `12.2.0` (`toolchain.json`, `package.json`) |
| PostgreSQL | `18.0` (`toolchain.json`, Docker Compose and CI) |
| TypeScript | Root package declares `^5.5.3`; verify actual lockfile resolution before relying on a patch version. |
| Vite | Root package declares `^5.4.2`; verify actual lockfile resolution before relying on a patch version. |
| Vitest | Root package declares `^2.1.1`; verify actual lockfile resolution before relying on a patch version. |

Use `npm ci` and `npm run verify:toolchain`. Do not change pins without approval.

## 5. Enforcement gaps

- No ESLint package appears in the root lockfile.
- No ESLint configuration or root `lint` script appears in the supplied snapshot.
- A scan of TypeScript source did not identify explicit `any` type annotations. Textual uses of the English word "any" and test matcher `expect.any(...)` are not TypeScript `any` types.
- The secure-coding policy exists at `Implementation-Plan-V4/AI-Secure-Coding-Policy.md`, but the `no any` rule is not enforced by ESLint in this snapshot.
- The root `AGENT.md` describes the legacy static demo. It has been archived as `legacy/AGENT.md`; root `AGENTS.md` now governs V5 work.

The first baseline work package must propose an approved ESLint setup with TypeScript-aware rules, including `@typescript-eslint/no-explicit-any: error`, and CI enforcement. Dependency changes require explicit approval.

## 6. Limits of this baseline

This archive has no usable Git history or live database state for this review. File presence does not prove that code is complete, deployed, migrated or accepted. The baseline must be refreshed from the actual repository and authorised test database when implementation begins.


## v1.4 Owner-clarification implementation overlay
- Project geography is many-to-many across project and sites; site/plot/activity-area identity is not synonymous with project ownership.
- Add explicit activity-location allocation, member participation and contribution attribution dimensions; support non-contiguous sites and shared land subject to independently validated use authority.
- Treat contribution scope as typed/configurable/versioned; enforce server-side and reauthorize offline sync; revocation prevents future actions.
- Strict tenant isolation is invariant. No cross-tenant FK/reference or implicit shared projection. Any information exchange must be purpose-limited, authorized, portable, recipient-owned on import and auditable.
- Implement platform-wide evidence provenance, acquisition/custody, integrity, attestations, verification, supersession, correction/dispute and controlled export.
- Legal-form governance authority remains distinct for companies and cooperatives.
- Do not claim implementation status without repository evidence; identifiers WP-V5-00…08 remain proposed pending engineering approval.
