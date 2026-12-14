# Apply these V5 document updates

This update pack was prepared from the supplied `Prototype_Draft_Requirements.zip` snapshot. It contains documentation and agent-instruction changes only.

## Files to add

- `AGENTS.md`
- `legacy/README.md`
- `Draft_Requirements/Symphony_V5_BRD_Addendum_01_Project_Ownership_and_Assignment.md`
- All files under `Implementation/V5/`

## File to move

Move the existing repository-root `AGENT.md` to `legacy/AGENT.md`. The archived file is included at that destination in this pack. Remove the root `AGENT.md` after the move so it cannot be mistaken for V5 instructions.

## Files not changed

- The BRD DOCX remains unchanged. The addendum accompanies it and supplies replacement text for later incorporation in the main repository.
- The PRS DOCX remains unchanged.
- The SDD DOCX remains unchanged.
- Application source, tests, migrations, dependencies, lockfiles and CI remain unchanged.
- Older implementation documents remain in place as reference material.

## Important enforcement note

The repository snapshot has no ESLint dependency or configuration. `AGENTS.md` and WP-A01 require an approved, pinned ESLint setup and CI enforcement for `@typescript-eslint/no-explicit-any`. This pack does not add dependencies or alter CI. Obtain approval before that change.


## v1.4 Owner-clarification implementation overlay
- Project geography is many-to-many across project and sites; site/plot/activity-area identity is not synonymous with project ownership.
- Add explicit activity-location allocation, member participation and contribution attribution dimensions; support non-contiguous sites and shared land subject to independently validated use authority.
- Treat contribution scope as typed/configurable/versioned; enforce server-side and reauthorize offline sync; revocation prevents future actions.
- Strict tenant isolation is invariant. No cross-tenant FK/reference or implicit shared projection. Any information exchange must be purpose-limited, authorized, portable, recipient-owned on import and auditable.
- Implement platform-wide evidence provenance, acquisition/custody, integrity, attestations, verification, supersession, correction/dispute and controlled export.
- Legal-form governance authority remains distinct for companies and cooperatives.
- Do not claim implementation status without repository evidence; identifiers WP-V5-00…08 remain proposed pending engineering approval.
