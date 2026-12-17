Blocker Rules:
Blocker rules and the current stop points:
- Implementation gaps (missing routes, domain behavior, persistence, authorization, or failing acceptance) are our work to fix. They are not external blockers.
- Pending approvals or professional decisions (legal, privacy, security, commercial, operational, or quantitative thresholds) normally do not stop authorized synthetic development. We use configurable/provisional states, record the unresolved decision, and keep any dependent live activation gated.
- External/provider agreements allow simulated workflows and fixtures, but no fabricated partner commitment or live integration.
- A real blocker is narrower: work that would require an unauthorized legal/policy choice, unsafe or invalid behavior, an unavailable required dependency, or crossing a live-use boundary that remains gated. The block should apply only to the affected function/WP/release scope; unrelated safe implementation continues.
- Verification questions are for genuine contradictions or missing behavior rules that cannot be represented safely as configurable/provisional. A fixture gap by itself is not a blocker; I should create a realistic synthetic fixture.

Example:
For WP-V5-01, the current stopper is principally an implementation and acceptance-harness gap: the BDD setup registers only cooperative membership enrollment, while the failed scenarios call onboarding, claims, enterprise relationship, governance, delegation, bank verification, and project/member endpoints. Also, the contract runner currently sends one generic payload and expects static response shapes, so registering paths alone would not be a valid fix. I’ll replace that with scenario-specific synthetic fixtures and real domain/API behavior, then run the acceptance and persistence/security gates. The 404s are not a reason to stop.

I’ll preserve the live boundaries: no real personal/financial/legal data, no claim that synthetic identity or bank checks are verified, no legal sufficiency assertion, and no implicit provider or partner commitment.