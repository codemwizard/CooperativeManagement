# 11 — Multi-Site Project and Activity Architecture

**Document ID:** SYMPHONY-GEO-ACT-ARCH-001  
**Version:** 1.6 DRAFT  
**Date:** 13 December 2026  
**Authority:** BRD v1.6 → PRS v1.6 → SDD v1.6.  
**Status:** Controlled downstream design draft; detailed geospatial data quality, land-tenure evidence and local legal validation remain open.

## 1. Purpose

This document specifies the many-to-many project geography and activity attribution model. It expressly replaces the historical one-project/one-site anchor assumption. The model applies to the pilot as well as the full V5 product.

## 2. Core concepts must remain separate

| Concept | Meaning | Ownership / boundary |
|---|---|---|
| Tenant | Symphony security and data-isolation boundary for a cooperative, registered enterprise or other enrolled organisation/profile. | Tenant-local records; no cross-tenant mutable record sharing. |
| Site | Tenant-local representation of a physical land/property location. | Owned/managed within one tenant; same real-world place may have separate tenant-local representations. |
| Site area / plot | Delimited portion of a site, optionally geospatially described and effective-dated. | Tenant-local; may be associated with multiple projects subject to authority and overlap review. |
| Project | Funded/managed undertaking with one accountable owner context, purpose, funding, budget, lifecycle and governance. | Belongs to one tenant/owner context; not owned by a site or member merely because work occurs there. |
| Project-site association | Effective-dated link between a project and a site. | Many-to-many; carries purpose, role, authority basis, period and status. |
| Project-area association | Effective-dated link between a project and one or more site areas. | Many-to-many; supports sub-site differentiation and permitted use. |
| Activity | Operational action/event performed for a project or through an explicit shared-allocation root. | Has a project context or an explicit shared allocation; it is not created as an unowned orphan. |
| Activity-location link | Link from activity to one or more actual sites/areas where it occurred. | Many-to-many, effective/occurred-time aware. |
| Activity-participant link | Link from activity to one or more participating persons/enterprises and their roles. | Many-to-many; participation does not confer project ownership. |
| Shared allocation | Explicit allocation of one shared source event/resource/cost/output across projects. | Separate from project ownership and ordinary activity; reconciled by basis and allocation lines. |

## 3. Cardinality rules

1. One project may be associated with many non-contiguous sites and areas.
2. One site or site area may be associated with many projects, subject to recorded land-use authority, time period, spatial conflict review and project-specific restrictions.
3. A cooperative may create multiple separately funded projects that use the same member farms. Project funding, budgets, costs, inventory and outputs remain separate unless an explicit shared allocation is recorded.
4. A member may participate in many projects; a project may include many members. Assignment and contribution scope are separately governed by Document 12.
5. One activity may occur at multiple locations and involve multiple members. Each activity-location and activity-participant association is attributable and reportable.
6. A normal activity belongs to exactly one project context. If a single source event/resource genuinely serves multiple projects, represent it once as a shared-allocation root with explicit project allocation lines; do not duplicate the underlying event as separate unlinked activities.
7. Activity ownership/context, location, participant contribution and cost/output allocation are separate dimensions. Do not use one as a proxy for another.
8. A project may be draft before its geography is complete; activation requires at least one valid project-site/area association and required land-use authority.

## 4. Worked cooperative example

The cooperative creates `PRJ-CHILLI-01` in its own tenant because it secured the loan/grant and is accountable for the funded undertaking. The project is associated with non-contiguous `SITE-A`, `SITE-B` and `SITE-C`, representing member farms. Members are explicitly assigned to the project. Chilli cultivation activities occur at the actual farm/area locations and record participating members, quantities, inputs and evidence.

The same cooperative separately creates `PRJ-DAIRY-01`, funded under a different facility, using some or all of the same member farms. The project remains separately owned, funded, budgeted and reported. A member may participate in both projects under separate assignments and scopes. Shared costs/assets/outputs are not automatically combined; a separately authorised shared-allocation record is required.

## 5. Same physical site used by different tenants

A farmer's enterprise and a lessee enterprise may operate on different parts of the same real-world farm. Each tenant maintains its own site representation and its own project/site/area relationships. A lease or other land-use instrument supports the lessee's use rights. Cross-tenant records are not joined through shared mutable site IDs or foreign keys. A governed projection/package may disclose selected land-use or overlap information where authorised.

A site may host many projects, including projects owned by different enterprises within the same tenant. A project belongs to its recorded owner context; physical co-location does not merge projects or tenants.

## 6. Land-use authority and overlap

Land ownership, possession, lease, licence, customary allocation, consent and project ownership are separate attributes. Each project-site/area association records the asserted authority type, evidence, grantor/holder, scope, effective period, restrictions, verification level and review status. Spatial overlap is a review condition, not an automatic prohibition. The system must detect and route possible conflicts; it must not adjudicate land title or infer legal rights from geometry alone.

Expired, revoked or disputed authority blocks new activation/use to the extent required by the approved policy. Historical activities and evidence remain historically attributable.

## 7. Temporal and historical rules

Project-site and project-area associations are effective-dated. Ending an association does not erase it or rewrite historic activity. Activity records preserve occurred time and recorded time. A change in site geometry or parcel subdivision creates a new version or successor representation with lineage; historic associations resolve to the version that was in force at the relevant time.

## 8. Persistence and integrity expectations

The SDD target model requires tenant-scoped `Site`, `SiteArea`, `Project`, `ProjectSite`, `ProjectSiteArea`, `ProjectAssignment`, `Activity`, `ActivityLocation`, `ActivityParticipant`, `SharedAllocation` and `SharedAllocationLine` concepts (physical table names may follow the approved naming convention). Enforce:

- tenant equality for all tenant-local foreign-key relationships;
- uniqueness of active association identity within its tenant and effective interval;
- non-overlapping effective intervals where the business rule requires exclusive authority;
- valid project ownership context;
- no cross-tenant foreign key to another tenant's site/project/member;
- activity context XOR: one project context or one explicit shared-allocation root;
- allocation-line sums reconcile to the declared source quantity/value within approved precision/tolerance;
- immutable history for material association and allocation changes.

Exact spatial reference system, geometry precision, topology rules, overlap tolerances and geospatial provider remain technical/configuration decisions, not assumed numeric constants.

## 9. Pilot application

The pilot must use the same many-to-many model. The operational pilot may begin with a small number of farms/sites and one value chain, but the schema and workflows must not impose a permanent one-site-per-project rule. Pilot KPI scope is not a justification to weaken the product model.

## 10. Acceptance coverage

Primary scenarios: AT-004–013, AT-030–033, AT-059–062, AT-078–079. Primary QA cards: C01, C02, C05 and C06; C03/F01 support assignment and finance tests. The exact scenario-to-card ownership remains as recorded in PRS §13–14.

## 11. Explicit unresolved items

- Minimum land eligibility subject (member/person, enterprise, cooperative or project) and whether area aggregates across sites remain open. The default configuration is 5 ha, configurable up/down; do not enforce until the owner closes the eligibility basis.
- Evidence sufficiency for each land-use authority type requires legal/operational approval.
- Spatial accuracy and overlap review tolerances require geospatial and operations approval.

**Authority rule:** This supplement elaborates BRD §§5–6, PRS §§4–6 and SDD §§4.2, 7.2 and 9. Conflicts are resolved in favour of the core documents.
