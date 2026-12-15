import { validateDecisionTracker } from './v5-decision-tracker.mjs';

const result = validateDecisionTracker();
console.log(`PASS deferred decision tracker: ${result.decision_count} canonical IDs covered; ${result.history.event_count} hash-chained history events; source ${result.source_sha256}.`);
