import { importDecisionTrackerBaseline } from './v5-decision-tracker.mjs';

const result = importDecisionTrackerBaseline({ refresh: process.argv.includes('--rebuild') });
console.log(`Imported ${result.decision_count} canonical decision IDs; history hash chain has ${result.history.event_count} baseline events.`);
