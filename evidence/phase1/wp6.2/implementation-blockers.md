# REM-WP6.2 implementation status and blockers

**Status:** Partial implementation only; the exact-candidate gate is unverified and no positive demo reset is enabled.

## Implemented

- `apps/api/src/demo-reset-authorization.ts` defines a fail-closed authorization seam. It requires the `demo` runtime profile, development/test mode, explicit synthetic-only scope, configured UUID actor and tenant, a matching server-verified disposable-target marker, and exact equality with the authenticated session actor and tenant. It takes no request-supplied identity or tenant and does not call a reset or purge operation.
- The workspace mounts `DemoPanel` only when `VITE_DEMO=true` (the component's existing build-time guard). Until a reset callback is supplied, its reset button is visibly unavailable and disabled. The build flag does not grant server authority.

## Blockers to positive acceptance

1. The accepted contract records that no demo actor or tenant has been approved/provisioned. No values were invented here.
2. No database target-marker store or approved disposable-demo database proof exists. The authorization seam therefore has no trusted source for `targetProof` yet.
3. No narrow tenant-scoped demo reset operation/adapter is implemented. The generic purge command is expressly prohibited as a substitute.
4. The authorization seam is not wired to a Fastify route, and the UI has no reset callback. This keeps the current UI non-mutating and the server surface fail closed.
5. The required WP6.2 positive and denial API/UI evidence has not been run or retained.

To complete WP6.2, provision an explicitly approved synthetic actor/tenant and disposable target marker, implement the narrow reset adapter without invoking purge, wire it through authenticated session context and the guard, then connect the build-flagged UI and collect the focused positive/negative evidence. Production, missing-marker, wrong-actor and wrong-tenant requests must prove zero row changes.
