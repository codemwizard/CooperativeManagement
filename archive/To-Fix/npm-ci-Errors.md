node --version   # expected v26.7.0
npm --version    # expected 12.2.0
npm ci

npm run verify:phase1:contracts
npm run test:wp3.5:startup
npm run test:bdd:wp3.5
npm run test:api
npm run test:unit
npm run typecheck:v4
npm run verify:arch
npm run verify:trace






PS C:\Workspace\GitHub\Prototype\artifacts\exact-candidates\wp31-529fa9a> npm audit fix

changed 2 packages, and audited 385 packages in 40s

78 packages are looking for funding
  run `npm fund` for details

# npm audit report

@vitest/mocker  <=4.1.11
Severity: moderate
Vitest: Path Traversal / Arbitrary File Read via @vitest/mocker Redirect Mock - https://github.com/advisories/GHSA-82fw-gwwq-j7x9
Vitest: Code injection via unauthenticated manual mock registration - https://github.com/advisories/GHSA-qxg6-89mg-rqv8
Depends on vulnerable versions of vite
fix available via `npm audit fix --force`
Will install vitest@5.1.2, which is a breaking change
node_modules/@vitest/mocker
  vitest  <=4.1.10
  Depends on vulnerable versions of @vitest/mocker
  Depends on vulnerable versions of tinypool
  Depends on vulnerable versions of vite
  Depends on vulnerable versions of vite-node
  node_modules/vitest

esbuild  <=0.24.2
Severity: moderate
esbuild enables any website to send any requests to the development server and read the response - https://github.com/advisories/GHSA-67mh-4wv8-2f99
fix available via `npm audit fix --force`
Will install vite@8.4.1, which is a breaking change
node_modules/esbuild
  vite  <=6.4.3
  Depends on vulnerable versions of esbuild
  node_modules/vite
    vite-node  <=2.2.0-beta.2
    Depends on vulnerable versions of vite
    node_modules/vite-node

kysely  <=0.28.16
Severity: high
SQL Injection via unsanitized JSON path keys when ignoring/silencing compilation errors or using `Kysely<any>`. - https://github.com/advisories/GHSA-wmrf-hv6w-mr66
Kysely has a MySQL SQL Injection via Insufficient Backslash Escaping in `sql.lit(string)` usage or similar methods that append string literal values into the compiled SQL strings - https://github.com/advisories/GHSA-8cpq-38p9-67gx
Kysely: JSON-path traversal injection via unsanitized path-leg metacharacters in `JSONPathBuilder.key()` / `.at()` - https://github.com/advisories/GHSA-pv5w-4p9q-p3v2
fix available via `npm audit fix --force`
Will install kysely@0.29.9, which is a breaking change
node_modules/kysely

react-router  6.0.0 - 7.18.2
Severity: high
React Router: Open redirect via backslash in <Link> and useNavigate (CVE-2025-68470 bypass) - https://github.com/advisories/GHSA-wrjc-x8rr-h8h6
React Router: Arbitrary Constructor Injection via deserializeErrors() in React Router SSR Hydration - https://github.com/advisories/GHSA-337j-9hxr-rhxg
React Router: Open redirect via tab character in redirect() paths — bypass of the CVE-2026-53669 / CVE-2026-40181 normalization - https://github.com/advisories/GHSA-7m2v-44vx-v55w
React Router: Polynomial-time ReDoS in matchPath and matchRoutes trailing-slash handling - https://github.com/advisories/GHSA-x8j4-g9rr-8j87
fix available via `npm audit fix --force`
node_modules/react-router
  react-router-dom  6.0.0-alpha.0 - 7.17.0
  Depends on vulnerable versions of react-router
  node_modules/react-router-dom

tinypool  <=2.1.1
Severity: critical
Tinypool: Prototype Pollution Gadget to RCE in run() options - https://github.com/advisories/GHSA-85c8-ppgw-ccpr
fix available via `npm audit fix --force`
Will install vitest@5.1.2, which is a breaking change
node_modules/tinypool



zod  <4.6.6
Severity: high
Zod can exhaust memory while validating oversized constrained collections - https://github.com/advisories/GHSA-mrhx-c7xc-m3w5
fix available via `npm audit fix --force`
node_modules/zod

10 vulnerabilities (4 moderate, 4 high, 2 critical)

To address all issues (including breaking changes), run:
  npm audit fix --force
PS C:\Workspace\GitHub\Prototype\artifacts\exact-candidates\wp31-529fa9a> git status
On branch codex/wp3.2-implementation
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
        modified:   package-lock.json

no changes added to commit (use "git add" and/or "git commit -a")
PS C:\Workspace\GitHub\Prototype\artifacts\exact-candidates\wp31-529fa9a> npm install react-router@7.18.7 react-router-dom@7.18.7

added 4 packages, changed 2 packages, and audited 389 packages in 21s

79 packages are looking for funding

10 vulnerabilities (4 moderate, 4 high, 2 critical)

To address all issues (including breaking changes), run:
  npm audit fix --force

Run `npm audit` for details.
PS C:\Workspace\GitHub\Prototype\artifacts\exact-candidates\wp31-529fa9a> npm install kysely@0.29.9 zod@4.6.7

added 3 packages, changed 2 packages, and audited 392 packages in 5m

80 packages are looking for funding
  run `npm fund` for details

10 vulnerabilities (4 moderate, 4 high, 2 critical)

To address all issues (including breaking changes), run:
  npm audit fix --force

Run `npm audit` for details.
PS C:\Workspace\GitHub\Prototype\artifacts\exact-candidates\wp31-529fa9a> npm ci
npm warn deprecated whatwg-encoding@3.1.1: Use @exodus/bytes instead for a more spec-conformant and faster implementation

added 385 packages in 2m

80 packages are looking for funding
  run `npm fund` for details
PS C:\Workspace\GitHub\Prototype\artifacts\exact-candidates\wp31-529fa9a> npm run verify:phase1:contracts
npm notice run symphony-prototype@1.0.0 verify:phase1:contracts
npm notice run npm run test:phase1:contracts && node tools/verify_phase1_feature_sync.mjs && node tools/phase1-contracts.js
npm notice run symphony-prototype@1.0.0 test:phase1:contracts
npm notice run npx vitest run tests/tooling/phase1_contracts.test.ts
npm notice run symphony-prototype@1.0.0 npx
npm notice run vitest run tests/tooling/phase1_contracts.test.ts

 RUN  v2.1.9 C:/Workspace/GitHub/Prototype/artifacts/exact-candidates/wp31-529fa9a

     · fails instead of accepting zero discovery or a missing frozen scenario
     ✓ fails instead of accepting zero discovery or a missing frozen scenario
 ✓ tests/tooling/phase1_contracts.test.ts (113) 4029ms
   ✓ REM-WP0.1 executable command contract vectors (20)
     ✓ canonicalizes the approved semantic envelope and matches the fixed HMAC-SHA-256 vector
     ✓ materializes schema defaults before canonicalization, preserves null semantics, and rejects unknown fields
     ✓ loads the receipt schema and canonicalizer versions and fails closed when either version is missing
     ✓ excludes client timestamps, device, request, trace and correlation metadata from command identity
     ✓ changes semantic identity when semantic fields change but excludes command_id lookup identity
     ✓ uses tenant plus command ID as lookup identity, with no binding after denial or pre-commit failure
     ✓ commits authorized stale conflict as terminal replayable outcome without accepting a second result
     ✓ keeps uncommitted receipts invisible and resolves a lost post-commit response with the same ID
     ✓ resolves uncertain commit only from authoritative receipt state and never retries under a new ID
     ✓ accepts only allowlisted safe receipt fields and rejects raw request payloads and NRC canaries
     ✓ verifies an existing receipt with its retained key version and fails closed if that key is missing
     ✓ uses JCS object-key ordering, stable array ordering, and ECMAScript number serialization
     ✓ rejects duplicate JSON member names, invalid Unicode, non-finite and non-JSON values
     ✓ matches the same-actor-same-envelope attempt/receipt outcome vector
     ✓ matches the same-actor-changed-payload attempt/receipt outcome vector
     ✓ matches the different-actor-same-id attempt/receipt outcome vector
     ✓ matches the denied-then-authorized attempt/receipt outcome vector
     ✓ matches the denial-audit-failure-then-retry attempt/receipt outcome vector
     ✓ matches the authorized-races-denial attempt/receipt outcome vector
     ✓ matches the failure-before-commit-does-not-bind attempt/receipt outcome vector
   ✓ REM-WP0.2 executable reconciliation contract vectors (12)
     ✓ enforces owner-current-member-and-permission with current tenant membership and permission
     ✓ enforces owner-membership-revoked with current tenant membership and permission
     ✓ enforces owner-read-permission-revoked with current tenant membership and permission
     ✓ enforces authorized-officer-takeover with current tenant membership and permission
     ✓ enforces unrelated-same-tenant-actor with current tenant membership and permission
     ✓ enforces cross-tenant-officer with current tenant membership and permission
     ✓ enforces expired-item with current tenant membership and permission
     ✓ enforces closed-item with current tenant membership and permission
     ✓ enforces corrected-command-has-new-id
     ✓ enforces original-command-id-cannot-be-reused
     ✓ enforces empty-id-is-invalid
     ✓ retains encrypted payload before policy expiry and deletes active payload at the exact expiry boundary
   ✓ REM-WP0.5 purge preflight decision vectors (19)
     ✓ allows destructive SQL only after every independent target and privilege guard passes
     ✓ refuses before destructive SQL for wrong profile
     ✓ refuses before destructive SQL for real-data mode
     ✓ refuses before destructive SQL for non-synthetic data
     ✓ refuses before destructive SQL for wrong database
     ✓ refuses before destructive SQL for wrong schema
     ✓ refuses before destructive SQL for missing marker
     ✓ refuses before destructive SQL for application role
     ✓ refuses before destructive SQL for wrong marker
     ✓ refuses before destructive SQL for wrong role database
     ✓ refuses before destructive SQL for owner role
     ✓ refuses before destructive SQL for cluster privilege
     ✓ refuses before destructive SQL for production-capable credential
     ✓ refuses before destructive SQL for DDL privilege
     ✓ refuses before destructive SQL for application role reuse
     ✓ refuses before destructive SQL for missing allowlist
     ✓ refuses before destructive SQL for audit ledger in allowlist
     ✓ refuses before destructive SQL for unknown table
     ✓ refuses before destructive SQL for cascade delete
   ✓ REM-WP0.6 server-side demo authorization vectors (8)
     ✓ allows only the configured synthetic actor and tenant for the demo reset operation
     ✓ denies production profile without revealing scope
     ✓ denies real-data mode without revealing scope
     ✓ denies non-synthetic data without revealing scope
     ✓ denies wrong actor despite forged admin header without revealing scope
     ✓ denies wrong tenant without revealing scope
     ✓ denies purge operation without revealing scope
     ✓ denies failed server authorization without revealing scope
   ✓ REM-WP0.10 session policy boundary vectors (5)
     ✓ accepts immediately before both expiry boundaries
     ✓ rejects exactly at and after idle or absolute expiry and always rejects revoked sessions
     ✓ allows only the exact forced-change auth endpoints and rejects protected product routes
     ✓ requires both same-origin and synchronizer token on every unsafe session request
     ✓ matches the approved auth matrix values and exact forced-change endpoint set
   ✓ REM-WP0.12 evidence contract (10) 1104ms
     ✓ accepts the published example against the versioned JSON Schema
     ✓ rejects missing required task ID
     ✓ rejects invalid status
     ✓ rejects secret-shaped property
     ✓ rejects absolute artifact path
     ✓ rejects parent traversal artifact path
     ✓ rejects nested parent traversal artifact path
     ✓ rejects dot-segment artifact path
     ✓ accepts a downstream product-path follow-up without treating it as an unresolved WP0 decision
     ✓ rejects a downstream follow-up without an owning task or acceptance evidence
   ✓ REM-WP1.2 evidence sub-gates (9) 898ms
     ✓ runs the security-attempt persistence proof through the restricted application role
     ✓ accepts the completed REM-WP1.2 gate with both sub-gates and pinned-toolchain evidence
     ✓ requires both REM-WP1.2-A and REM-WP1.2-B with distinct evidence before task gate can pass
     ✓ requires an immutable SHA and all audit, end-to-end, and migration evidence for a pass 331ms
     ✓ rejects an overall REM-WP1.2 pass while either sub-gate or one of its commands is pending
     ✓ rejects a sub-gate marked passed when one of its commands failed even if the overall task is pending
     ✓ allows both sub-gates to pass while task-level checks remain pending
     ✓ rejects an overall pass until every task-level command has passed
     ✓ rejects traversal artifacts nested in a sub-gate command
   ✓ REM-WP1.3 immutable evidence pin (1)
     ✓ rejects working-tree and malformed commits for passed evidence and accepts a full source SHA
   ✓ REM-WP0.13 dependency gate (4)
     ✓ requires all WP0 tasks, known nodes, justified acyclic edges, and passing predecessors
     ✓ rejects a cycle, an unknown predecessor, and a predecessor without a reason
     ✓ does not let REM-WP0.13 pass without explicit owner, Phase 0, decision, and independent-review sign-off
     ✓ rejects a dirty Phase 0 candidate even when every reviewer and owner flag is true
   ✓ WP0 phase-boundary evidence (2)
     ✓ requires product-path deferrals to name a real downstream task and acceptance evidence
     ✓ rejects a missing or self-owned deferred product-path test
   ✓ Phase 1 BDD discovery (4)
     ✓ fails instead of accepting zero discovery or a missing frozen scenario
     ✓ accepts a scenario only when it is reported with every step passed
     ✓ maps every frozen scenario exactly once to a source requirement, real owner task, and required path
     ✓ fails closed if a frozen scenario is omitted or its owner is not in the task graph
   ✓ REM-WP0.11 runtime/data mode contract (6)
     ✓ accepts each documented profile only when its critical composition guard is present
     ✓ rejects unratified profile test/real
     ✓ rejects unratified profile development/real
     ✓ rejects unratified profile staging/test
     ✓ rejects unratified profile production/test
     ✓ rejects contradictory key, residency, demo, purge and synthetic-data settings
   ✓ REM-WP0.3 migrated table inventory (4)
     ✓ classifies every actual migration table and reports current ENABLE plus FORCE RLS accurately
     ✓ defines a least-privilege RLS/grant policy for every migrated table and keeps baseline inventory distinct from REM-WP1.5 deployment proof
     ✓ freezes executable policy expressions and named mismatch cases for all tenant tables
     ✓ freezes the event_outbox RLS writer capability separately from tenant-table policies
   ✓ REM-WP0.4 authority dependency inventory (3)
     ✓ freezes the single D-16 serialization model and excludes Phase 2 identity conflicts
     ✓ rejects a competing lock mode, Phase 2 scope leakage, or an unproved runtime freeze
   ✓ REM-WP0.7 privacy requirement-to-persistence trace (1)
     ✓ maps every frozen privacy BDD ID to normative requirements, fields/gaps, actor audience and retention
   ✓ REM-WP0.5 purge allowlist and preservation matrix (1)
     ✓ covers every migration table exactly once with explicit safe deletion or preservation semantics
   ✓ REM-WP0.9 Phase 1 gate contract (4) 1492ms
     ✓ names real mandatory checks and preserves child failures without optional-script semantics
     ✓ proves a failing fixture command prevents later gate commands from running 1374ms
     ✓ keeps the REM-WP5.3 API-backed login test out of legacy E2E while retaining its dedicated Phase 1 gate
     ✓ requires WP1.6 gate closure before WP2.5 can pass and permits mapped sibling evidence updates

 Test Files  1 passed (1)
      Tests  113 passed (113)
   Start at  09:05:16
   Duration  5.09s (transform 204ms, setup 0ms, collect 396ms, tests 4.03s, environment 0ms, prepare 220ms)

PASS 10 canonical/runnable Phase 1 feature pairs; only @wip status tags may differ.
Phase 1 REM-WP0 contract artifacts are structurally valid.
Dependency graph: 46 task nodes; all edges are known, justified and acyclic.
Phase 1 gate manifest: all mandatory commands and BDD scenario source IDs resolve.
Runtime mode contract: 4 allowed profiles; every other pair is rejected.
Tenant inventory: 68 baseline + 7 planned table(s) (75 migration tables); 11 baseline tables currently have ENABLE+FORCE RLS.
Project owner: signed; independent reviewer: identified; Phase 1 task authorization and sequencing are governed by the decision register and dependency graph.
This validates the gate structure only; it does not claim REM-WP0 acceptance or Phase 1 product behavior.
PS C:\Workspace\GitHub\Prototype\artifacts\exact-candidates\wp31-529fa9a> npm run test:wp3.5:startup
npm notice run symphony-prototype@1.0.0 test:wp3.5:startup
npm notice run cd apps/api && npx vitest run src/__tests__/residency-startup.integration.test.ts --reporter=verbose
npm notice run symphony-prototype@1.0.0 npx
npm notice run vitest run src/__tests__/residency-startup.integration.test.ts --reporter=verbose
 RUN  v2.1.9 C:/Workspace/GitHub/Prototype/artifacts/exact-candidates/wp31-529fa9a/apps/api

 ✓ src/__tests__/residency-startup.integration.test.ts (9) 27480ms
   ✓ real-data startup policy (9) 27480ms
     ✓ rejects an unapproved region before listener bind or database connection 3548ms
     ✓ rejects a missing residency policy before listener bind or database connection 2853ms
     ✓ rejects a missing selected region even when the versioned policy exists 2852ms
     ✓ rejects a test key provider when real-data mode is selected even for an approved region 2969ms
     ✓ rejects a loopback development OpenBao endpoint even when marked managed 3044ms
     ✓ rejects a conflicting profile tuple before listener bind 3120ms
     ✓ rejects a real-data provider class in the test profile before listener bind 3100ms
     ✓ rejects a real-data database target in the test profile before pool creation 3025ms
     ✓ accepts an explicitly configured region in the residency policy before later composition checks 2969ms

 Test Files  1 passed (1)
      Tests  9 passed (9)
   Start at  09:06:54
   Duration  28.44s (transform 67ms, setup 0ms, collect 74ms, tests 27.48s, environment 0ms, prepare 293ms)

PS C:\Workspace\GitHub\Prototype\artifacts\exact-candidates\wp31-529fa9a> npm run test:bdd:wp3.5
npm notice run symphony-prototype@1.0.0 test:bdd:wp3.5
npm notice run node --import=tsx node_modules/@cucumber/cucumber/bin/cucumber.js --config cucumber.cjs --profile default --tags "@BDD-PRV-010" --format progress
.....

1 scenario (1 passed)
5 steps (5 passed)
0m 2.786s (0m 2.750s executing your code)
PS C:\Workspace\GitHub\Prototype\artifacts\exact-candidates\wp31-529fa9a> npm run test:api
npm notice run symphony-prototype@1.0.0 test:api
npm notice run npm run test:api --workspace @symphony/api
npm notice run @symphony/api@0.1.0 test:api
npm notice run vitest run --reporter=verbose

 RUN  v2.1.9 C:/Workspace/GitHub/Prototype/artifacts/exact-candidates/wp31-529fa9a/apps/api

 ❯ src/__tests__/auth-session-composition.test.ts (2)
   ❯ persisted authentication API composition (2)
 ❯ src/__tests__/auth-session-composition.test.ts (2)
   ❯ persisted authentication API composition (2)
     | [ beforeAll ]
     · enforces CSRF and Origin, forced-change allowlist, session rotation, all-session revocation and fresh login
 ❯ src/__tests__/auth-session-composition.test.ts (2)
   ❯ persisted authentication API composition (2)
     \ enforces CSRF and Origin, forced-change allowlist, session rotation, all-session revocation and fresh login
     · allows concurrent sessions and logout revokes only the current session
 ❯ src/__tests__/auth-session-composition.test.ts (2)
   ❯ persisted authentication API composition (2)
     | enforces CSRF and Origin, forced-change allowlist, session rotation, all-session revocation and fresh login
     · allows concurrent sessions and logout revokes only the current session
 ❯ src/__tests__/server-composition.test.ts (9)
   ✓ shared authentication contracts (2)
     ✓ rejects unknown login fields and accepts the shared request shape
     ✓ measures password length in Unicode code points without trimming
 ❯ src/__tests__/auth-session-composition.test.ts (2)
   ❯ persisted authentication API composition (2)
 ❯ src/__tests__/auth-session-composition.test.ts (2)
   ❯ persisted authentication API composition (2)
     - enforces CSRF and Origin, forced-change allowlist, session rotation, all-session revocation and fresh login
     · allows concurrent sessions and logout revokes only the current session
 ❯ src/__tests__/server-composition.test.ts (9)
   ✓ shared authentication contracts (2)
     ✓ rejects unknown login fields and accepts the shared request shape
     ✓ measures password length in Unicode code points without trimming
   ❯ API runtime profile and listener composition (6)
     \ starts the shipped entrypoint only after profile validation and keeps the real process unready
     · fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     · serves health from a real listener and stays unready until required routes and checks exist
     · rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
     · maps malformed requests and unexpected errors to stable non-disclosing responses
 ❯ src/__tests__/auth-session-composition.test.ts (2)
   ❯ persisted authentication API composition (2)
     / enforces CSRF and Origin, forced-change allowlist, session rotation, all-session revocation and fresh login
     · allows concurrent sessions and logout revokes only the current session
 ❯ src/__tests__/server-composition.test.ts (9)
   ✓ shared authentication contracts (2)
     ✓ rejects unknown login fields and accepts the shared request shape
     ✓ measures password length in Unicode code points without trimming
   ❯ API runtime profile and listener composition (6)
     - starts the shipped entrypoint only after profile validation and keeps the real process unready
     · fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     · serves health from a real listener and stays unready until required routes and checks exist
 ❯ src/__tests__/auth-session-composition.test.ts (2)
   ❯ persisted authentication API composition (2)
     \ enforces CSRF and Origin, forced-change allowlist, session rotation, all-session revocation and fresh login
     · allows concurrent sessions and logout revokes only the current session
 ❯ src/__tests__/server-composition.test.ts (9)
   ✓ shared authentication contracts (2)
     ✓ rejects unknown login fields and accepts the shared request shape
     ✓ measures password length in Unicode code points without trimming
   ❯ API runtime profile and listener composition (6)
     | starts the shipped entrypoint only after profile validation and keeps the real process unready
     · fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     · serves health from a real listener and stays unready until required routes and checks exist
 ❯ src/__tests__/auth-session-composition.test.ts (2)
   ❯ persisted authentication API composition (2)
     ✓ enforces CSRF and Origin, forced-change allowlist, session rotation, all-session revocation and fresh login 693ms
     | allows concurrent sessions and logout revokes only the current session
 ❯ src/__tests__/server-composition.test.ts (9)
   ✓ shared authentication contracts (2)
     ✓ rejects unknown login fields and accepts the shared request shape
     ✓ measures password length in Unicode code points without trimming
 ❯ src/__tests__/auth-session-composition.test.ts (2)
   ❯ persisted authentication API composition (2)
     ✓ enforces CSRF and Origin, forced-change allowlist, session rotation, all-session revocation and fresh login 693ms
     / allows concurrent sessions and logout revokes only the current session
 ❯ src/__tests__/server-composition.test.ts (9)
   ✓ shared authentication contracts (2)
     ✓ rejects unknown login fields and accepts the shared request shape
     ✓ measures password length in Unicode code points without trimming
   ❯ API runtime profile and listener composition (6)
     \ starts the shipped entrypoint only after profile validation and keeps the real process unready
     · fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     · serves health from a real listener and stays unready until required routes and checks exist
     · rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
     · maps malformed requests and unexpected errors to stable non-disclosing responses
     · keeps real-data staging ready when the unsupported command API is not registered
   · API authentication log redaction (1)
     · does not emit unique credential and password canaries in application logs
{"level":30,"time":1796454739931,"pid":11888,"hostname":"DESKTOP-VV0116A","reqId":"req-h","res":{"statusCode":200},"responseTime":78.61189999999988,"msg":"request completed"}
{"level":30,"time":1796454739932,"pid":11888,"hostname":"DESKTOP-VV0116A","reqId":"req-i","req":{"method":"GET","url":"/private","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1796454739933,"pid":11888,"hostname":"DESKTOP-VV0116A","reqId":"req-i","res":{"statusCode":200},"responseTime":0.4430000000011205,"msg":"request completed"}
{"level":30,"time":1796454739934,"pid":11888,"hostname":"DESKTOP-VV0116A","reqId":"req-j","req":{"method":"GET","url":"/private","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1796454739934,"pid":11888,"hostname":"DESKTOP-VV0116A","reqId":"req-j","res":{"statusCode":200},"responseTime":0.5076000000008207,"msg":"request completed"}
{"level":30,"time":1796454739935,"pid":11888,"hostname":"DESKTOP-VV0116A","reqId":"req-k","req":{"method":"GET","url":"/auth/session","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1796454739935,"pid":11888,"hostname":"DESKTOP-VV0116A","reqId":"req-k","res":{"statusCode":200},"responseTime":0.5563000000001921,"msg":"request completed"}
{"level":30,"time":1796454739936,"pid":11888,"hostname":"DESKTOP-VV0116A","reqId":"req-l","req":{"method":"POST","url":"/rotate","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1796454739937,"pid":11888,"hostname":"DESKTOP-VV0116A","reqId":"req-l","res":{"statusCode":200},"responseTime":1.0532000000002881,"msg":"request completed"}
{"level":30,"time":1796454739937,"pid":11888,"hostname":"DESKTOP-VV0116A","reqId":"req-m","req":{"method":"GET","url":"/private","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1796454739938,"pid":11888,"hostname":"DESKTOP-VV0116A","reqId":"req-m","res":{"statusCode":401},"resp ✓ src/__tests__/auth-session-composition.test.ts (2) 2220ms
   ✓ persisted authentication API composition (2) 2219ms
     ✓ enforces CSRF and Origin, forced-change allowlist, session rotation, all-session revocation and fresh login 693ms
     ✓ allows concurrent sessions and logout revokes only the current session
     · records generic failed attempts from two independent Fastify instances in one shared PostgreSQL throttle store
 ✓ src/__tests__/auth-session-composition.test.ts (2) 2220ms
     · records generic failed attempts from two independent Fastify instances in one shared PostgreSQL throttle store
 ✓ src/__tests__/auth-session-composition.test.ts (2) 2220ms
   ✓ persisted authentication API composition (2) 2219ms
     ✓ enforces CSRF and Origin, forced-change allowlist, session rotation, all-session revocation and fresh login 693ms
     ✓ allows concurrent sessions and logout revokes only the current session
 ❯ src/__tests__/server-composition.test.ts (9)
     · records generic failed attempts from two independent Fastify instances in one shared PostgreSQL throttle store
 ✓ src/__tests__/auth-session-composition.test.ts (2) 2220ms
   ✓ persisted authentication API composition (2) 2219ms
     ✓ enforces CSRF and Origin, forced-change allowlist, session rotation, all-session revocation and fresh login 693ms
     ✓ allows concurrent sessions and logout revokes only the current session
 ❯ src/__tests__/server-composition.test.ts (9)
   ✓ shared authentication contracts (2)
     ✓ rejects unknown login fields and accepts the shared request shape
     ✓ measures password length in Unicode code points without trimming
   ❯ API runtime profile and listener composition (6)
     · records generic failed attempts from two independent Fastify instances in one shared PostgreSQL throttle store
 ✓ src/__tests__/auth-session-composition.test.ts (2) 2220ms
     · records generic failed attempts from two independent Fastify instances in one shared PostgreSQL throttle store
 ✓ src/__tests__/auth-session-composition.test.ts (2) 2220ms
   ✓ persisted authentication API composition (2) 2219ms
     ✓ enforces CSRF and Origin, forced-change allowlist, session rotation, all-session revocation and fresh login 693ms
     ✓ allows concurrent sessions and logout revokes only the current session
 ❯ src/__tests__/server-composition.test.ts (9)
   ✓ shared authentication contracts (2)
     ✓ rejects unknown login fields and accepts the shared request shape
     · records generic failed attempts from two independent Fastify instances in one shared PostgreSQL throttle store
 ✓ src/__tests__/auth-session-composition.test.ts (2) 2220ms
   ✓ persisted authentication API composition (2) 2219ms
     ✓ enforces CSRF and Origin, forced-change allowlist, session rotation, all-session revocation and fresh login 693ms
     ✓ allows concurrent sessions and logout revokes only the current session
 ❯ src/__tests__/server-composition.test.ts (9)
   ✓ shared authentication contracts (2)
     ✓ rejects unknown login fields and accepts the shared request shape
     · records generic failed attempts from two independent Fastify instances in one shared PostgreSQL throttle store
 ✓ src/__tests__/auth-session-composition.test.ts (2) 2220ms
     · records generic failed attempts from two independent Fastify instances in one shared PostgreSQL throttle store
 ✓ src/__tests__/auth-session-composition.test.ts (2) 2220ms
   ✓ persisted authentication API composition (2) 2219ms
     ✓ enforces CSRF and Origin, forced-change allowlist, session rotation, all-session revocation and fresh login 693ms
     ✓ allows concurrent sessions and logout revokes only the current session
 ❯ src/__tests__/server-composition.test.ts (9)
   ✓ shared authentication contracts (2)
     ✓ rejects unknown login fields and accepts the shared request shape
     ✓ measures password length in Unicode code points without trimming
   ❯ API runtime profile and listener composition (6)
     · records generic failed attempts from two independent Fastify instances in one shared PostgreSQL throttle store
 ✓ src/__tests__/auth-session-composition.test.ts (2) 2220ms
   ✓ persisted authentication API composition (2) 2219ms
     ✓ enforces CSRF and Origin, forced-change allowlist, session rotation, all-session revocation and fresh login 693ms
     ✓ allows concurrent sessions and logout revokes only the current session
 ❯ src/__tests__/server-composition.test.ts (9)
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
     ✓ maps malformed requests and unexpected errors to stable non-disclosing responses
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
     ✓ maps malformed requests and unexpected errors to stable non-disclosing responses
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
     ✓ maps malformed requests and unexpected errors to stable non-disclosing responses
     ✓ keeps real-data staging ready when the unsupported command API is not registered
   ✓ API authentication log redaction (1)
     ✓ does not emit unique credential and password canaries in application logs
 ❯ src/__tests__/residency-startup.integration.test.ts (9)
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
     ✓ maps malformed requests and unexpected errors to stable non-disclosing responses
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
     ✓ maps malformed requests and unexpected errors to stable non-disclosing responses
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
     ✓ maps malformed requests and unexpected errors to stable non-disclosing responses
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
     ✓ maps malformed requests and unexpected errors to stable non-disclosing responses
     ✓ keeps real-data staging ready when the unsupported command API is not registered
   ✓ API authentication log redaction (1)
     ✓ does not emit unique credential and password canaries in application logs
 ❯ src/__tests__/residency-startup.integration.test.ts (9)
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
     ✓ maps malformed requests and unexpected errors to stable non-disclosing responses
     ✓ keeps real-data staging ready when the unsupported command API is not registered
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
     ✓ maps malformed requests and unexpected errors to stable non-disclosing responses
     ✓ keeps real-data staging ready when the unsupported command API is not registered
   ✓ API authentication log redaction (1)
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
     ✓ maps malformed requests and unexpected errors to stable non-disclosing responses
     ✓ keeps real-data staging ready when the unsupported command API is not registered
   ✓ API authentication log redaction (1)
     ✓ does not emit unique credential and password canaries in application logs
 ❯ src/__tests__/residency-startup.integration.test.ts (9)
   ❯ real-data startup policy (9)
     ✓ rejects an unapproved region before listener bind or database connection 11913ms
     - rejects a missing residency policy before listener bind or database connection
     · rejects a missing selected region even when the versioned policy exists
     · rejects a test key provider when real-data mode is selected even for an approved region
     · rejects a loopback development OpenBao endpoint even when marked managed
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
     ✓ maps malformed requests and unexpected errors to stable non-disclosing responses
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
     ✓ maps malformed requests and unexpected errors to stable non-disclosing responses
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
     ✓ maps malformed requests and unexpected errors to stable non-disclosing responses
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
   ✓ POST /auth/change-password legacy adapter (1) 1493ms
   ✓ POST /auth/change-password legacy adapter (1) 1493ms
   ✓ POST /auth/change-password legacy adapter (1) 1493ms
   ✓ POST /auth/change-password legacy adapter (1) 1493ms
   ✓ POST /auth/change-password legacy adapter (1) 1493ms
     ✓ unionRole_response_containsNoPII
     ✓ unionRole_response_containsNoPII
     ✓ unionRole_response_containsNoPII
     ✓ unionRole_response_containsNoPII
     ✓ unionRole_response_containsNoPII
     ✓ unknownRuntimeRole_failsClosedWithoutReturningTheMemberRecord
     ✓ unknownRuntimeRole_failsClosedWithoutReturningTheMemberRecord
     ✓ unknownRuntimeRole_failsClosedWithoutReturningTheMemberRecord
     ✓ unknownRuntimeRole_failsClosedWithoutReturningTheMemberRecord
     ✓ removes every NRC occurrence from one log string
     ✓ removes every NRC occurrence from one log string
     ✓ undeliveredRecord_isPolled 834ms
     ✓ undeliveredRecord_isPolled 834ms
 ✓ src/__tests__/auth-routes.test.ts (6) 5958ms
   ✓ POST /auth/login (5) 4465ms
     ✓ validTempCredential_returns200WithoutBearerToken 1715ms
     ✓ expiredCredential_returnsGenericAuthenticationFailure 498ms
     ✓ sameCredentialTwice_secondCallUsesGenericAuthenticationFailure 1188ms
     ✓ responseBody_containsNoNrcPattern 1039ms
     ✓ unknownUser_usesGenericAuthenticationError
   ✓ POST /auth/change-password legacy adapter (1) 1493ms
     ✓ stores a permanent password separately without issuing a temporary credential 1492ms
 ✓ src/__tests__/auth-session-composition.test.ts (2) 2220ms
   ✓ persisted authentication API composition (2) 2219ms
     ✓ enforces CSRF and Origin, forced-change allowlist, session rotation, all-session revocation and fresh login 693ms
     ✓ allows concurrent sessions and logout revokes only the current session
 ✓ src/__tests__/auth-session-postgres.integration.test.ts (2) 15940ms
   ✓ WP5.3 Fastify and PostgreSQL integration (2) 15939ms
     ✓ runs temp login, forced-change denial, all-session revocation and fresh login through the actual app-role database path 2375ms
     ✓ records generic failed attempts from two independent Fastify instances in one shared PostgreSQL throttle store
 ✓ src/__tests__/commands-parser.test.ts (3)
   ✓ command raw JSON parser (3)
     ✓ rejects duplicate keys after decoding JSON escapes at every object depth
     ✓ rejects malformed UTF-8 and unpaired surrogate escapes while accepting a valid pair
     ✓ rejects invalid JSON numeric forms and trailing data before materializing the request
 ↓ src/__tests__/consent-routes.postgres.integration.test.ts (1) [skipped]
   ↓ REM-WP3.3 authenticated privacy API with PostgreSQL (1) [skipped]
     ↓ uses authenticated tenant context and persists grant and withdrawal through the API [skipped]
 ✓ src/__tests__/consent-routes.test.ts (1)
   ✓ authenticated privacy consent routes (1)
     ✓ requires a trusted session and uses its tenant for persisted consent
 ✓ src/__tests__/demo-reset-authorization.test.ts (3)
   ✓ demo reset authorization (3)
     ✓ allows only the configured actor and tenant against a server-proven synthetic disposable target
     ✓ denies production, wrong actor, wrong tenant, and missing target proof
     ✓ denies unconfigured scope and caller identity is never accepted as an input
 ✓ src/__tests__/identifier-routes.test.ts (2) 1006ms
   ✓ authenticated identifier registration API (2) 1004ms
     ✓ requires a trusted session, rejects non-synthetic NRC in test mode, and returns no identifier value 974ms
     ✓ rejects extra fields and maps consent and authority denials to safe responses
 ✓ src/__tests__/masking-serialiser.test.ts (9)
   ✓ maskMemberRecord (6)
     ✓ unionRole_response_containsNoPII
     ✓ institutionalRole_response_containsNoPII
     ✓ institutionalAudience_excludesUniquePersonalCanariesAndEveryMemberField
     ✓ unknownRuntimeRole_failsClosedWithoutReturningTheMemberRecord
     ✓ cooperativeOfficer_response_containsOwnData
     ✓ publicInspection_showsOnlyStatutoryFields
   ✓ scrubNrcFromString (2)
     ✓ removes NRC pattern from log strings
     ✓ removes every NRC occurrence from one log string
   ✓ scrubNrcFromRecord (1)
     ✓ removes every NRC occurrence without mutating the source record
 ✓ src/__tests__/member-privacy-api.test.ts (1) 1350ms
   ✓ authenticated member mutation privacy boundary (1) 1349ms
     ✓ accepts add/edit through the trusted session, rejects a verify endpoint, and keeps PII canaries out of responses and logs 1347ms
 ✓ src/__tests__/outbox-worker.test.ts (2) 1278ms
   ✓ OutboxWorker (2) 1277ms
     ✓ undeliveredRecord_isPolled 834ms
     ✓ deliveredRecord_isNotReturned 441ms
 ✓ src/__tests__/residency-startup.integration.test.ts (9) 62813ms
   ✓ real-data startup policy (9) 62812ms
     ✓ rejects an unapproved region before listener bind or database connection 11913ms
     ✓ rejects a missing residency policy before listener bind or database connection 9461ms
     ✓ rejects a missing selected region even when the versioned policy exists 10255ms
     ✓ rejects a loopback development OpenBao endpoint even when marked managed 4642ms
     ✓ rejects a conflicting profile tuple before listener bind 6047ms
     ✓ rejects a real-data provider class in the test profile before listener bind 5550ms
     ✓ rejects a real-data database target in the test profile before pool creation 3708ms
     ✓ accepts an explicitly configured region in the residency policy before later composition checks 3908ms
 ✓ src/__tests__/server-composition.test.ts (9) 13965ms
   ✓ shared authentication contracts (2)
     ✓ rejects unknown login fields and accepts the shared request shape
     ✓ measures password length in Unicode code points without trimming
   ✓ API runtime profile and listener composition (6) 13847ms
     ✓ starts the shipped entrypoint only after profile validation and keeps the real process unready 12409ms
     ✓ fails closed when the profile is missing or contradicts APP_ENV/DATA_MODE
     ✓ serves health from a real listener and stays unready until required routes and checks exist 1040ms
     ✓ rejects unsupported encodings and unsafe requests without the configured Origin and CSRF token
     ✓ maps malformed requests and unexpected errors to stable non-disclosing responses
     ✓ keeps real-data staging ready when the unsupported command API is not registered
   ✓ API authentication log redaction (1)
     ✓ does not emit unique credential and password canaries in application logs
 ✓ src/__tests__/workspace-context-privacy.test.ts (2) 961ms
   ✓ institutional workspace API privacy boundary (2) 960ms
     ✓ returns only the exact allowlisted institutional context and no member identifiers 944ms
     ✓ fails closed on member PII canaries or nested fields outside the institutional schema

 Test Files  13 passed | 1 skipped (14)
      Tests  51 passed | 1 skipped (52)
   Start at  09:12:05
   Duration  78.34s (transform 7.79s, setup 0ms, collect 52.65s, tests 105.66s, environment 7ms, prepare 7.57s)

PS C:\Workspace\GitHub\Prototype\artifacts\exact-candidates\wp31-529fa9a> npm run test:unit
npm notice run symphony-prototype@1.0.0 test:unit
npm notice run cd packages/domain && npx vitest run --reporter=verbose
npm notice run symphony-prototype@1.0.0 npx
npm notice run vitest run --reporter=verbose

 RUN  v2.1.9 C:/Workspace/GitHub/Prototype/artifacts/exact-candidates/wp31-529fa9a/packages/domain

 ✓ src/authz/__tests__/capacity-delegation-command-contract.test.ts (4)
   ✓ D-19 capacity and TA command schemas (4)
     ✓ rejects generic acting_officer grants and requires delegate source provenance
     ✓ strictly distinguishes TA grant and revoke payloads and rejects invalid intervals
     ✓ binds a strict command request to one cooperative target and supports creation preconditions
     ✓ requires a typed assisted-session and representative decision for the IFV exception
 ✓ src/authz/__tests__/capacity-service.test.ts (4)
   ✓ CapacityService (4)
     ✓ grantCapacity_allowed_byChairperson
     ✓ grantCapacity_denied_toSecretary
     ✓ revokeCapacity_allowed_byChairperson
     ✓ revokeCapacity_doesNotMutateHistoricalFindings
 ✓ src/authz/__tests__/policy-matrix.test.ts (142)
   ✓ WP2.1 policy default-deny red cases (3)
     ✓ denies an unregistered action
     ✓ denies a grant request with an unregistered capacity type
     ✓ denies a Secretary attempting a capacity revocation
   ✓ WP2.1 policy boundaries (7)
     ✓ denies tenant and same-tenant organization mismatches
     ✓ applies the half-open authority and grant intervals at equality boundaries
     ✓ denies expired officer authority and malformed authority rows
     ✓ requires programme-manager persisted cooperative scope for TA delegation
     ✓ rejects generic acting_officer grants while retaining source-backed acting authority
     ✓ requires source provenance for generic delegate capacity
     ✓ denies institutional roles before cooperative officer authority
   ✓ WP2.1 canonical matrix decisions (132)
     ✓ capacity.grant decision row: platform_admin
     ✓ capacity.grant decision row: platform_enroller
     ✓ capacity.grant decision row: self_enroller
     ✓ capacity.grant decision row: chairperson
     ✓ capacity.grant decision row: vice_chairperson
     ✓ capacity.grant decision row: secretary
     ✓ capacity.grant decision row: treasurer
     ✓ capacity.grant decision row: director
     ✓ capacity.grant decision row: committee_chair
     ✓ capacity.grant decision row: committee_member
     ✓ capacity.grant decision row: member
     ✓ capacity.grant decision row: internal_verifier
     ✓ capacity.grant decision row: field_agent
     ✓ capacity.grant decision row: delegate
     ✓ capacity.grant decision row: acting_officer
     ✓ capacity.grant decision row: programme_manager
     ✓ capacity.grant decision row: ta
     ✓ capacity.grant decision row: pfi_analyst
     ✓ capacity.grant decision row: pfi_credit
     ✓ capacity.grant decision row: fund_manager
     ✓ capacity.grant decision row: external_verifier
     ✓ capacity.grant decision row: union_ta
     ✓ capacity.revoke decision row: platform_admin
     ✓ capacity.revoke decision row: platform_enroller
     ✓ capacity.revoke decision row: self_enroller
     ✓ capacity.revoke decision row: chairperson
     ✓ capacity.revoke decision row: vice_chairperson
     ✓ capacity.revoke decision row: secretary
     ✓ capacity.revoke decision row: treasurer
     ✓ capacity.revoke decision row: director
     ✓ capacity.revoke decision row: committee_chair
     ✓ capacity.revoke decision row: committee_member
     ✓ capacity.revoke decision row: member
     ✓ capacity.revoke decision row: internal_verifier
     ✓ capacity.revoke decision row: field_agent
     ✓ capacity.revoke decision row: delegate
     ✓ capacity.revoke decision row: acting_officer
     ✓ capacity.revoke decision row: programme_manager
     ✓ capacity.revoke decision row: ta
     ✓ capacity.revoke decision row: pfi_analyst
     ✓ capacity.revoke decision row: pfi_credit
     ✓ capacity.revoke decision row: fund_manager
     ✓ capacity.revoke decision row: external_verifier
     ✓ capacity.revoke decision row: union_ta
     ✓ ta_scope.grant decision row: platform_admin
     ✓ ta_scope.grant decision row: platform_enroller
     ✓ ta_scope.grant decision row: self_enroller
     ✓ ta_scope.grant decision row: chairperson
     ✓ ta_scope.grant decision row: vice_chairperson
     ✓ ta_scope.grant decision row: secretary
     ✓ ta_scope.grant decision row: treasurer
     ✓ ta_scope.grant decision row: director
     ✓ ta_scope.grant decision row: committee_chair
     ✓ ta_scope.grant decision row: committee_member
     ✓ ta_scope.grant decision row: member
     ✓ ta_scope.grant decision row: internal_verifier
     ✓ ta_scope.grant decision row: field_agent
     ✓ ta_scope.grant decision row: delegate
     ✓ ta_scope.grant decision row: acting_officer
     ✓ ta_scope.grant decision row: programme_manager
     ✓ ta_scope.grant decision row: ta
     ✓ ta_scope.grant decision row: pfi_analyst
     ✓ ta_scope.grant decision row: pfi_credit
     ✓ ta_scope.grant decision row: fund_manager
     ✓ ta_scope.grant decision row: external_verifier
     ✓ ta_scope.grant decision row: union_ta
     ✓ ta_scope.revoke decision row: platform_admin
     ✓ ta_scope.revoke decision row: platform_enroller
     ✓ ta_scope.revoke decision row: self_enroller
     ✓ ta_scope.revoke decision row: chairperson
     ✓ ta_scope.revoke decision row: vice_chairperson
     ✓ ta_scope.revoke decision row: secretary
     ✓ ta_scope.revoke decision row: treasurer
     ✓ ta_scope.revoke decision row: director
     ✓ ta_scope.revoke decision row: committee_chair
     ✓ ta_scope.revoke decision row: committee_member
     ✓ ta_scope.revoke decision row: member
     ✓ ta_scope.revoke decision row: internal_verifier
     ✓ ta_scope.revoke decision row: field_agent
     ✓ ta_scope.revoke decision row: delegate
     ✓ ta_scope.revoke decision row: acting_officer
     ✓ ta_scope.revoke decision row: programme_manager
     ✓ ta_scope.revoke decision row: ta
     ✓ ta_scope.revoke decision row: pfi_analyst
     ✓ ta_scope.revoke decision row: pfi_credit
     ✓ ta_scope.revoke decision row: fund_manager
     ✓ ta_scope.revoke decision row: external_verifier
     ✓ ta_scope.revoke decision row: union_ta
     ✓ reconciliation.takeover.grant decision row: platform_admin
     ✓ reconciliation.takeover.grant decision row: platform_enroller
     ✓ reconciliation.takeover.grant decision row: self_enroller
     ✓ reconciliation.takeover.grant decision row: chairperson
     ✓ reconciliation.takeover.grant decision row: vice_chairperson
     ✓ reconciliation.takeover.grant decision row: secretary
     ✓ reconciliation.takeover.grant decision row: treasurer
     ✓ reconciliation.takeover.grant decision row: director
     ✓ reconciliation.takeover.grant decision row: committee_chair
     ✓ reconciliation.takeover.grant decision row: committee_member
     ✓ reconciliation.takeover.grant decision row: member
     ✓ reconciliation.takeover.grant decision row: internal_verifier
     ✓ reconciliation.takeover.grant decision row: field_agent
     ✓ reconciliation.takeover.grant decision row: delegate
     ✓ reconciliation.takeover.grant decision row: acting_officer
     ✓ reconciliation.takeover.grant decision row: programme_manager
     ✓ reconciliation.takeover.grant decision row: ta
     ✓ reconciliation.takeover.grant decision row: pfi_analyst
     ✓ reconciliation.takeover.grant decision row: pfi_credit
     ✓ reconciliation.takeover.grant decision row: fund_manager
     ✓ reconciliation.takeover.grant decision row: external_verifier
     ✓ reconciliation.takeover.grant decision row: union_ta
     ✓ reconciliation.takeover.revoke decision row: platform_admin
     ✓ reconciliation.takeover.revoke decision row: platform_enroller
     ✓ reconciliation.takeover.revoke decision row: self_enroller
     ✓ reconciliation.takeover.revoke decision row: chairperson
     ✓ reconciliation.takeover.revoke decision row: vice_chairperson
     ✓ reconciliation.takeover.revoke decision row: secretary
     ✓ reconciliation.takeover.revoke decision row: treasurer
     ✓ reconciliation.takeover.revoke decision row: director
     ✓ reconciliation.takeover.revoke decision row: committee_chair
     ✓ reconciliation.takeover.revoke decision row: committee_member
     ✓ reconciliation.takeover.revoke decision row: member
     ✓ reconciliation.takeover.revoke decision row: internal_verifier
     ✓ reconciliation.takeover.revoke decision row: field_agent
     ✓ reconciliation.takeover.revoke decision row: delegate
     ✓ reconciliation.takeover.revoke decision row: acting_officer
     ✓ reconciliation.takeover.revoke decision row: programme_manager
     ✓ reconciliation.takeover.revoke decision row: ta
     ✓ reconciliation.takeover.revoke decision row: pfi_analyst
     ✓ reconciliation.takeover.revoke decision row: pfi_credit
     ✓ reconciliation.takeover.revoke decision row: fund_manager
     ✓ reconciliation.takeover.revoke decision row: external_verifier
     ✓ reconciliation.takeover.revoke decision row: union_ta
 ✓ src/authz/__tests__/policy.test.ts (7)
   ✓ PolicyEngine (7)
     ✓ grantCapacity_IFV_allowedByChairperson
     ✓ grantCapacity_IFV_deniedToSecretary
     ✓ permits only a current cooperative Chair/Vice authority to manage reconciliation takeover
     ✓ requires the organization named by the active capacity
     ✓ requires an active acting-officer delegation for the chair or vice-chair office
     ✓ denies a platform enroller whose assisted session lacks representative decision evidence
     ✓ requires the command decision to identify the exact persisted assisted session
 ✓ src/identity/__tests__/auth.test.ts (7) 1880ms
   ✓ AuthService (7) 1878ms
     ✓ temporaryCredential_isHashedArgon2id
     ✓ temporaryCredential_singleUse 329ms
     ✓ temporaryCredential_isExpiredAfterDefault72h
     ✓ temporaryCredential_expiresAtExact72HourBoundary 483ms
     ✓ firstLogin_requiresPasswordChange 324ms
     ✓ authenticationEvent_containsNoPII 330ms
     ✓ credential_neverAppearsInEventPayload
 ✓ src/identity/__tests__/credential-lifecycle.test.ts (5) 1101ms
   ✓ CredentialLifecycleService (5) 1098ms
     ✓ issues a separately identified Argon2id credential with exactly 72 hours and no TTL override
     ✓ verifies the whole temporary secret without consuming it and expires at equality
     ✓ hashes accepted passphrases with unique salts and verifies the full input 341ms
     ✓ enforces Unicode code-point limits and the local versioned blocklist
     ✓ preserves spaces, Unicode and case exactly for permanent-password hashing
 ✓ src/kernel/__tests__/command-bus-transaction.test.ts (7)
   ✓ WP1.2-A transaction context and WP1.2-B denial audit boundary (7)
     ✓ passes one context identity through receipt, aggregate, policy, and writes
     ✓ runs same-transaction event binding only after the event-bearing repository save
     ✓ rolls back the command transaction before recording a denial without policy detail
     ✓ commits a semantic no-op receipt without aggregate, event, or outbox writes
     ✓ stores an accepted authority conflict as a terminal domain receipt without business writes
     ✓ returns a retryable classification when the required audit write fails
     ✓ fails closed without trusted actor and tenant context and audits mismatched context as the trusted actor
 ✓ src/kernel/__tests__/command-bus.test.ts (6)
   ✓ CommandBus (6)
     ✓ repeatedCommandId_doesNotApplyTwice
     ✓ staleExpectedVersion_isRejected
     ✓ dbFailure_rollsBackAll
     ✓ concurrentCommands_onlyOneWins
     ✓ crossTenantCommand_isRejected
     ✓ unauthorisedCommand_mutatesNothing
 ✓ src/kernel/__tests__/command-digest.test.ts (7)
   ✓ WP1.1 command semantic digest (7)
     ✓ keeps the digest implementation and persisted receipt version labels aligned
     ✓ matches the approved RFC 8785 canonical semantic-envelope vector
     ✓ excludes lookup and transport metadata while retaining semantic changes
     ✓ binds the organization target to the semantic digest when the HTTP envelope supplies it
     ✓ uses the active key version and returns a 32-byte HMAC digest
     ✓ replays with the stored historical key version and fails closed when it is unavailable
     ✓ rejects invalid JSON values and unavailable canonicalization versions
 ❯ src/kernel/__tests__/command-receipt-contract.test.ts (6)
   ❯ WP1.1 durable command receipt contract (6)
     ✓ accepts a tenant-scoped receipt with a versioned safe result
     × uses a strict success variant with non-negative version and UUID event ids
     ✓ accepts only the terminal VERSION_CONFLICT result shape
     ✓ rejects unkeyed or wrong-length digests and unsupported contract versions
     ✓ rejects payload and unapproved receipt fields rather than persisting request material
     ✓ exposes stable snake-case types without widening the result union
 ✓ src/kernel/__tests__/tenant-isolation.test.ts (3)
   ✓ Tenant isolation (INV-001) (3)
     ✓ commandForAnotherTenant_isRejected
     ✓ repositoryLoad_neverReturnsAnotherTenantsRecord
     ✓ eventsFromAnotherTenant_notVisible
 ✓ src/privacy/__tests__/blind-index-contract.test.ts (9)
   ✓ identifier blind-index contract (9)
     ✓ normalizes NRC by ASCII edge trimming and ASCII case only
     ✓ keeps community-attested matching byte-exact apart from edge whitespace
     ✓ rejects empty and control-character values without including them in errors
     ✓ uses only approved ASCII edge trimming for encrypted presentation values
     ✓ creates deterministic HMACs scoped by tenant and identifier type
     ✓ scopes the digest to the blind-index key version
     ✓ supports OpenBao managed blind-index keys without exposing key material to the application
     ✓ rejects encryption and blind-index secrets configured as the same value
     ✓ rejects unversioned keys and invalid tenant identifiers before HMAC
 ✓ src/privacy/__tests__/consent.test.ts (3)
   ✓ ConsentService (3)
     ✓ recordConsent_before_PII_entry
     ✓ withdrawConsent_triggersRetentionEvaluation
     ✓ publicRegisterFields_useLegalObligation_notConsent
 ✓ src/privacy/__tests__/key-provider-lifecycle.test.ts (2)
   ✓ REM-WP3.4 LocalDevKeyProvider lifecycle boundary (2)
     ✓ labels itself non-production and loses deletion state when a new process recreates the provider
     ✓ deleting one synthetic key reference leaves an unrelated key usable in the same process
 ↓ src/privacy/__tests__/openbao-identifier-key-provider.integration.test.ts (1) [skipped]
   ↓ OpenBao Transit integration (1) [skipped]
     ↓ encrypts/decrypts identifier data and computes separately keyed, pinned-version blind indexes [skipped]
 ✓ src/privacy/__tests__/openbao-identifier-key-provider.test.ts (3)
   ✓ OpenBao identifier key provider (3)
     ✓ uses Transit AEAD with keyRef as authenticated associated data and stores the Transit ciphertext version
     ✓ decrypts with the same authenticated reference and calls version-pinned Transit HMAC for blind indexes
     ✓ fails closed for unsupported HMAC versions, malformed ciphertext, and OpenBao errors
 ✓ src/privacy/__tests__/openbao-retention-key-provider.test.ts (3)
   ✓ OpenBaoRetentionKeyProvider (3)
     ✓ creates an isolated retention-unit key, encrypts, and permanently destroys its decrypt capability
     ✓ uses different Transit key names for different retention units
     ✓ does not treat a tombstone as successful destruction when the original Transit key still exists
 ✓ src/privacy/__tests__/pii-vault.test.ts (12)
   ✓ KeyProvider — PII vault (12)
     ✓ encrypt_thenDecrypt_returnsSamePlaintext
     ✓ samePlaintext_sameKeyRef_producesDifferentCiphertext
     ✓ providerMetadata_identifiesCipherVersionAndTestOnlyScope_withoutPlaintext
     ✓ wrongKey_failsClosed
     ✓ tamperedCiphertext_failsClosed
     ✓ unsupportedCiphertextVersion_failsClosed
     ✓ differentPersonKeys_producesDifferentCiphertext
     ✓ blindIndex_matchesSamePlaintext
     ✓ blindIndex_differentPepper_doesNotMatch
     ✓ cryptoShred_keyDeleted_ciphertextUnreadable
     ✓ nrcPattern_neverInEventPayload
     ✓ nrcPattern_neverInLog
 ✓ src/privacy/__tests__/retention-lifecycle-service.test.ts (3)
   ✓ RetentionLifecycleService (3)
     ✓ refuses held records without deleting keys or recording success
     ✓ does not record success if key destruction fails and safely retries after durable key deletion
     ✓ leaves the row eligible when key deletion fails
 ✓ src/privacy/__tests__/retention.test.ts (2)
   ✓ RetentionPolicy (2)
     ✓ memberDataRetention_twoYearFloor
     ✓ cryptoShred_keepsTransactionFacts
 ✓ src/privacy/__tests__/test-data-mode.test.ts (8)
   ✓ DataModeGuard (7)
     ✓ testMode_rejectsRealNRC
     ✓ testMode_acceptsSyntheticNRC
     ✓ testMode_rejectsRealCoopRegNumber
     ✓ testMode_acceptsSyntheticCoopRegNumber
     ✓ realMode_outsideApprovedRegion_refusesToStart
     ✓ realMode_approvedRegion_starts
     ✓ realMode_withoutApprovedResidencyPolicy_failsClosed
   ✓ PurgeSeedService (1)
     ✓ purgeToSeed_removesAllTenantData

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/kernel/__tests__/command-receipt-contract.test.ts > WP1.1 durable command receipt contract > uses a strict success variant with non-negative version and UUID event ids
TypeError: keyValidator._parse is not a function
 ❯ ZodObject._parse ../contracts/node_modules/zod/v3/types.js:1961:37
 ❯ ZodObject._parseSync ../contracts/node_modules/zod/v3/types.js:100:29
 ❯ ZodUnion._parse ../contracts/node_modules/zod/v3/types.js:2325:39
 ❯ ZodUnion._parseSync ../contracts/node_modules/zod/v3/types.js:100:29
 ❯ ZodUnion.safeParse ../contracts/node_modules/zod/v3/types.js:129:29
 ❯ src/kernel/__tests__/command-receipt-contract.test.ts:43:38
     41|
     42|   it('uses a strict success variant with non-negative version and UUID event ids', () => {
     43|     expect(strictCommandResultSchema.safeParse(validResult).success).toBe(true);
       |                                      ^
     44|     expect(strictCommandResultSchema.safeParse({ ...validResult, aggregate_version: -1 }).success).toBe(false);
     45|     expect(strictCommandResultSchema.safeParse({ ...validResult, event_ids: ['not-a-uuid'] }).success).toBe(fa…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯

 Test Files  1 failed | 19 passed | 1 skipped (21)
      Tests  1 failed | 242 passed | 1 skipped (244)
   Start at  09:19:51
   Duration  10.16s (transform 2.90s, setup 0ms, collect 9.23s, tests 3.50s, environment 8ms, prepare 7.44s)