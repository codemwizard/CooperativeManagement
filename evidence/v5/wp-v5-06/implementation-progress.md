# WP-V5-06 local implementation progress

**Status:** `IN_PROGRESS` under the Product Owner process exception in [process-exception.md](process-exception.md).
**Branch:** `feature/phase2/wp-v5-06-start-gate-prep`.
**Start gate:** `V5-WP-START` remains **NOT_PASSED**. No hosted result or durable evidence pointer is claimed.

## Implemented locally

- **AT-013:** two cooperative-owned projects retain a shared site association while funding arrangements, versioned budgets, linked obligations and cashbook-backed cost actuals remain project-specific. The AT-013 scenario passed against the actual Fastify API and isolated PostgreSQL test database.
- **AT-048:** versioned, tenant-scoped requirement catalogue entries preserve statutory, lender, buyer and sponsor source/authority metadata, effective dates, categories and status. Applicability evaluations retain distinct outcomes by legal form and explicitly remain pending legal validation; no legal certification route or compliance claim is exposed. The AT-048 scenario passed against the actual Fastify API and isolated PostgreSQL test database using synthetic pilot data only.
- **AT-072:** tenant-scoped buyer profiles, versioned product specifications, indicative and binding sales orders, project/lot references, partial delivery acceptance/rejection, invoices and reported payment evidence are separate append-only records and events. Delivery totals reconcile and cannot exceed the binding order quantity. Payment references do not assert settlement. The AT-072 scenario passed against the actual Fastify API and isolated PostgreSQL test database using synthetic data only; lot references remain textual until a canonical lot table is implemented.
- **AT-073:** separate tenant-scoped supplier and financier profiles, supplier assessment and quotation, purchase with separately identified supplier/financier terms, and ordered delivery, installation, commissioning and service events are append-only and emit distinct events. Commissioning requires an evidence reference. Supplier records do not create buyer/off-taker authority or lender authority. The AT-073 scenario passed against the actual Fastify API and isolated PostgreSQL test database using synthetic data only.
- **AT-076:** append-only business-plan versions preserve typed yield, price, cost, timing and loss assumptions. Reproducible sensitivity runs store their inputs, effective assumptions, formula version and output; plan-cost variance links to exact project actual IDs. No lender decision is inferred. The AT-076 scenario passed against the actual Fastify API and isolated PostgreSQL test database using synthetic data only.
- **AT-051:** tenant-scoped purchase orders and lines, discrepant goods receipts and lines, supplier invoices, separate record identities, append-only domain events, and transactional outbox messages. The AT-051 scenario passed against the actual Fastify API and isolated PostgreSQL test database.
- **AT-052:** tenant-scoped asset register and append-only commissioning lifecycle events. Owner, custodian, project, location and commissioning evidence remain separate. Commissioning without evidence is rejected. The AT-052 scenario passed against the actual API and isolated PostgreSQL test database.
- **AT-053:** tenant-scoped cashbook accounts, source entries, balanced transfer pairs, append-only reversal and adjustment records, and reconciliation snapshots computed from the ledger using decimal minor units. Duplicate reversals are rejected, and transfer legs cannot be individually reversed. The AT-053 scenario passed against the actual API and isolated PostgreSQL test database.
- Migrations `0105_wp_v5_06_procurement_lifecycle.sql` through `0114_wp_v5_06_business_plan_sensitivity.sql` were applied to the isolated `_test` database. Actor, funding, budget, actual, cashbook, sales and business-plan project references are constrained to matching tenant/project keys.

## Remaining WP scope

AT-077 remains `NOT_IMPLEMENTED`. AT-089/090 remain deferred outside pilot acceptance. No WP exit or closeout decision is claimed.

## Evidence limitation

The Cucumber results described here are local implementation diagnostics. They are not durable candidate-bound evidence, hosted CI evidence, independent review, or acceptance evidence. After the evidence store has writable capacity, run the candidate-bound WP06 verification and hosted evidence path, retrieve and hash-verify the results, and complete independent review and the Product Owner exit decision before closeout.
