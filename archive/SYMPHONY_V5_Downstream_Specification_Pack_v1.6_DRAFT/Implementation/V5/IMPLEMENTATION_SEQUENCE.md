# V5 Serial Implementation Sequence

**Baseline:** BRD/PRS/SDD v1.6. **Execution:** strictly serial; no parallel WP implementation.

| Sequence | Work package | Entry dependency | Required exit evidence |
|---:|---|---|---|
| 0 | WP-V5-00 Architecture and tenant foundation | None | Tenant/domain invariants; schema/command/event conventions; audit baseline; CI trace gate; cross-tenant negative tests. |
| 1 | WP-V5-01 Person, membership and legal-form identity | WP00 accepted | Person/enterprise/legal-form/tenant separation; member profile; legal-form onboarding; authority provenance. |
| 2 | WP-V5-02 Sites, land authority and project geography | WP01 accepted | Many-to-many project/site/area model; multiple projects per site; land-use authority and overlap review. |
| 3 | WP-V5-03 Assignment, contribution scope and activity attribution | WP02 accepted | Assignment/scope lifecycle; offline reauthorisation; multi-location/participant activities; shared allocations. |
| 4 | WP-V5-04 Evidence and assurance | WP01 accepted; WP00 accepted | Evidence provenance/custody/integrity; distinct assurance levels; correction/dispute/export. |
| 5 | WP-V5-05 Governance and server-side audio | WP04 accepted | Legal-form adapters; meeting and authority workflow; server-side audio processing and human approval. |
| 6 | WP-V5-06 Operations, finance and commercial workflows | WP03 and WP04 accepted | Operational/financial workflows using simulated inputs; project-level reconciliation; guarantee workflow without live issuance. |
| 7 | WP-V5-07 Controlled exchange and institutional/provider workflows | WP04 and WP06 accepted; WP00/01 accepted | Source-generated projections; packages/imports; aggregation; TA/VVB/lender requests and return workflow. |
| 8 | WP-V5-08 Cross-cutting hardening and NFR acceptance | WP00–07 accepted | Security/privacy/offline/reliability/performance/recovery/scale/UX/observability evidence; approved release thresholds. |

## Stop/go rule

No WP starts until the previous WP is accepted with a signed exit record. Dependencies listed for a WP must also be accepted. If an external legal, commercial or live-provider dependency is open, implement unrelated functionality using synthetic/configurable inputs and isolate only the affected live activation. No dependency may be waived by verbal assertion; record the authority and evidence.
