# Pre-commit WP3.4 diagnostic runs — 2026-11-26

These reports were generated against dirty pre-implementation HEAD `bc34177ac9fbdff963350644b0ca7519f0c7caad`. They are retained as historical diagnostics only and are not WP3.4 acceptance evidence.

- The WP3.4 profile passed BDD-PRV-007 (1 scenario, 10 steps) twice while the tree was dirty.
- The WP3.1 and WP3.2 privacy profiles passed their mapped scenarios on that same dirty tree.
- An initial aggregate Phase 1 BDD run exposed duplicate privacy step definitions. The runner/profile correction was committed with implementation checkpoint `b145ed74b608f5a4d5b32838fa4c95be87447c62`.
- The corrected aggregate Phase 1 BDD run removed those ambiguities and ran all three live privacy profiles successfully, but the overall command remained red because WP1.6 could not assume `symphony_outbox_writer`, WP5.5/WP6.1 lacked required OpenBao environment configuration, and one WP6.1 scenario remained undefined. Those are separate Phase 1 gate blockers, not WP3.4 test failures.

Clean-candidate acceptance runs and canonical WP3.4 evidence must be recorded separately.
