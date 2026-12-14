# WP-C01 — Site and site-use authority

**Status:** Proposed  
**Increment:** C — Site, project and assignment  
**Dependencies:** WP-A01 accepted; relevant organisation/profile foundations available  
**Owner decision required:** Yes, for SDD-OD-04 and acceptable tenure evidence rules

## Outcome

An authorised organisation or enterprise can record a production site and the evidence that supports its right to use the site. Site ownership and site-use authority remain distinct concepts.

## Source requirements

- V5 PRS §§4.2–4.3, §5.3, §7–9 and site/project acceptance scenarios.
- V5 SDD §§4.2, 7, 8 and 15.
- SDD-OD-04 and ADR-SDD-003.

## Scope

- Site identity and location attributes defined by the PRS.
- Site-use/tenure evidence and provenance.
- Authority to use the site for a stated scope and period.
- Site register and site evidence view.

Do not create projects or member assignments in this card.

## Mandatory invariants

- A site is a physical/location anchor and is not itself a project.
- Site ownership is not inferred from project ownership.
- A project owner must have recorded authority to use the selected site.
- Evidence source, scope, dates and validation status remain explicit.
- Unverified legal/tenure rules remain configurable. Do not invent a universal legal checklist.

## Files and symbols

Verify the actual source tree before coding. Likely locations:

- New `packages/domain/src/site-project/` site rules.
- `packages/contracts/src/` site commands and schemas.
- `packages/db/src/repositories/` site and tenure repositories.
- Additive SQL migration only after approval.
- API site routes/commands and workspace site register.
- Testkit builders, Gherkin scenarios and PostgreSQL tests.

## Tests

- Create and read a site with required fields.
- Site-use evidence preserves source, scope, dates and status.
- Invalid or expired authority does not grant project-use permission where the approved policy requires current authority.
- Cross-tenant site access is denied.
- Site owner and site user are not conflated.
- Duplicate command replay does not duplicate a site.
- Failed writes leave no partial site/evidence records.

## Completion gate

Site records and site-use authority work through domain, persistence, API and workspace. Legal uncertainty is represented as configurable policy, not invented law. The owner approves the site evidence rules before live data use.


## v1.4 Owner-clarification implementation overlay
- Project geography is many-to-many across project and sites; site/plot/activity-area identity is not synonymous with project ownership.
- Add explicit activity-location allocation, member participation and contribution attribution dimensions; support non-contiguous sites and shared land subject to independently validated use authority.
- Treat contribution scope as typed/configurable/versioned; enforce server-side and reauthorize offline sync; revocation prevents future actions.
- Strict tenant isolation is invariant. No cross-tenant FK/reference or implicit shared projection. Any information exchange must be purpose-limited, authorized, portable, recipient-owned on import and auditable.
- Implement platform-wide evidence provenance, acquisition/custody, integrity, attestations, verification, supersession, correction/dispute and controlled export.
- Legal-form governance authority remains distinct for companies and cooperatives.
- Do not claim implementation status without repository evidence; identifiers WP-V5-00…08 remain proposed pending engineering approval.
