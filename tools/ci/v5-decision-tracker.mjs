import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync, appendFileSync } from 'node:fs';
import path from 'node:path';
import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';

export const DECISION_TRACKER_PATH = 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/DEFERRED_DECISION_AND_APPROVAL_TRACKER.yaml';
export const DECISION_VIEW_PATH = 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/DEFERRED_DECISION_AND_APPROVAL_TRACKER.md';
export const DECISION_COVERAGE_PATH = 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/decision-tracker-coverage.json';
export const DECISION_HISTORY_PATH = 'SYMPHONY_V5-Implementation-Plan/Implementation/V5/decision-tracker-history.jsonl';
export const CANONICAL_REGISTER_PATH = 'SYMPHONY_V5-Implementation-Plan/05_CONSOLIDATED_DECISION_REGISTER_v2.0_DRAFT.md';

const CANONICAL_ID = /^(?:Q-\d{2}|OD-\d{2}|ADR-V5-\d{3}|DEC-V5-\d{3}|PB-\d{2}|DEP-\d{2})$/;
const STATUS = new Set(['OPEN', 'DEFERRED_FOR_DEVELOPMENT', 'INTERIM_TREATMENT_ACTIVE', 'AWAITING_SPECIALIST', 'READY_FOR_DECISION', 'DECISION_REQUIRED_BEFORE_NEXT_WP', 'RELEASE_BLOCKED', 'APPROVED', 'REJECTED', 'SUPERSEDED', 'CLOSED']);
const STATUS_TRANSITIONS = {
  OPEN: ['DEFERRED_FOR_DEVELOPMENT', 'INTERIM_TREATMENT_ACTIVE', 'AWAITING_SPECIALIST', 'READY_FOR_DECISION', 'DECISION_REQUIRED_BEFORE_NEXT_WP', 'RELEASE_BLOCKED', 'APPROVED', 'REJECTED', 'SUPERSEDED', 'CLOSED'],
  DEFERRED_FOR_DEVELOPMENT: ['OPEN', 'INTERIM_TREATMENT_ACTIVE', 'AWAITING_SPECIALIST', 'READY_FOR_DECISION', 'DECISION_REQUIRED_BEFORE_NEXT_WP', 'RELEASE_BLOCKED', 'APPROVED', 'REJECTED', 'SUPERSEDED', 'CLOSED'],
  INTERIM_TREATMENT_ACTIVE: ['OPEN', 'AWAITING_SPECIALIST', 'READY_FOR_DECISION', 'DECISION_REQUIRED_BEFORE_NEXT_WP', 'RELEASE_BLOCKED', 'APPROVED', 'REJECTED', 'SUPERSEDED', 'CLOSED'],
  AWAITING_SPECIALIST: ['OPEN', 'READY_FOR_DECISION', 'DECISION_REQUIRED_BEFORE_NEXT_WP', 'RELEASE_BLOCKED', 'APPROVED', 'REJECTED', 'SUPERSEDED', 'CLOSED'],
  READY_FOR_DECISION: ['OPEN', 'AWAITING_SPECIALIST', 'DECISION_REQUIRED_BEFORE_NEXT_WP', 'RELEASE_BLOCKED', 'APPROVED', 'REJECTED', 'SUPERSEDED', 'CLOSED'],
  DECISION_REQUIRED_BEFORE_NEXT_WP: ['OPEN', 'AWAITING_SPECIALIST', 'READY_FOR_DECISION', 'RELEASE_BLOCKED', 'APPROVED', 'REJECTED', 'SUPERSEDED', 'CLOSED'],
  RELEASE_BLOCKED: ['OPEN', 'AWAITING_SPECIALIST', 'READY_FOR_DECISION', 'APPROVED', 'REJECTED', 'SUPERSEDED', 'CLOSED'],
  APPROVED: ['SUPERSEDED', 'RELEASE_BLOCKED'],
  REJECTED: ['OPEN', 'SUPERSEDED', 'RELEASE_BLOCKED'],
  SUPERSEDED: [],
  CLOSED: ['SUPERSEDED'],
};
const IMPLEMENTATION_STATE = new Set(['NOT_STARTED', 'NOT_ASSESSED', 'IMPLEMENTED_UNVERIFIED', 'TESTED', 'ACCEPTED']);
const ACTIVATION_STATE = new Set(['DISABLED', 'SYNTHETIC_ONLY', 'CONFIGURABLE_NOT_LIVE', 'LIVE_ENABLED']);

const digest = (value) => createHash('sha256').update(value).digest('hex');
const digestText = (value) => digest(String(value).replace(/\r\n/g, '\n'));
export function extractCanonicalDecisionEntries(source) {
  const ids = new Set(source.match(/\b(?:Q-\d{2}|OD-\d{2}|ADR-V5-\d{3}|DEC-V5-\d{3}|PB-\d{2}|DEP-\d{2})\b/g) ?? []);
  const lines = source.split(/\r?\n/);
  return [...ids].sort().map((sourceId) => {
    const exactTableRow = lines.find((item) => {
      if (!item.trimStart().startsWith('|')) return false;
      const firstCell = item.split('|')[1]?.trim() ?? '';
      return firstCell === sourceId || firstCell.startsWith(`${sourceId} —`) || firstCell.startsWith(`${sourceId} -`);
    });
    const line = exactTableRow
      ?? lines.find((item) => item.trimStart().startsWith(`**${sourceId}`))
      ?? lines.find((item) => item.includes(`\`${sourceId}\` is`))
      ?? '';
    const cells = line.split('|').map((cell) => cell.trim()).filter(Boolean);
    const tableEntry = Boolean(exactTableRow);
    return { source_id: sourceId, source_line: line.trim(), decision_or_approval_required: tableEntry ? (cells[1] ?? '') : line.replace(/^#+\s*/, '').trim(), source_disposition: tableEntry ? (cells[2] ?? '') : line.trim() };
  });
}

function classifySource(sourceId, disposition) {
  if (sourceId === 'PB-02' || /CLOSED/i.test(disposition)) return { status: 'CLOSED', implementation_state: 'NOT_ASSESSED', activation_state: 'DISABLED' };
  if (/^PB-/.test(sourceId)) return { status: 'RELEASE_BLOCKED', implementation_state: 'NOT_STARTED', activation_state: 'DISABLED' };
  if (/^DEP-/.test(sourceId)) return { status: 'OPEN', implementation_state: 'NOT_STARTED', activation_state: 'SYNTHETIC_ONLY' };
  return { status: 'DEFERRED_FOR_DEVELOPMENT', implementation_state: 'NOT_STARTED', activation_state: 'CONFIGURABLE_NOT_LIVE' };
}

export function buildDecisionTrackerBaseline(source, sourceHash) {
  const decisions = extractCanonicalDecisionEntries(source).map((entry) => {
    const state = classifySource(entry.source_id, entry.source_disposition);
    return {
      ...entry,
      decision_status: entry.source_id === 'PB-02' ? 'CLOSED_IN_SOURCE_REGISTER'
        : /^(?:Q-|OD-|ADR-V5-|DEC-V5-)/.test(entry.source_id) ? 'DESIGN_DIRECTION_RECORDED_IN_SOURCE_REGISTER'
          : 'OPEN_IN_SOURCE_REGISTER',
      current_status: state.status,
      why_pending: entry.source_id === 'PB-02'
        ? 'Canonical register marks the design decision closed; implementation verification remains separately unassessed.'
        : 'This baseline import records the canonical disposition without treating development authorization as professional approval or implementation acceptance.',
      competence_or_authority_required: 'Product Owner and the qualified discipline or accountable stakeholder identified by the canonical source; names remain unassigned until recorded.',
      accountable_decision_owner: 'Product Owner or the accountable external authority identified by the canonical source; developer is not the decision owner.',
      affected_scope: [`Canonical decision register entry ${entry.source_id}; reconcile affected requirements, scenarios and WP against the traceability matrix before closure.`],
      implementation_state: state.implementation_state,
      interim_implementation_treatment: entry.source_id === 'PB-02'
        ? 'Apply the resolved design direction with configurable thresholds and synthetic evidence; do not infer legal sufficiency.'
        : /^PB-/.test(entry.source_id)
          ? 'Use synthetic inputs and configurable rules/adapters; keep the affected live activation disabled.'
          : /^DEP-/.test(entry.source_id)
            ? 'Implement only within the serial WP boundary using synthetic fixtures; verify the dependency through its required tests.'
            : 'Follow the recorded design direction; use synthetic or replaceable configuration and preserve live-use restrictions.',
      reversibility_and_change_impact: 'Record configuration, API, migration, data and user impact when the item is resolved; preserve history and use a versioned correction event.',
      risk_of_proceeding: 'An interim implementation could be mistaken for approved policy or operational fact; label provisional values and prevent live commitments or external activation.',
      resolution_trigger: /^PB-/.test(entry.source_id) ? 'Before the affected live activation or Phase 2 release decision.' : 'At the owning WP exit review or earlier if design, risk or reversibility changes.',
      evidence_required_for_decision: 'Collect the source-specific legal, policy, partner, workload, security, user or measurement evidence described by the canonical register and governance model.',
      decision_outcome: entry.source_disposition,
      implementation_and_verification_references: [],
      activation_state: state.activation_state,
      decision_owner_confirmation: 'PENDING',
      source_register_sha256: sourceHash,
    };
  });
  return { schema_version: 1, version: '1.0.0', source_register: CANONICAL_REGISTER_PATH, source_register_sha256: sourceHash, history_path: DECISION_HISTORY_PATH, decisions };
}

export function hashHistoryEvent(event) {
  const { hash, ...unsigned } = event;
  return digest(JSON.stringify(unsigned));
}

export function validateDecisionHistory(events) {
  let previous = '0'.repeat(64);
  for (const [index, event] of events.entries()) {
    assert.equal(event.sequence, index + 1, `Decision history sequence must be contiguous at entry ${index + 1}.`);
    assert.match(event.source_id ?? '', CANONICAL_ID, `Decision history entry ${index + 1} has an invalid source ID.`);
    assert.equal(event.previous_hash, previous, `Decision history chain is broken at entry ${index + 1}.`);
    assert.match(event.payload_sha256 ?? '', /^[a-f0-9]{64}$/, `Decision history entry ${index + 1} payload hash is malformed.`);
    assert.equal(event.payload_sha256, digest(JSON.stringify(event.payload)), `Decision history entry ${index + 1} payload does not match its hash.`);
    assert.equal(event.hash, hashHistoryEvent(event), `Decision history entry ${index + 1} hash does not verify.`);
    previous = event.hash;
  }
  return { event_count: events.length, head_hash: previous };
}

export function validateDecisionTracker({ root = process.cwd() } = {}) {
  const sourcePath = path.join(root, CANONICAL_REGISTER_PATH);
  const trackerPath = path.join(root, DECISION_TRACKER_PATH);
  const coveragePath = path.join(root, DECISION_COVERAGE_PATH);
  const viewPath = path.join(root, DECISION_VIEW_PATH);
  const historyPath = path.join(root, DECISION_HISTORY_PATH);
  const source = readFileSync(sourcePath, 'utf8');
  const sourceHash = digestText(source);
  const tracker = parseYaml(readFileSync(trackerPath, 'utf8'));
  assert.equal(tracker.schema_version, 1, 'Decision tracker schema version is invalid.');
  assert.equal(tracker.source_register_sha256, sourceHash, 'Decision tracker baseline is stale against the canonical register.');
  assert.ok(Array.isArray(tracker.decisions), 'Decision tracker decisions must be an array.');
  const expected = extractCanonicalDecisionEntries(source).map((entry) => entry.source_id).sort();
  const actual = tracker.decisions.map((entry) => entry.source_id).sort();
  assert.deepEqual(actual, expected, 'Decision tracker must cover every canonical register identifier exactly once.');
  assert.equal(new Set(actual).size, actual.length, 'Decision tracker contains duplicate source IDs.');
  const required = ['decision_or_approval_required', 'current_status', 'why_pending', 'competence_or_authority_required', 'accountable_decision_owner', 'affected_scope', 'implementation_state', 'interim_implementation_treatment', 'reversibility_and_change_impact', 'risk_of_proceeding', 'resolution_trigger', 'evidence_required_for_decision', 'decision_outcome', 'implementation_and_verification_references', 'activation_state'];
  for (const item of tracker.decisions) {
    assert.match(item.source_id, CANONICAL_ID, `Invalid canonical decision ID: ${item.source_id}`);
    for (const field of required) assert.ok(item[field] !== undefined && item[field] !== '', `${item.source_id} is missing ${field}.`);
    assert.ok(STATUS.has(item.current_status), `${item.source_id} has an uncontrolled status.`);
    if (item.current_status === 'APPROVED') assert.ok(item.approval_reference && item.approved_by && item.approved_at && item.approval_rationale, `${item.source_id} cannot be marked APPROVED without authority, approver, date and rationale.`);
    assert.ok(IMPLEMENTATION_STATE.has(item.implementation_state), `${item.source_id} has an uncontrolled implementation state.`);
    assert.ok(ACTIVATION_STATE.has(item.activation_state), `${item.source_id} has an uncontrolled activation state.`);
    assert.ok(Array.isArray(item.affected_scope) && item.affected_scope.length > 0, `${item.source_id} requires affected scope.`);
  }
  const events = readFileSync(historyPath, 'utf8').split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line));
  const history = validateDecisionHistory(events);
  const latestPayload = new Map(events.map((event) => [event.source_id, event.payload_sha256]));
  for (const item of tracker.decisions) assert.equal(latestPayload.get(item.source_id), digest(JSON.stringify(item)), `${item.source_id} current state has no matching append-only history event.`);
  const coverage = JSON.parse(readFileSync(coveragePath, 'utf8'));
  assert.equal(coverage.schema_version, 1, 'Decision coverage manifest schema is invalid.');
  assert.equal(coverage.source_register_sha256, sourceHash, 'Decision coverage source hash is stale.');
  assert.deepEqual([...coverage.canonical_source_ids].sort(), expected, 'Decision coverage manifest is incomplete or contains non-canonical IDs.');
  assert.deepEqual([...coverage.tracked_source_ids].sort(), actual, 'Decision coverage manifest disagrees with tracker source.');
  assert.equal(coverage.history_event_count, events.length, 'Decision coverage manifest has a stale history count.');
  assert.equal(coverage.history_head_sha256, history.head_hash, 'Decision coverage manifest has a stale history head.');
  assert.ok(readFileSync(viewPath, 'utf8').includes(`Decision tracker SHA-256: ${digestText(readFileSync(trackerPath, 'utf8'))}`), 'Generated Markdown view is stale against the YAML source.');
  return { decision_count: actual.length, history, source_sha256: sourceHash };
}

export function importDecisionTrackerBaseline({ root = process.cwd(), refresh = false } = {}) {
  const trackerPath = path.join(root, DECISION_TRACKER_PATH);
  assert.ok(refresh || !existsSync(trackerPath), 'Refusing to replace an existing decision tracker source; use a correction event.');
  const source = readFileSync(path.join(root, CANONICAL_REGISTER_PATH), 'utf8');
  const sourceHash = digestText(source);
  const tracker = buildDecisionTrackerBaseline(source, sourceHash);
  mkdirSync(path.dirname(trackerPath), { recursive: true });
  writeFileSync(trackerPath, stringifyYaml(tracker), 'utf8');
  const events = [];
  for (const [index, item] of tracker.decisions.entries()) {
    const unsigned = { sequence: index + 1, event_type: 'BASELINE_IMPORT', source_id: item.source_id, payload: item, payload_sha256: digest(JSON.stringify(item)), previous_hash: index === 0 ? '0'.repeat(64) : events[index - 1].hash, recorded_at: new Date().toISOString() };
    events.push({ ...unsigned, hash: hashHistoryEvent(unsigned) });
  }
  writeFileSync(path.join(root, DECISION_HISTORY_PATH), `${events.map((event) => JSON.stringify(event)).join('\n')}\n`, 'utf8');
  writeDecisionTrackerArtifacts({ root, tracker, events, sourceHash });
  return validateDecisionTracker({ root });
}

export function writeDecisionTrackerArtifacts({ root = process.cwd(), tracker, events, sourceHash }) {
  const trackerPath = path.join(root, DECISION_TRACKER_PATH);
  const source = readFileSync(path.join(root, CANONICAL_REGISTER_PATH), 'utf8');
  const trackerBytes = readFileSync(trackerPath, 'utf8');
  const history = validateDecisionHistory(events);
  const coverage = { schema_version: 1, version: '1.0.0', source_register: CANONICAL_REGISTER_PATH, source_register_sha256: sourceHash ?? digestText(source), canonical_source_ids: extractCanonicalDecisionEntries(source).map((item) => item.source_id).sort(), tracked_source_ids: tracker.decisions.map((item) => item.source_id).sort(), history_path: DECISION_HISTORY_PATH, history_event_count: events.length, history_head_sha256: history.head_hash };
  writeFileSync(path.join(root, DECISION_COVERAGE_PATH), `${JSON.stringify(coverage, null, 2)}\n`, 'utf8');
  const lines = ['# Deferred Decision and Approval Tracker', '', `Decision tracker SHA-256: ${digestText(trackerBytes)}`, '', `Canonical source: \`${tracker.source_register}\``, `Canonical register SHA-256: \`${coverage.source_register_sha256}\``, `Tracked canonical IDs: ${tracker.decisions.length}`, '', '| ID | Source disposition | Tracker status | Implementation | Activation | Interim treatment |', '|---|---|---|---|---|---|'];
  for (const item of tracker.decisions) lines.push(`| ${item.source_id} | ${item.source_disposition.replaceAll('|', '\\|')} | ${item.current_status} | ${item.implementation_state} | ${item.activation_state} | ${item.interim_implementation_treatment.replaceAll('|', '\\|')} |`);
  lines.push('', `History events: ${events.length}`, `History head SHA-256: \`${history.head_hash}\``, '', 'Generated view; edit the YAML source only through reviewed correction events. Status does not imply approval, implementation acceptance or live activation.', '');
  writeFileSync(path.join(root, DECISION_VIEW_PATH), lines.join('\n'), 'utf8');
}

export function appendDecisionHistoryEvent({ root = process.cwd(), sourceId, action, payload }) {
  assert.match(sourceId ?? '', CANONICAL_ID, 'History event requires an existing canonical source ID.');
  assert.ok(['CORRECT', 'STATUS_CHANGE', 'IMPLEMENTATION_EVIDENCE', 'ACTIVATION_CHANGE'].includes(action), 'Unsupported decision history action.');
  const trackerPath = path.join(root, DECISION_TRACKER_PATH);
  const tracker = parseYaml(readFileSync(trackerPath, 'utf8'));
  const decisionIndex = tracker.decisions.findIndex((item) => item.source_id === sourceId);
  assert.ok(decisionIndex >= 0, `Cannot add history for untracked source ID ${sourceId}.`);
  assert.ok(payload && typeof payload === 'object' && !Array.isArray(payload), 'Decision history payload must be a record update object.');
  const current = tracker.decisions[decisionIndex];
  const corrected = { ...current, ...payload, source_id: sourceId };
  if (corrected.current_status !== current.current_status) {
    assert.equal(action, 'STATUS_CHANGE', 'Decision status changes require a STATUS_CHANGE history event.');
    assert.ok(STATUS_TRANSITIONS[current.current_status]?.includes(corrected.current_status), `Invalid decision status transition ${current.current_status} -> ${corrected.current_status}.`);
    if (corrected.current_status === 'APPROVED') {
      assert.ok(corrected.approval_reference && corrected.approved_by && corrected.approved_at && corrected.approval_rationale, 'APPROVED status requires authority reference, approver, date and rationale.');
    }
  } else {
    assert.notEqual(action, 'STATUS_CHANGE', 'STATUS_CHANGE event must change the decision status.');
  }
  tracker.decisions[decisionIndex] = corrected;
  writeFileSync(trackerPath, stringifyYaml(tracker), 'utf8');
  const historyPath = path.join(root, DECISION_HISTORY_PATH);
  const events = readFileSync(historyPath, 'utf8').split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line));
  const checked = validateDecisionHistory(events);
  const unsigned = { sequence: events.length + 1, event_type: action, source_id: sourceId, payload: corrected, payload_sha256: digest(JSON.stringify(corrected)), previous_hash: checked.head_hash, recorded_at: new Date().toISOString() };
  const event = { ...unsigned, hash: hashHistoryEvent(unsigned) };
  appendFileSync(historyPath, `${JSON.stringify(event)}\n`, 'utf8');
  events.push(event);
  const sourceHash = digestText(readFileSync(path.join(root, CANONICAL_REGISTER_PATH), 'utf8'));
  writeDecisionTrackerArtifacts({ root, tracker, events, sourceHash });
  return event;
}
