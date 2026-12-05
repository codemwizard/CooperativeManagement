# REM-WP3.1 current-candidate revalidation

- `wp3.1-runner-red.log` / `wp3.1-runner-green.log`: test-first correction for candidate-specific evidence output and package-entry Cucumber resolution.
- `wp3.1-profile-red.log` / `wp3.1-profile-green.log`: test-first removal of duplicate simulated consent steps from the WP3.1 profile.
- `wp3.1-runner-typecheck.log`, `wp3.1-api-regression.log`, `wp3.1-architecture.log`, `wp3.1-trace.log`, `wp3.1-contracts.log`, and `wp3.1-runner-final.log`: relevant revalidation outputs.
- Candidate-scoped BDD directories preserve failed and passing runs without replacing historical WP3.1 output. The passing run against `a052bc0…` began dirty and is diagnostic only; a clean-start pass is required after committing this evidence.
