import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { validateV5AcceptanceInventory } from './v5-acceptance-inventory.mjs';

const WP_ID = /^WP-V5-0[0-8]$/;
const REENTRY_ID = /^R[0-9]{3}$/;
const SHA = /^[a-f0-9]{40,64}$/i;
const SCENARIO_ID = /^(?:AT|NAT)-[0-9]{3}$/;

function safeRepoPath(root, value, description) {
  assert.equal(typeof value, 'string', `${description} must be a repository-relative path.`);
  const normalized = value.replaceAll('\\', '/');
  assert.ok(normalized.length > 0 && !normalized.startsWith('/') && !/^[a-z]:/i.test(normalized) && !normalized.startsWith('//') && !normalized.split('/').includes('..'), `${description} is unsafe.`);
  const absolute = path.resolve(root, normalized);
  assert.ok(absolute.startsWith(`${path.resolve(root)}${path.sep}`), `${description} escapes the repository.`);
  assert.ok(existsSync(absolute), `${description} does not exist: ${normalized}`);
  assert.ok(statSync(absolute).isFile(), `${description} must reference a file: ${normalized}`);
  return { normalized, absolute };
}

export function v5ReentryNamespace(workPackage, reentryId) {
  assert.match(workPackage ?? '', WP_ID, 'Controlled re-entry requires a WP-V5-00 through WP-V5-08 ID.');
  assert.match(reentryId ?? '', REENTRY_ID, 'Controlled re-entry ID must use R001, R002, ... format.');
  const wp = workPackage.toLowerCase();
  const cycle = reentryId.toLowerCase();
  return Object.freeze({
    evidence: `evidence/v5/${wp}/re-entry/${cycle}`,
    artifacts: `artifacts/v5/${wp}/re-entry/${cycle}`,
  });
}

export function v5ReentryEvidencePaths(manifest) {
  const namespace = v5ReentryNamespace(manifest?.work_package, manifest?.reentry_id);
  return Object.freeze({
    report: `${namespace.artifacts}/expected-red/cucumber-report.json`,
    result: `${namespace.artifacts}/expected-red/expected-red-result.json`,
    summary: `${namespace.artifacts}/expected-red/expected-red-summary.txt`,
    pointer: `${namespace.artifacts}/expected-red/evidence-pointer.json`,
    evidenceReport: `${namespace.evidence}/expected-red/cucumber-report.json`,
    evidenceResult: `${namespace.evidence}/expected-red/expected-red-result.json`,
    evidenceSummary: `${namespace.evidence}/expected-red/expected-red-summary.txt`,
    evidencePointer: `${namespace.evidence}/expected-red/evidence-pointer.json`,
  });
}

export function resolveV5ReentryManifestPath(root, manifestPath) {
  const resolved = safeRepoPath(root, manifestPath, 'Controlled re-entry manifest path');
  assert.ok(resolved.normalized.startsWith('tools/ci/re-entry-manifests/'), 'Controlled re-entry manifests must live under tools/ci/re-entry-manifests/.');
  assert.ok(resolved.normalized.endsWith('.json'), 'Controlled re-entry manifest must be a JSON file.');
  return resolved.absolute;
}

export function validateV5ReentryManifest(manifest, { root = process.cwd(), inventory } = {}) {
  assert.equal(manifest?.schema_version, 1, 'V5 controlled re-entry manifest schema_version must be 1.');
  assert.match(manifest?.reentry_id ?? '', REENTRY_ID, 'V5 controlled re-entry manifest requires an Rnnn identifier.');
  assert.match(manifest?.work_package ?? '', WP_ID, 'V5 controlled re-entry manifest has an invalid work package.');
  assert.match(manifest?.status ?? '', /^(?:AUTHORIZED|SCOPE_RECONCILED|READY_FOR_EXPECTED_RED|EXPECTED_RED_ACCEPTED|IMPLEMENTING|CANDIDATE_FROZEN|REVIEW_IN_PROGRESS|ACCEPTED|ACCEPTED_WITH_APPROVED_EXCEPTIONS|REJECTED)$/, 'V5 controlled re-entry status is invalid.');
  assert.match(manifest?.branch_pattern ?? '', /^\^/, 'V5 controlled re-entry requires an anchored source-branch pattern.');
  assert.doesNotThrow(() => new RegExp(manifest.branch_pattern), 'V5 controlled re-entry branch pattern is invalid.');
  assert.ok(manifest.authorization_reference, 'V5 controlled re-entry requires a recorded owner authorization reference.');
  safeRepoPath(root, manifest.authorization_reference, 'Owner authorization path');
  assert.match(manifest.base_sha ?? '', SHA, 'V5 controlled re-entry requires the exact pre-change base SHA.');
  assert.ok(manifest.prior_exit && SHA.test(manifest.prior_exit.candidate_sha ?? ''), 'V5 controlled re-entry must identify the accepted prior candidate SHA.');
  assert.ok(['ACCEPTED', 'ACCEPTED_WITH_APPROVED_EXCEPTIONS'].includes(manifest.prior_exit.disposition), 'V5 controlled re-entry must preserve the original accepted exit disposition.');
  const priorExceptions = manifest.prior_exit.approved_exception_ids ?? [];
  assert.ok(Array.isArray(priorExceptions), 'Prior owner-approved exception IDs must be an array.');
  assert.equal(new Set(priorExceptions).size, priorExceptions.length, 'Prior owner-approved exception IDs cannot repeat.');
  if (manifest.prior_exit.disposition === 'ACCEPTED_WITH_APPROVED_EXCEPTIONS') {
    assert.ok(priorExceptions.length > 0, 'An accepted-with-exceptions prior exit must carry its original exception IDs into the re-entry record.');
  }
  const reentryExceptions = manifest.reentry_exceptions ?? [];
  assert.ok(Array.isArray(reentryExceptions), 'Re-entry exit exceptions must be an array.');
  const reentryExceptionIds = reentryExceptions.map((item) => item.scenario_id);
  assert.equal(new Set(reentryExceptionIds).size, reentryExceptionIds.length, 'Re-entry exit exceptions cannot repeat scenario IDs.');
  for (const exception of reentryExceptions) {
    assert.ok(SCENARIO_ID.test(exception.scenario_id ?? ''), 'Re-entry exception requires a canonical AT/NAT scenario ID.');
    assert.ok(exception.rationale && exception.owner_authorization, `${exception.scenario_id} re-entry exception requires rationale and owner authorization.`);
  }
  if (manifest.status === 'ACCEPTED_WITH_APPROVED_EXCEPTIONS') {
    assert.ok(reentryExceptions.length > 0, 'ACCEPTED_WITH_APPROVED_EXCEPTIONS requires explicit cycle exception records.');
  }
  assert.ok(Array.isArray(manifest.scenario_ids) && manifest.scenario_ids.length > 0, 'V5 controlled re-entry requires an explicit scenario scope.');
  assert.equal(new Set(manifest.scenario_ids).size, manifest.scenario_ids.length, 'V5 controlled re-entry scenario IDs cannot repeat.');
  assert.ok(manifest.scenario_ids.every((id) => SCENARIO_ID.test(id)), 'V5 controlled re-entry contains an invalid acceptance scenario ID.');
  assert.ok(manifest.expected_red && manifest.expected_red.mode === 'assertion_failure', 'V5 controlled re-entry requires a behavior-level expected-red contract.');
  assert.ok(Array.isArray(manifest.expected_red.scenario_ids) && manifest.expected_red.scenario_ids.length === 1, 'V5 controlled re-entry expected-red must select exactly one scenario.');
  assert.ok(manifest.scenario_ids.includes(manifest.expected_red.scenario_ids[0]), 'V5 controlled re-entry expected-red scenario must be inside its declared scope.');
  assert.ok(manifest.expected_red.signature, 'V5 controlled re-entry requires an exact expected-red assertion signature.');
  assert.ok(Array.isArray(manifest.regression_commands) && manifest.regression_commands.length > 0, 'V5 controlled re-entry must list the existing-WP regression commands.');
  assert.ok(manifest.regression_commands.every((command) => /^npm run [a-zA-Z0-9:_-]+$/.test(command)), 'V5 controlled re-entry regression commands must be explicit npm scripts.');
  assert.ok(Array.isArray(manifest.candidate_paths) && manifest.candidate_paths.length > 0, 'V5 controlled re-entry must allow-list the test-only candidate paths.');
  assert.equal(new Set(manifest.candidate_paths).size, manifest.candidate_paths.length, 'V5 controlled re-entry candidate paths cannot repeat.');
  for (const candidatePath of manifest.candidate_paths) safeRepoPath(root, candidatePath, 'Test-only candidate path');
  if (manifest.implementation_candidate_paths !== undefined) {
    assert.ok(Array.isArray(manifest.implementation_candidate_paths) && manifest.implementation_candidate_paths.length > 0,
      'V5 controlled re-entry implementation candidate paths must be an explicit non-empty allow-list.');
    assert.equal(new Set(manifest.implementation_candidate_paths).size, manifest.implementation_candidate_paths.length,
      'V5 controlled re-entry implementation candidate paths cannot repeat.');
    for (const candidatePath of manifest.implementation_candidate_paths) safeRepoPath(root, candidatePath, 'Implementation candidate path');
  }
  const preserved = manifest.preserved_untracked_paths ?? [];
  assert.ok(Array.isArray(preserved), 'V5 preserved untracked paths must be an array.');
  assert.equal(new Set(preserved).size, preserved.length, 'V5 preserved untracked paths cannot repeat.');
  for (const preservedPath of preserved) {
    assert.equal(typeof preservedPath, 'string', 'Preserved user paths must be strings.');
    assert.ok(preservedPath && !path.posix.isAbsolute(preservedPath.replaceAll('\\', '/')) && !preservedPath.replaceAll('\\', '/').split('/').includes('..'), 'Preserved user path is unsafe.');
    assert.ok(!manifest.candidate_paths.some((candidatePath) => candidatePath === preservedPath || candidatePath.startsWith(`${preservedPath.replace(/\/$/, '')}/`)), 'A preserved user path cannot also be a test-only candidate path.');
  }
  assert.equal(manifest.durable_evidence?.provider, 'SeaweedFS', 'V5 controlled re-entry must use the configured development evidence store.');
  assert.equal(manifest.durable_evidence?.provider_status, 'DEVELOPMENT_LOCAL', 'V5 controlled re-entry evidence provider must be marked development-local.');

  const namespace = v5ReentryNamespace(manifest.work_package, manifest.reentry_id);
  assert.equal(manifest.evidence_namespace, namespace.evidence, 'V5 controlled re-entry evidence namespace must be unique to its WP and Rnnn cycle.');
  assert.equal(manifest.artifact_namespace, namespace.artifacts, 'V5 controlled re-entry local artifact namespace must be unique to its WP and Rnnn cycle.');
  const priorExit = safeRepoPath(root, manifest.prior_exit.decision_path, 'Prior exit decision path');
  const inventoryFile = safeRepoPath(root, manifest.inventory_path, 'Re-entry inventory path');
  assert.ok(priorExit.normalized.startsWith(`evidence/v5/${manifest.work_package.toLowerCase()}/`), 'Prior exit decision must remain under its original WP evidence directory.');
  assert.ok(inventoryFile.normalized.startsWith('SYMPHONY_V5-Implementation-Plan/Implementation/V5/qa/'), 'Re-entry inventory must remain under the V5 QA tree.');
  const loadedInventory = inventory ?? JSON.parse(readFileSync(inventoryFile.absolute, 'utf8'));
  if (!inventory) validateV5AcceptanceInventory(loadedInventory, root);
  const selected = loadedInventory.scenarios.filter((scenario) => manifest.scenario_ids.includes(scenario.scenario_id));
  assert.equal(selected.length, manifest.scenario_ids.length, 'Every controlled re-entry scenario must exist in its inventory.');
  for (const scenario of selected) {
    assert.equal(scenario.work_package, manifest.work_package, `${scenario.scenario_id} changed primary WP ownership during re-entry.`);
    assert.ok(!priorExceptions.includes(scenario.scenario_id), `${scenario.scenario_id} is an earlier approved exception and cannot be silently absorbed into this re-entry.`);
    if (['AUTHORIZED', 'SCOPE_RECONCILED', 'READY_FOR_EXPECTED_RED', 'EXPECTED_RED_ACCEPTED'].includes(manifest.status)) {
      assert.equal(scenario.implementation_state, 'NOT_IMPLEMENTED', `${scenario.scenario_id} must remain unimplemented until product work begins.`);
    }
    if (['CANDIDATE_FROZEN', 'REVIEW_IN_PROGRESS', 'ACCEPTED'].includes(manifest.status)) {
      assert.equal(scenario.implementation_state, 'IMPLEMENTED', `${scenario.scenario_id} must be implemented before re-entry candidate review or closure.`);
    }
    if (manifest.status === 'ACCEPTED_WITH_APPROVED_EXCEPTIONS') {
      const expectedState = reentryExceptionIds.includes(scenario.scenario_id) ? 'NOT_IMPLEMENTED' : 'IMPLEMENTED';
      assert.equal(scenario.implementation_state, expectedState, `${scenario.scenario_id} implementation state disagrees with its explicit re-entry exception disposition.`);
    }
    assert.ok(manifest.scenario_ids.includes(scenario.scenario_id) || !reentryExceptionIds.includes(scenario.scenario_id), 'A cycle exception must remain within the declared re-entry scenario scope.');
    assert.equal(scenario.test_readiness, 'EXECUTABLE', `${scenario.scenario_id} must have executable test steps before expected-red.`);
    assert.ok(scenario.step_definition_paths.length > 0, `${scenario.scenario_id} needs explicit step-definition paths.`);
  }
  for (const stepPath of selected.flatMap((scenario) => scenario.step_definition_paths)) {
    safeRepoPath(root, stepPath, 'Cucumber step-definition path');
  }
  safeRepoPath(root, manifest.expected_red.test_only_runner, 'Expected-red runner path');

  if (manifest.status === 'EXPECTED_RED_ACCEPTED' || manifest.status === 'IMPLEMENTING'
      || manifest.status === 'CANDIDATE_FROZEN' || manifest.status === 'REVIEW_IN_PROGRESS'
      || manifest.status === 'ACCEPTED' || manifest.status === 'ACCEPTED_WITH_APPROVED_EXCEPTIONS') {
    const accepted = manifest.expected_red.accepted_evidence;
    const paths = v5ReentryEvidencePaths(manifest);
    assert.equal(accepted?.status, 'EXPECTED_RED', 'Re-entry cannot advance without accepted test-only red evidence.');
    assert.match(accepted?.base_sha ?? '', SHA, 'Re-entry expected-red evidence requires a base candidate SHA.');
    assert.match(accepted?.test_only_sha ?? '', SHA, 'Re-entry expected-red evidence requires a test-only candidate SHA.');
    assert.match(accepted?.report_sha256 ?? '', /^[a-f0-9]{64}$/i, 'Re-entry expected-red evidence requires the report SHA-256.');
    assert.match(accepted?.pointer_sha256 ?? '', /^[a-f0-9]{64}$/i, 'Re-entry expected-red evidence requires the pointer SHA-256.');
    assert.equal(accepted.pointer_object_key, paths.evidencePointer, 'Re-entry expected-red pointer must stay in this cycle evidence namespace.');
  }
  return { work_package: manifest.work_package, reentry_id: manifest.reentry_id, status: manifest.status, scenario_ids: [...manifest.scenario_ids], prior_exit_sha: manifest.prior_exit.candidate_sha };
}
