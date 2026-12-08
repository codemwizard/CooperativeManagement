# BDD-AUD-004 pre-implementation red run

These are the raw Cucumber text and JSON outputs retained before the AUD-004 implementation was added. The JSON records the scenario tagged `@wip`, with five undefined steps and the earlier scenario wording about a member register at version 5 and two officers submitting edits.

The red run establishes that the earlier acceptance wording had no executable step definitions. It is not a red run of the later supported-command/takeover feature wording. The raw files do not contain the command invocation or a source commit SHA, so neither is asserted here. The mapped green run for the implemented wording is retained separately under the WP1.7 candidate evidence.

SHA-256 by byte representation:

- `aud004-pre-implementation.raw.log`: canonical Git/Linux LF bytes `2a7d906d30eec4ea6fbf22dec6668dfa77447d8d81a3b724da7268f6c30e4311`; Windows CRLF working-tree bytes `a31e9dfc06ece2ee18e55ec102736bdec8fec317347917cfb1a47e6cc4ab5e38`.
- `aud004-pre-implementation.cucumber.json`: canonical Git/Linux LF bytes `e24d5579a7d3526ca5fc08bd39fd34a6e0ae89f769d19899f5727e1239706f62`; Windows CRLF working-tree bytes `71ab1378dc6051b0fdaf4ed839fe6ac4c6329a4a73f821b2910a314c3601cd1a`.

Git normalizes these text files to LF in hosted Linux CI; Windows checks the CRLF working-tree representation. Both hashes refer to the same tracked file content with different line-ending bytes.
