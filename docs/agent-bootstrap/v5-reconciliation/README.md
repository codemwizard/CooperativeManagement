# V5 reconciliation agent bootstrap

This package is the durable entry point for a fresh agent handling stakeholder, competitor, evidence or requirement reconciliation in the V5 implementation plan.

## Required reading and precedence

1. Read this file and the complete [Agent Execution Directive v1.1](AGENT_DIRECTIVE_STAKEHOLDER_COMPETITOR_RECONCILIATION_v1.1.md).
2. Use [Latest-Remediation-v1.1.txt](Latest-Remediation-v1.1.txt) as the corrected navigation manifest. Do not use the superseded `Latest-Remediation.txt` as an implementation manifest.
3. Read the two source reports in [`sources/`](sources/). They are findings and proposed elaborations, not approved baseline changes.
4. Inspect the active repository's signed decisions, candidate evidence, current PRS/SDD, WP cards, inventory, features, carry-forward register and governance documents. Active repository state and exact-candidate evidence take precedence over every snapshot and source report.

The external nested `Prototype/` tree is deliberately not included here. The directive forbids copying it wholesale. Use its path manifest and the source reports to identify specific comparison inputs; inspect only the files required for the reviewed disposition.

## Fail-closed execution

- Stage 0 is read-only. Record repository root, branch, commit, tree, worktree status (including untracked user data), current serial WP and exact evidence references. Produce the corrected path map and compatibility disposition. Stop before implementation changes.
- Do not silently reopen a closed WP, change canonical scenario ownership, overwrite historical evidence, or treat proposed ATs as accepted. Prepare carry-forward/re-entry decisions and wait for explicit recorded owner/governance disposition before dependent changes.
- Preserve the serial sequence. WP-V5-05 is next after accepted WP-V5-04, subject to its own start gate and the directive's required owner disposition on whether predecessor follow-ons affect that gate.
- AT-084 and AT-085 are implemented and executable in the active inventory, with WP-V5-01 R001 accepted on frozen candidate `eafd797d4d54c1a816d0496d7d2bd00e4b28020a`; its skipped start gate remains not passed under the recorded Option 1 process exception. AT-086–AT-090 remain `NOT_IMPLEMENTED` / `NOT_EXECUTABLE` until current candidate-bound evidence proves otherwise. AT-016 remains WP-V5-04 primary acceptance; its approved exception and WP-V5-07 provider-tenant implementation assignment remain distinct.
- Missing inputs, conflicting evidence, unavailable checks or absent approvals are blockers to the dependent stage. Report them precisely; never convert them into passes or approvals.
- Never push to GitHub. Local commits only.

## Required outputs before implementation

The agent returns the deliverables listed in directive section 11: active baseline report; corrected 26-path map with hashes and dispositions; compatibility matrix; carry-forward proposal; WP-V5-01/WP-V5-04 re-entry and WP-V5-05 gate decision request; ordered plan; applied-change manifest; validation report; and stop/approval register. Stage 0 must stop before code changes. Stage 1 must stop before backtracked-WP implementation until the owner disposition is recorded.

## Preserved source hashes

These hashes identify the source files copied into this tracked bootstrap. Recompute them before relying on a replacement or edited source:

| File | SHA-256 |
|---|---|
| `AGENT_DIRECTIVE_STAKEHOLDER_COMPETITOR_RECONCILIATION_v1.1.md` | `e7906b9784535684ff1fcc2cd5a99ca5e33c2dc4d025a5fe33a2fa39b4f45d6d` |
| `Latest-Remediation-v1.1.txt` | `d5634d20bdad5419afb4164ab75d11645066985a8c8223478fc40150567c5ebe` |
| `sources/Symphony_Stakeholder_Competitor_V5_Implementation_Reconciliation.md` | `a33e63ad6807bda207e5b4fd27e238bd51cce3ec5c88463bb9a7e333c8813c8f` |
| `sources/Symphony_V5_Evidence_and_Requirement_Reconciliation_Review.md` | `e756c0fb9c12a08bebd161a0edb0730dcfeddcd1f954baa961cda25206416054` |
