# WP1.6 owner-approved red-run deviation — BDD-AUD-004

**Status:** Owner-approved deviation  
**Approval recorded:** 2026-11-22, in the project-owner reply in this Codex conversation  
**Applies to:** The contemporaneous pre-implementation red run for the revised BDD-AUD-004 scenario.

## Decision

The project owner approved a deviation from retaining a contemporaneous red run for the revised supported-command and reconciliation-takeover version of BDD-AUD-004.

## Evidence boundary

The retained raw red run at `evidence/phase1/wp1.6/red-run/2026-11-22/` is genuine pre-implementation evidence for the earlier AUD-004 wording. Its feature and undefined-step output are preserved byte-for-byte with SHA-256 values recorded in the adjacent README. That historical red run uses different wording and does not demonstrate a red result for the current supported-command/takeover scenario.

This is the historical red run for the earlier AUD-004 wording; the owner-approved deviation records why no contemporaneous red run exists for the revised scenario.

The current scenario was implemented before this red-run requirement was reconciled. Recreating a red result now by disabling or mutating the implementation would not be contemporaneous evidence and would misstate the development history. No such reconstructed red run is presented.

## Accepted replacement evidence

The owner-approved deviation permits closure to rely on the revised scenario’s clean exact-candidate green acceptance, while retaining the historical red run and this limitation. The current mapped run executes BDD-AUD-004 through persisted-session authentication, the registered command API, PostgreSQL-backed takeover grant/revoke, protected reconciliation read, and retained audit evidence. Its candidate SHA, clean-start metadata, Cucumber report, raw output and all four profile results are recorded in the WP1.7 evidence package.

This approval covers only the missing contemporaneous red run. It does not waive the revised scenario, its mapped live path, exact-candidate verification, predecessor gates, or the requirement to preserve the historical red evidence.
