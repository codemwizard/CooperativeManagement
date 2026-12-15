# Implementation/V5 — Developer Handoff README

**Document ID:** SYMPHONY-V5-IMPL-README-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Authority and purpose

This directory is the implementation handoff derived from BRD/PRS/SDD v2.0. It is a target work plan, not an implementation authorisation or proof of code completion. The SDD's serial sequence and exit gates control.

## 2. Start here

1. Read pack README and core BRD/PRS/SDD.
2. Read `REPOSITORY_BASELINE.md` and `TARGET_SOURCE_TREE.md`.
3. Read `IMPLEMENTATION_SEQUENCE.md`.
4. Take only the next eligible WP card in sequence.
5. Use the matching QA feature(s) and traceability matrix.
6. Record evidence before marking exit criteria accepted.

## 2.1 Execution governance

Follow the [V5 process and CI remediation plan](PROCESS_AND_CI_REMEDIATION_PLAN.md) for test-first implementation, phase-aware gate selection, candidate-bound evidence and independent review. Its adoption and owner-controlled evidence decisions remain pending; this link does not imply approval.

## 3. Execution rules

- One primary WP owns each requirement; dependencies do not create duplicate ownership.
- Serial order is WP-V5-00 through WP-V5-08; no parallel WP implementation.
- Use synthetic fixtures until relevant legal/privacy/commercial/provider gates are closed.
- Do not create migrations for V5 schema until the target contracts and WP-V5-00 foundations are accepted.
- Do not mark a scenario PASS without execution evidence.
- Do not treat `0048` same-tenant institutional read scope as V5 exchange.
- No live external disclosure, guarantee, audio provider or money movement is authorised by this pack.


## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Generated or revised from the supplied v2.0 baseline; static review only unless an executed check is explicitly recorded. No formal owner approval is implied.
