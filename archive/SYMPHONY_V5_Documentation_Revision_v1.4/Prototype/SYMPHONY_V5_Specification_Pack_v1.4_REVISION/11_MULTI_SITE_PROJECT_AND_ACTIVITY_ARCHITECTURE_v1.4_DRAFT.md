# Multi-Site Project and Activity Architecture — v1.4 DRAFT
**Authority:** subordinate to SDD.
## Conceptual entities
Project; Site; Plot/ActivityArea; ProjectGeography (association); Activity; ActivityLocationAllocation; MemberParticipation; Contribution/Attribution; LandUseAuthority; AuthorityEvidence. Avoid embedding geography as singular project FK.
## Cardinalities
Project↔Site many-to-many; Site→Plot one-to-many (support relevant exceptions via explicit relationships); Project→Activity one-to-many or many-to-many only if domain-approved; Activity↔Location many-to-many; Activity↔Member many-to-many. Member can join multiple projects/activities/locations. Physical land may be shared by projects, subject to distinct and valid authority.
## Attribution
Record member, project, activity, location, temporal interval, contribution type, units/quantity where applicable, provenance and evidence. Distinguish project ownership from land ownership/tenure/access/use.
## Validation
Spatial overlaps are signals requiring authority/compatibility evaluation, not blanket rejection. Enforce active authority, temporal compatibility, project/activity allocations, and attribution integrity. Maintain audit history for boundary changes.
## Acceptance
Noncontiguous sites represented; several plots per site; shared land projects supported with independent authority; activity allocated across locations; multi-member participation; contribution traceable by dimensions; no assumption project owner owns land. GIS precision, geometry type and conflict policy are open for approval.