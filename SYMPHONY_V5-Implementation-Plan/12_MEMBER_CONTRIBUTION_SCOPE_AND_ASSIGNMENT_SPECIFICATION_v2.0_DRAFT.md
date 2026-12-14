# 12 — Member Contribution Scope and Assignment Specification

**Document ID:** SYMPHONY-SCP-ARCH-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Purpose

Defines how cooperative membership, project assignment, contribution scope, activity participation and member contribution remain distinct. Membership alone grants no project access or project ownership.

## 2. Canonical design source

## 4.3 Project assignment and contribution scope

`project_assignments` establishes a participant's relationship to a project. It does not by itself grant unrestricted write access. `contribution_scope_versions` defines permitted activity classes, record types, operations, locations/areas, effective period, agreement basis, restrictions, input acknowledgement requirements and approving authority.

An activated scope version is immutable. A change creates a new version with actor, approver, reason and effective time. Every command records assignment ID/version and scope version used. Scope does not grant project ownership, administration, project creation, assignment management, scope modification, company signing authority or guarantee authority unless a separate authority record explicitly grants that capability.

Revocation blocks new server-side actions immediately. Offline commands are re-authorised at synchronisation against the current assignment and scope. A command queued while a scope was active is quarantined/rejected if that scope has been revoked/expired before sync. Historical commands retain the scope version that authorised them at the time of capture; no historical audit is rewritten.

## 3. Authorisation dimensions

### SDD §8.1 Policy evaluation

Every command/query evaluates authenticated actor, tenant, legal/enterprise capacity, resource owner, project, assignment, contribution-scope version, purpose, data class, agreement/lawful basis, time and action. Deny by default. The tenant_id is derived from authenticated server context; a client-supplied tenant_id is never an authority source.

### SDD §8.2 Project and contribution-scope dimensions

Project access is determined by owner context, role, assignment, scope version, site/area association, purpose and action. A member assignment does not grant all project rights. Scope dimensions include project, activity class, record type, operation, location/area, effective period, agreement basis and restrictions. Scope is immutable once activated; changes create a new version. Every write records the exact assignment/scope versions.



## 4. Required records and state transitions

`project_assignments` link a member/participant to a project with role, effective period and status. `contribution_scope_versions` hold typed scope versions covering project, activity class, record type, operation, location/area, effective period, agreement basis and restrictions. An activated scope version is immutable; change creates a new version. Revocation prevents new actions and offline commands are re-authorised at sync.

Each accepted write records the assignment and exact scope version used. Assignment termination and scope revocation are separate events. A member may hold multiple assignments across projects; each is evaluated independently.



## 4.1 Person, contribution and shared-allocation records

The assignment/scope model is tenant-local and links the following records without conflating their authority:

- `person_identities` and `member_profiles` identify the natural person and cooperative operating profile; a person/member identity is not itself a project assignment.
- `project_assignments` link a member/participant to a project with role, effective period, status, assigning authority and history.
- `contribution_scope_versions` define immutable, effective-dated scope versions and their approver, reason and source agreement/policy references.
- `activities`, `activity_locations` and `activity_participants` attribute each activity to its project/site/area, participants and relevant assignment/scope versions.
- `member_contributions` record an individual's contribution and attribution; the contribution is not inferred solely from membership or presence.
- `shared_allocations` and `shared_allocation_lines` record an approved shared cost/resource allocation, its basis, participants/projects, amounts or units where applicable, version, approver and evidence links.

A change to an activated assignment or scope is recorded as a new version/event with effective time and reason. Every material attribution or allocation records the exact assignment/scope version and supporting evidence used. Shared allocation does not transfer project ownership or create a cross-tenant relationship. The project owner remains the owner recorded by the project model; a participant's contribution or allocation does not make that participant a project owner.

## 5. Command/API families

`/projects/{id}/assignments/*`, `/contribution-scopes/*`, `/activities/*`, plus activity participant/location and member contribution commands. Server-side policy evaluation is mandatory; UI hiding is not authorisation.

## 6. Acceptance coverage

Primary QA card C03; supporting C06 and R01. Relevant ATs include AT-005, AT-008, AT-025, AT-026, AT-034, AT-035 and AT-062. NAT-005 and NAT-006 apply to offline re-authorisation/conflict behaviour.

## 7. Non-goals and gates

This specification does not infer cooperative guarantee authority from membership, assignment or contribution. PB-07 remains open for any live guarantee instrument. PB-03 remains open for privacy/data-subject policy details.


## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Generated or revised from the supplied v2.0 baseline; static review only unless an executed check is explicitly recorded. No formal owner approval is implied.
