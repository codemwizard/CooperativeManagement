# WP-C05 — Project activity areas and plots

**Status:** Proposed  
**Increment:** C — Site, project and assignment  
**Dependencies:** WP-C01 and WP-C02 accepted  
**Owner decision required:** Yes, if the project/site/plot cardinality or mapping rules are not explicit in the current PRS

## Outcome

An authorised project manager can record the demarcated activity areas or plots used by a site-anchored project. The model preserves the distinction between the physical site, the project and its activity areas.

## Source requirements

- V5 PRS §§4.2–4.3, §5.3 and project/production workflows.
- V5 SDD §§4.2–4.4, 7 and 11.3.
- ADR-SDD-003.

## Scope

- Activity-area/plot records within a site.
- Link activity areas to the relevant project and site.
- Record the boundaries/description and provenance required by the PRS.
- Show activity areas in the project setup and project register.

Do not infer that a project may span multiple sites. Do not create operational crop/activity records in this card.

## Mandatory invariants

- Every project references exactly one site.
- A site may contain multiple activity areas and multiple projects.
- An activity area belongs to the site and is explicitly associated with the project that uses it.
- Project ownership and site-use authority remain separate from activity-area geometry or description.
- Activity areas from another project must not be silently merged or exposed.

## Files and symbols

Verify actual files before coding. Likely locations include the `site-project` domain context, site/project contracts, PostgreSQL repositories, API routes/commands and workspace project setup. Any migration requires approval. Use the existing migration runner and additive migration convention.

## Tests

- Create an activity area under the correct site and project.
- Reject an activity area linked to a different site from the project's site.
- Reject cross-tenant and unauthorised writes.
- Multiple activity areas may belong to one project where allowed.
- Multiple projects on one site retain distinct activity-area attribution.
- Activity-area changes preserve required provenance/history.
- Idempotent replay does not duplicate activity areas.

## Completion gate

The site/project/activity-area relationships are enforced in domain and persistence. The workspace shows the correct boundaries. Cross-project and cross-tenant tests pass. Traceability is current.


## v1.4 Owner-clarification implementation overlay
- Project geography is many-to-many across project and sites; site/plot/activity-area identity is not synonymous with project ownership.
- Add explicit activity-location allocation, member participation and contribution attribution dimensions; support non-contiguous sites and shared land subject to independently validated use authority.
- Treat contribution scope as typed/configurable/versioned; enforce server-side and reauthorize offline sync; revocation prevents future actions.
- Strict tenant isolation is invariant. No cross-tenant FK/reference or implicit shared projection. Any information exchange must be purpose-limited, authorized, portable, recipient-owned on import and auditable.
- Implement platform-wide evidence provenance, acquisition/custody, integrity, attestations, verification, supersession, correction/dispute and controlled export.
- Legal-form governance authority remains distinct for companies and cooperatives.
- Do not claim implementation status without repository evidence; identifiers WP-V5-00…08 remain proposed pending engineering approval.
