# 12 — Member Contribution Scope and Assignment Specification

**Document ID:** SYMPHONY-SCP-ARCH-001  
**Version:** 1.6 DRAFT  
**Date:** 13 December 2026  
**Authority:** BRD v1.6 → PRS v1.6 → SDD v1.6.  
**Status:** Controlled downstream design draft; agreement templates, delegated authority and legal enforceability remain subject to review.

## 1. Purpose

This specification separates the fact that a person or enterprise participates in a project from the permissions and contribution obligations applicable to that participation. Membership, affiliation, assignment and contribution scope are not interchangeable.

## 2. Core distinctions

- **Membership:** a person's legal/organisational membership relationship with a cooperative. Membership alone grants no project access or control.
- **Affiliation:** a relationship between a member/enterprise and a cooperative or other organisation. It does not by itself create project ownership, guarantee liability or unrestricted data access.
- **Project assignment:** an authorised relationship linking a person/member/enterprise to a specific project for a stated role and period.
- **Contribution scope:** a versioned policy/contractual boundary defining the permitted actions, records, activities, locations and time period for that assignment.
- **Project authority:** ownership, administration, financial approval, guarantee authority and legal signing powers. These are separately granted under the applicable governance/legal-form model.

## 3. Assignment record

An assignment must identify tenant, project, assigned subject (tenant-local person/member/enterprise record), role, assigning authority, effective period, status, agreement/decision basis, purpose, created/approved actors, timestamps and termination reason. Assignment creation is an explicit command by an authorised project owner/administrator. It must not be created merely by enrolment, membership, site ownership, land use, funding or attendance.

A person may have multiple assignments across projects. Each assignment is independent. Ending one does not terminate another. The project remains owned by its recorded owner context.

## 4. Contribution scope definition

A scope version defines, at minimum:

| Dimension | Required definition |
|---|---|
| Project | The exact project to which the scope applies. |
| Assignment | The exact active assignment being scoped. |
| Activity classes | The operational activity categories permitted. |
| Record types | The specific record/evidence categories accessible or submittable. |
| Operations | Explicit verbs such as read, create, update, submit, acknowledge; deny by default otherwise. |
| Locations/areas | The site/area subset where the scope applies. |
| Effective period | Start, end/expiry and timezone semantics. |
| Agreement basis | Contract, resolution, grant, mandate or other authorised basis and its evidence reference. |
| Restrictions | Data classes, value/quantity limits, approval requirements, exclusions and conditions. |
| Acknowledgement | Whether input receipt/decision acknowledgement is required and by whom. |

Scope is not a role-name shortcut. The server evaluates all dimensions for every protected operation.

## 5. Versioning and lifecycle

Assignment lifecycle: `proposed → active → suspended → ended/revoked/expired`.

Scope lifecycle: `draft → approved → active → superseded/revoked/expired`.

Once active, a scope version is immutable. A change creates a new version with a new approver, actor, reason, effective time and agreement basis. Actions retain the assignment and scope version that authorised them. No retrospective edit may make an earlier unauthorised action appear authorised.

## 6. Revocation, expiry and offline synchronisation

Revocation takes effect for new server-side actions immediately after the authoritative transaction commits. Expiry is evaluated against the agreed time basis. Offline commands retain original command IDs, actor, occurred time and scope version observed at capture. At synchronisation, the server re-evaluates current assignment, scope, authority and policy. A command queued before revocation is not automatically accepted; it is accepted only if the policy explicitly permits a grace/occurred-time rule. Otherwise it is rejected or quarantined with a reason, without deleting the original submission.

## 7. Explicit non-grants

Assignment or contribution scope does not imply:

- project ownership or transfer of funding accountability;
- project creation, closure or administration;
- ability to create/modify another person's assignment or scope;
- cooperative officer, board, director or company-secretary authority;
- financial approval, borrowing, guarantee, collateral or signing authority;
- unrestricted access to member identity, household, financial or other project records;
- direct access to another tenant's application or database.

Any such authority must be independently established through the appropriate governance, mandate and policy mechanism.

## 8. Cooperative and independent enterprise contexts

For a cooperative-owned project, the cooperative creates the project and explicitly assigns members. Members contribute at their own farms but do not thereby own the cooperative project. A member may participate in multiple cooperative projects with different scopes.

A member operating profile inside the cooperative tenant may create a member-owned project where the BRD/PRS permit this. The cooperative's default observability of that member-owned project is not ownership or write authority. A registered independent enterprise enrolled as a separate tenant remains outside cooperative administration; any permitted information exchange follows Document 13.

## 9. Data and audit expectations

Persist assignment and scope versions as separate records. Each authorisation decision records actor, tenant, project, resource, action, purpose, assignment ID/version, scope ID/version, policy version, decision and reason. Audit logs must not expose protected identifiers unnecessarily. Revocation and expiry events are append-only and attributable.

## 10. Acceptance coverage

Primary scenarios: AT-005, AT-008, AT-025–026, AT-034–035, AT-057 and AT-062. Primary QA card: C03. Cross-tenant negative tests are supported by C04/X01 and security requirements SEC-ACC-001–008.

## 11. Open dependencies

- Approved assignment/agreement templates for cooperative and independent enterprise contexts.
- Final legal mapping of officer authority, delegated authority and any guarantee-related role.
- Policy decision for offline actions captured before but synchronised after scope revocation.

**Authority rule:** This supplement elaborates BRD §§5–6, PRS §§4, 8–9 and SDD §§4.3, 6, 8 and 9. Core documents control in case of conflict.
