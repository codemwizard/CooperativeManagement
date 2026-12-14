# 14 — Legal Form Governance and Authority Specification

**Document ID:** SYMPHONY-GOV-ARCH-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Purpose

Defines legal-form-specific governance and authority records. Reusable workflow mechanics must not collapse cooperative office authority, company board authority, beneficial ownership, delegation and signing mandates into one generic role model.

## 2. Domain model

### SDD §4.5 Legal-form-specific governance

A common workflow engine may provide meetings, agenda, quorum calculation hooks, resolutions, approvals, delegations and audit history. The authority model is selected by legal-form profile. Cooperative offices, member mandates and by-law rules are not reused as company legal authority. Company profiles record directors, secretary, shareholders/beneficial owners, board resolutions, delegation instruments, signing limits and effective dates. Other legal forms use their own governing instruments and authority sources.

## 3. Required persistence records

The target design includes `governance_profiles` and immutable `policy_versions` for tenant-local governance rules and activated policies. Company-specific records include `CompanyOfficer.Record`, `BoardResolution.Record`, `AuthorityDelegation.Record` and `SigningMandate.Record`, backed by `company_governance_profiles`, `company_office_holders`, `ownership_interests`, `board_resolutions`, `authority_delegations` and `signing_mandates`. These records must retain source evidence, authority basis, scope, effective period, version and revocation/supersession state.

## 4. Cooperative governance

Cooperative offices, committees, quorum, appointment/termination, meeting decisions and authority are governed by the cooperative's by-laws and applicable law. The system records the adopted governance profile and policy version; it must not silently infer offices or authority from generic user roles. A committee or officer can act only within the recorded mandate and effective period.

## 5. Company governance

Company directors, secretary, shareholders/beneficial owners and signatories are separate persons/capacities. A board resolution records quorum/mandate, version, effective date and source evidence. Delegation records grantor mandate, delegate, scope/limits, effective period and revocation. Signing mandates specify signatories, amount/subject limits, source resolution and effective period. Company authority cannot be inferred from cooperative chairperson/treasurer/secretary roles.

## 6. Policy activation

`Policy.Activate` is an explicit authorised command. It requires an approved policy version, valid authority/approver, scope, precedence and effective time. AI-extracted candidate decisions remain draft until human governance approval. Activation is distinct from publication and cannot be invoked by AI alone.

## 7. Command and route contracts

Commands include `CompanyOfficer.Record`, `BoardResolution.Record`, `AuthorityDelegation.Record`, `SigningMandate.Record`, meeting/audio review, `Decision.Approve` and `Policy.Activate`. Canonical route families include `/company-authority/*`, `/enterprise-profiles/{id}/governance/*`, `/governance/*`, `/audio-jobs/*` and `/policies/{id}/activate`.

## 8. Acceptance coverage

Primary QA cards B02 and G01; supporting A01/R01 where traceability and security apply. AT-003, AT-021, AT-044–050, AT-067–069, AT-080–081 and NAT-013 apply as mapped in PRS.

## 9. Open gates

PB-08 legal-form requirements and competent-registry validation; PB-03 privacy/retention and audio data handling; PB-04 audio provider/residency/accuracy; PB-07 cooperative guarantee instrument/authority. This specification is not legal advice or legal validation.


## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Generated or revised from the supplied v2.0 baseline; static review only unless an executed check is explicitly recorded. No formal owner approval is implied.
