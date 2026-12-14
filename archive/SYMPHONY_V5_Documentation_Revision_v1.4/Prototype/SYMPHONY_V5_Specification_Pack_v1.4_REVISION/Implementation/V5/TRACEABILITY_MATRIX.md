# V5 requirement traceability matrix

This matrix is the implementation index. Expand it as work packages are approved. Use the exact requirement and workflow identifiers from the current PRS. Do not invent identifiers. A row is not complete because a file or table exists; it needs implementation and test evidence.

| Business/product behaviour | PRS / SDD source | Domain context | Persistence | Contract / command | API / query | Workspace | Automated evidence | Work package | Status |
|---|---|---|---|---|---|---|---|---|---|
| Person identity is distinct from account and enterprise | PRS §4.1; SDD §4.1 | identity / organization | person and identity records | person match/create contracts | identity commands | member identity journey | duplicate-person, privacy and tenant tests | WP-B01 | Not started for V5 |
| Cooperative membership is distinct from project assignment | PRS §4.1, §4.3, WF-01; SDD §4.3; ADR-SDD-002 | organization / site-project | membership and assignment records | membership commands | membership API | membership register | enrolment creates no assignment | WP-B01 | Not started for V5 |
| Enrolment creates or links a provisional member enterprise profile | PRS §4.1, WF-01; SDD §4.5 | organization | enterprise profile and person link | profile create/link command | onboarding API | member profile journey | no duplicate enterprise; provisional status tests | WP-B02 | Not started for V5 |
| Enrolment creates no project, site, activity area or assignment | PRS WF-01 and §15.1; SDD §4.3; ADR-SDD-001; BRD Addendum 01 | organization / site-project | no project write in enrolment transaction | enrolment command | enrolment API | enrolment journey | explicit negative persistence assertions | WP-B01 and WP-B02 | Not started for V5 |
| Project owner derives from authenticated workspace context | PRS §5.3, §6 WF-02; SDD §§4, 6, 8, 11.3; BRD Addendum 01 | site-project / authority | project owner FK and tenant constraints | CreateProject without client-selected owner | project command route | create-project flow with read-only owner context | cooperative and farmer context tests; spoofed owner rejected | WP-C02 | Not started for V5 |
| Project references exactly one site | PRS §4.2–4.3; SDD §§4.2, 7.3; ADR-SDD-003 | site-project | non-null site FK and tenant-aware constraints | CreateProject schema | project API | site selection | missing site rejected; site access checked | WP-C02 | Not started for V5 |
| Member assignments are explicit and may be zero or many | PRS §6 WF-01 and §15.1; SDD §4.3; ADR-SDD-002 | site-project / authority | project assignment history | AssignMemberToProject / end assignment | assignment API | selected-member step and assignment history | no auto-select; multi-project and revoke tests | WP-C03 | Not started for V5 |
| Independent project records are private by default | PRS §6 WF-02; SDD §§4.3, 8.3 | site-project / privacy | tenant/project-scoped records | projection grant commands | scoped read routes | private project and authorised observation | cooperative cannot read source records | WP-C04 | Not started for V5 |
| Source records, evidence versions and derived projections remain distinguishable | PRS §§7, 12; SDD §§3, 6, 9, 15 | evidence / reporting | source/evidence/projection stores | evidence and projection contracts | read models | evidence register and provenance | lineage, immutable version and projection freshness tests | Later WP | Not started for V5 |
| Operations are attributed to a project | PRS §5.6; SDD §9 | operations | project-linked operational ledgers | operational commands | operations routes | project operations workspace | missing project rejected; attribution tests | Later WP | Not started for V5 |
| Financial records do not move money | BRD §2.2, §3.3; PRS §5.7; SDD §9.2 | finance-records | cashbook and reconciliation records | finance commands | finance routes | cashbook/reconciliation | no payment initiation or custody path | Later WP | Not started for V5 |
| Activity areas/plots are demarcated within the project site | PRS §4.2 and §5.3; SDD §§4.2, 7 and 11.3 | site-project | activity-area/plot records linked to project/site | activity-area commands | site/project API | project setup | site boundary and cross-project isolation tests | WP-C05 | Not started for V5 |

## Status evidence

For each row, record the work-package ID, code references, test names, exact verification commands, run date/environment and human acceptance. Use `Implementation/V5/README.md` status vocabulary.


## v1.4 Owner-clarification implementation overlay
- Project geography is many-to-many across project and sites; site/plot/activity-area identity is not synonymous with project ownership.
- Add explicit activity-location allocation, member participation and contribution attribution dimensions; support non-contiguous sites and shared land subject to independently validated use authority.
- Treat contribution scope as typed/configurable/versioned; enforce server-side and reauthorize offline sync; revocation prevents future actions.
- Strict tenant isolation is invariant. No cross-tenant FK/reference or implicit shared projection. Any information exchange must be purpose-limited, authorized, portable, recipient-owned on import and auditable.
- Implement platform-wide evidence provenance, acquisition/custody, integrity, attestations, verification, supersession, correction/dispute and controlled export.
- Legal-form governance authority remains distinct for companies and cooperatives.
- Do not claim implementation status without repository evidence; identifiers WP-V5-00…08 remain proposed pending engineering approval.
