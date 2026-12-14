# Member Contribution Scope and Assignment Specification — v1.4 DRAFT
**Authority:** subordinate to SDD.
## Scope object
Versioned typed scope bound to tenant, member, project assignment, effective interval and agreement/authority basis. Configurable dimensions: activity classes; record types; operation verbs; permitted locations; receipt/input acknowledgment; constraints and exclusions.
## Enforcement
Server-side authorization at API/command boundary and resource-level checks. Explicitly exclude admin privileges by default. Scope versions immutable after activation; amendments create new version. Revocation terminates future authorization and is enforced immediately online; offline mutations are reauthorized at sync and rejected/quarantined when revoked or conflicting.
## Assignment lifecycle
Proposed→authorized→active→suspended/revoked/expired/terminated; transition actor, authority, time, reason and scope version recorded. Preserve historical records and action attribution.
## Acceptance
Permission matrix tested for read/create/update and configured verbs; location and project boundaries enforced; revocation blocks subsequent server operations; sync cannot bypass; audit resolves each action to active scope version. Agreement templates and precise lifecycle policy require product/legal approval.