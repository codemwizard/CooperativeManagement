# REM-WP6.2 red/green execution record

**Implementation candidate:** `0ad3cac33c030bb180c8ca1848bc8ab13140517d`

Focused tests were added before their corresponding route, client/UI, and demo-status implementation changes. The red checks below were observed during this branch's implementation session; this ledger retains the failure signal, while the final passing command output is preserved in the adjacent `test-*.log` files and `cucumber-report.json`.

| Acceptance added first | Observed red signal | Green result |
| --- | --- | --- |
| Authenticated demo reset route tests | Route module unresolved before the route implementation existed. | API policy/route/real PostgreSQL suites: 13/13 passed. |
| DemoPanel confirmation and denial tests | Confirmation wording was absent and failed API reset status was not announced. | Workspace component and client suites: 6/6 passed. |
| Same-origin demo reset client tests | `readDemoResetAvailability` / reset client export absent before client implementation. | Client cases pass as part of workspace 6/6. |
| Demo acceptance contract | No WP6.2 runner scripts, no `/demo` proxy, and mapped scenarios retained `@wip`. | Contract suite: 4/4 passed; feature sync passed. |
| Server-authorized availability tests | Availability function/route absent; denial test showed the control should not be exposed to another actor. | API route suite passes and browser mounts the panel only after server availability success. |
| Browser axe scan of confirmed demo controls | `color-contrast` serious violation: white text on `#e53e3e` at the DEMO badge and confirmation button measured 4.12:1 (4.5:1 required). | Badge and confirm button changed to `#c53030`; both mapped BDDs pass, including scoped axe scan. |

The panel confirmation test asserts no reset request before confirmation and exactly one successful request after confirmation. The PostgreSQL integration uses a persisted authenticated session and verifies unchanged outside-tenant state and unchanged state after wrong-actor and wrong-marker denials.
