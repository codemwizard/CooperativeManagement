# WP3.4 OpenBao deletion failure regression — 2026-11-26

On accepted candidate `e8795a07d1b75c46925d6af48167212341e235ea`, the focused provider test `does not treat a tombstone as successful destruction when the original Transit key still exists` was exercised against a temporary known-bad version of the deletion catch condition.

- **Red:** the condition accepted the destruction tombstone without verifying that the original Transit key was absent. The targeted test failed because `deleteKey()` resolved instead of rejecting; see `red-regression-test.log` (exit 1, expected).
- **Green:** restored the candidate implementation, which checks both the tombstone and original key absence. The same file passed all three tests; see `green-regression-test.log` (exit 0).
- The temporary source mutation was reverted. The committed provider source matches accepted implementation commit `b145ed74b608f5a4d5b32838fa4c95be87447c62`; `git diff -- packages/domain/src/privacy/openbao-retention-key-provider.ts` is empty.

This red/green record proves the regression assertion detects the false-success failure mode. It does not replace the clean-candidate full suite and live BDD evidence.
