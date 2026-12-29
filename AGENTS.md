# Repository agent instructions

Read [`AGENT.md`](AGENT.md) for repository context. Its original prototype requirements apply to the legacy `src/`, `data/`, and `tests/` paths; do not apply those legacy-only statements to the V5 workspace.

For V5 implementation-plan, stakeholder/competitor, evidence/requirement, carry-forward, WP re-entry, or AT-077 / AT-084–AT-090 tasks, the V5 reconciliation bootstrap is mandatory: [`docs/agent-bootstrap/v5-reconciliation/README.md`](docs/agent-bootstrap/v5-reconciliation/README.md). Read the complete directive and its source inputs before acting. Establish and report the active baseline first; Stage 0 is read-only and ends before implementation changes. Treat signed active-repository evidence as authoritative, preserve historical closeout records, do not bulk-copy the external snapshot, and do not make post-exit scope/code changes before the required recorded owner disposition.

Run `npm run verify:v5:reconciliation-bootstrap` to confirm that the directive and source inputs match their recorded SHA-256 values and that this bootstrap remains discoverable from `AGENTS.md`. A failure blocks reconciliation work until the source or recorded hash is reviewed and corrected. Never push to GitHub; local commits only.
