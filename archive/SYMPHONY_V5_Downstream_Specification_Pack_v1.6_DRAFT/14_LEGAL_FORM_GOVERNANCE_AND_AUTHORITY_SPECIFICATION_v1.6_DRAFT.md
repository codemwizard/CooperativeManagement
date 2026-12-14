# 14 — Legal-Form Governance and Authority Specification

**Document ID:** SYMPHONY-LEGAL-GOV-ARCH-001  
**Version:** 1.6 DRAFT  
**Date:** 13 December 2026  
**Authority:** BRD v1.6 → PRS v1.6 → SDD v1.6.  
**Status:** Controlled design draft; Zambian legal review and organisation-specific constituting-document validation remain mandatory.

## 1. Purpose

This document defines how Symphony reuses common governance workflow infrastructure while preserving legal-form-specific authority, role names, decision rules and evidence. Cooperative legal semantics must not be applied to companies, NGOs, non-profits, SPVs or other organisations merely because they share workflow software.

## 2. Separate dimensions

The system must separately represent:

- natural person identity;
- enterprise/business profile;
- legal form and legal-person status;
- registration/constituting authority and registration number;
- actor category (member, director, officer, shareholder, secretary, trustee, beneficiary, agent, verifier, etc.);
- ownership/control/beneficial ownership relationships where applicable;
- tenant/workspace boundary;
- authority/mandate and scope;
- project ownership and project-specific delegation.

A tenant is a platform security boundary, not proof of legal personality. A registered business name/sole-proprietor profile can have a separate Symphony tenant/workspace while remaining legally tied to its natural-person proprietor. A registered limited company has its own legal personality. Other organisations must be classified according to their actual constituting law and legal documentation; do not assume every NGO/non-profit/SPV is a company or a body corporate.

## 3. Supported onboarding branches

| Applicant/profile | Identity and evidence baseline | Governance/authority evidence |
|---|---|---|
| Natural person / cooperative member operating profile | NRC/passport or accepted identity evidence; membership/relationship evidence as applicable. | Cooperative membership approval and role delegation under cooperative rules. The default member operating profile is not a registered enterprise. |
| PACRA-registered business name / sole proprietor | Proprietor's natural-person identity plus PACRA business-name registration evidence and verified proprietor relationship. | Proprietor is the legal person; delegated user authority is recorded separately. Do not label the business name a body corporate. |
| Limited company | Company registration evidence and registration number; director/secretary/representative identity. | Company-specific director, secretary, shareholder/beneficial owner, board resolution, delegated authority and signing mandate as applicable. |
| Cooperative | Cooperative registration/constituting documents and authorised representative evidence. | Cooperative-specific board/committee/member meeting, officer roles, resolutions, mandate and approval thresholds. |
| NGO/non-profit/association | Constituting instrument and registration route under the law applicable to that organisation; legal status verified rather than inferred from label. | Trustees/board/office-bearer roles and resolutions as established by constituting law/documents. |
| SPV or other organisation | Registration/incorporation or constituting evidence appropriate to its legal form. | Entity-specific governance, ownership, directors/trustees/managers, delegated authority and signing rules. |

## 4. Common workflow engine, separate legal adapters

Common reusable mechanics may include meeting scheduling, agenda capture, attendance, document attachment, resolution drafting, approval routing, versioned policy extraction, delegation records, signature requests, evidence provenance and audit trails.

Each legal-form adapter must supply its own:

- canonical role vocabulary and eligibility rules;
- quorum, notice, voting and approval rules where applicable;
- decision/resolution types and required supporting evidence;
- authority delegation and signing rules;
- term/appointment/cessation rules;
- conflict-of-interest and related-party declarations;
- reserved matters and approval thresholds;
- validity period and revocation process.

A cooperative chairperson role must not automatically map to a company director role. Cooperative member voting rights must not be assumed to be shareholder rights. A board resolution and a cooperative general meeting resolution are distinct evidence and authority types.

## 5. Company governance minimum model

For a company, support separate records for company, directors, company secretary where applicable, shareholders, beneficial owners where required, board/committee, meeting, notice, agenda item, resolution, delegated authority, signing mandate, conflict declaration and approval matrix. A person may hold multiple roles, but each role has its own appointment/cessation evidence and authority scope.

A company authority decision must identify the company, decision-making body, resolution/mandate, relevant legal/constitutional provision or internal instrument, effective date, expiry/revocation, signatories and limits. A user account or director label alone does not prove that a particular transaction is authorised.

## 6. Cooperative governance minimum model

Cooperative governance uses the cooperative's registration/constitution, by-laws, member meeting/board/committee records and applicable cooperative law. Member enrolment and project assignment are separate from governance office. A cooperative's authority over its own projects and records is limited by law, its governing documents, agreements and applicable privacy obligations.

## 7. Audio, minutes and policy extraction

Meeting audio capture may occur offline. Original audio is preserved. Transcription, translation and extraction processing is server-side after upload. Nyanja and Chewa are required language capabilities; English may be used as a working translation. Provider selection, data residency, accuracy threshold and operational service commitments remain open. Human review and approval are required before a transcript, extracted policy or proposed resolution has formal effect. Automated extraction cannot create or amend legal authority by itself.

## 8. Authority and project workflows

Project creation, project ownership, project administration, funding acceptance, borrowing, guarantee authority, collateral, payment approval and legal signing authority are separate capabilities. A project may be owned by a cooperative while activities occur on member farms; a member's assignment does not make the member an owner or guarantor. A guarantee workflow can be developed using simulated/configurable inputs while legal instruments and live transactions remain gated.

## 9. Evidence and audit requirements

Authority evidence is versioned and linked to the exact actor, organisation, scope, decision, project/transaction and time. Revocation or expiry prevents future use but does not rewrite historical decisions. Retain the underlying resolution/mandate or a controlled reference to the source of record, subject to lawful retention and disclosure rules.

## 10. Acceptance coverage

Primary scenarios: AT-003, AT-021, AT-027, AT-044–050, AT-058, AT-067–069, AT-080–081; NAT-013. Primary QA cards: B02 and G01; B01/F01/E01 support where mapped in PRS.

## 11. Open legal and policy gates

- Current statutory and regulatory requirements for each legal form and registration route.
- Organisation-specific constituting documents and authority verification.
- Beneficial ownership and representative verification requirements.
- Company and cooperative quorum, notice, voting and reserved-matter configuration.
- Electronic signature, execution and evidentiary requirements for each instrument.
- Audio/transcription provider, data residency, accuracy and retention approval.

**Authority rule:** This supplement elaborates BRD §§4–8, PRS §§3–5 and SDD §§4.1, 4.5, 10 and 11. Core documents govern in case of conflict.
