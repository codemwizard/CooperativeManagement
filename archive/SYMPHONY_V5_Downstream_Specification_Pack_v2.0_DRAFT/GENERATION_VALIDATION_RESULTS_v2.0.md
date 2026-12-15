# Generation Validation Results — v2.0

- Exact source archive SHA-256: `ad7935dd05d059a3f14deeeb4f6349611cfc59488b1080a9bed93ae255614d50`
- SDD §2.1 cited archive SHA-256: `e655f0def476478aa139dc75132faee441d10cb778899d79ce98ebe5d927025f` (does not match the supplied archive; see baseline discrepancy).
- Core source documents copied byte-identically: 6
- Downstream Markdown documents: 16
- NFR CSV companion: 1
- Implementation control documents: 7
- Work-package cards: 9
- Gherkin feature files: 17
- AT scenarios: 83; each appears exactly once in its PRS-assigned card: PASS
- NAT procedures: 16; each appears exactly once in its PRS-assigned card: PASS
- Total Gherkin scenarios: 99
- FR-PRJ-009 tags: 4 PRS-specified scenarios present; FR-PRJ-010 tags: 7 PRS-specified scenarios present (9 distinct scenarios across both): PASS
- Master traceability records: 178 (148 PRS requirement rows)
- NFR schedule rows: 16; each linked to one NAT: PASS
- Work-package allocation checks: FR-CMP, FR-EXT split and DOM-010 WP00/WP02 relationship: PASS
- Gherkin structural checks: Feature/Scenario/tag/step ordering: PASS
- Core source copy integrity: PASS
- Deprecated ADR alias check in downstream outputs: PASS
- Archive identity and `.env`/`.env.local` hygiene observations recorded: PASS

**Validation boundary:** Static document and Gherkin-structure checks only. No Cucumber step definitions were executed; no Cucumber run is claimed. No migration replay, live database, API, browser, performance, legal, provider or external-partner tests were executed.
