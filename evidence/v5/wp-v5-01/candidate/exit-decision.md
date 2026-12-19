# WP-V5-01 Exit Decision Record

- **Work package:** WP-V5-01 — Person, membership and legal-form identity
- **Evidence manifest candidate SHA:** `cb8187c5fac267f69f7aa2fce35408f8ab3682dc`
- **Hosted CI verified SHA:** `7e1608c4f2f3f9bf380548087b2816fcd3cae254`
- **Branch HEAD:** `c85ec99f95826a8dfdb1bb51934168eacfe71aec` (`codex/phase2/wp-v5-01-person-membership-legal-form-identity`)
- **Review record referenced:** [review-record.md](../review/review-record.md) (`ACCEPTED`)
- **Evidence manifest referenced:** [exit-evidence-manifest.json](../manifest/exit-evidence-manifest.json)
- **Hosted CI evidence referenced:** `CI-Results/CI-Phase2-Errors/WP-V5-01_Closeout-PASS/`
- **Decision:** `ACCEPTED` (Development Exit)
- **Decision date:** 2026-12-19
- **Authorizing authority:** **Mwiza** (Owner / Delegated Exit Authority)

---

## 1. Requirement and Scenario Coverage

- **Primary requirements:** `FR-ID-001` through `FR-ID-019`, `FR-ONB-001` through `FR-ONB-006` — implemented across domain, API, and PostgreSQL persistence (`migrations/0050`–`0061` with forced tenant RLS and append-only history).
- **Primary acceptance scenarios:** All **21/21** primary WP-V5-01 scenarios (`AT-001`, `AT-002`, `AT-003`, `AT-005`, `AT-008`, `AT-014`, `AT-015`, `AT-021`, `AT-023`, `AT-025`, `AT-027`, `AT-028`, `AT-029`, `AT-047`, `AT-049`, `AT-050`, `AT-056`, `AT-057`, `AT-058`, `AT-062`, `AT-081`) passed (**126/126** steps, 0 failed, 0 skipped) both locally and in hosted CI (`7e1608c4f2f3f9bf380548087b2816fcd3cae254`).
- **Supporting scenario boundary:** `AT-044` remains supporting coverage owned by `WP-V5-05` and is not claimed as closed by `WP-V5-01`.

---

## 2. Open Decisions and Activation Limitations

1. **Live bank-verification integration (`FR-ONB-001`–`FR-ONB-006` live path):** The production `BankAccountVerificationSource` adapter remains deliberately unconfigured in `apps/api/src/main.ts` and fails closed (`503 BANK_VERIFICATION_SOURCE_UNAVAILABLE`). Synthetic verification is accepted for development exit; live activation requires an authorized provider agreement, credentials, and environment configuration.
2. **Evidence retention:** Development exit accepts the retained hosted CI artifacts in `CI-Results/CI-Phase2-Errors/WP-V5-01_Closeout-PASS/` together with the SHA-256 verified SeaweedFS candidate bundle (`cb8187c5fac267f69f7aa2fce35408f8ab3682dc`). Production/UAT durable retention and external reviewer credentials remain separate release/operations gates.
3. **Specification and release approvals:** Formal BRD/PRS/SDD v2.0 sign-off, QA/UAT, pilot, and production release approvals remain outside this development-exit decision under `SYMPHONY-AUTH-OVERRIDE-001`.

---

## 3. Next Serial Work Package Dependency

- **Predecessor clearance:** `WP-V5-01` development exit is **ACCEPTED**.
- **Next eligible work package:** **WP-V5-02 — Sites, land authority and project geography** is cleared to begin its scope reconciliation, expected-red start gate (`V5-WP-START`), and implementation in serial order.

---

**Signed:** Mwiza  
**Role:** Owner / Exit Decision Authority  
**Date:** 2026-12-19
