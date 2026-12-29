import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { uploadAndVerifyEvidence } from './v5-s3-evidence-store.mjs';
import { validateV5EvidenceEntries } from './v5-evidence-policy.mjs';
import { v5ReentryEvidencePaths } from './v5-controlled-reentry.mjs';

function digest(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function scenarioId(element) {
  return (element.tags ?? []).map((tag) => String(tag.name).replace(/^@/, '')).find((tag) => /^(?:AT|NAT)-\d{3}$/.test(tag));
}

function evaluateExpectedRed(report, { scenarioIds, expectedSignature }) {
  if (!Array.isArray(report)) {
    return { status: 'NOT_EXPECTED_RED', reason: 'report is not a Cucumber feature array', scenarios: [] };
  }
  const found = new Map();
  for (const feature of report) {
    for (const element of feature.elements ?? []) {
      const id = scenarioId(element);
      if (!id || !scenarioIds.includes(id)) continue;
      found.set(id, (found.get(id) ?? []).concat(element));
    }
  }
  const missing = scenarioIds.filter((id) => !found.has(id));
  if (missing.length > 0) return { status: 'NOT_EXPECTED_RED', reason: `selected scenarios are missing: ${missing.join(', ')}`, scenarios: [] };
  if (scenarioIds.length !== 1) return { status: 'NOT_EXPECTED_RED', reason: 'expected-red runner requires exactly one selected scenario contract', scenarios: [] };
  const selected = found.get(scenarioIds[0]);
  if (selected.length !== 1) return { status: 'NOT_EXPECTED_RED', reason: `${scenarioIds[0]} appears ${selected.length} times in the report`, scenarios: [] };
  const steps = (selected[0].steps ?? []).map((step) => ({
    keyword: step.keyword,
    name: step.name,
    status: step.result?.status ?? 'unknown',
    error_message: String(step.result?.error_message ?? '').slice(0, 3000),
  }));
  const failed = steps.filter((step) => step.status === 'failed');
  const invalid = steps.filter((step) => !['passed', 'failed'].includes(step.status));
  if (invalid.length > 0) return { status: 'NOT_EXPECTED_RED', reason: `scenario has non-executed step states: ${invalid.map((step) => step.status).join(', ')}`, scenarios: [{ scenario_id: scenarioIds[0], steps }] };
  if (failed.length === 0) return { status: 'UNEXPECTED_PASS', reason: `${scenarioIds[0]} passed on the pre-change candidate`, scenarios: [{ scenario_id: scenarioIds[0], steps }] };
  if (failed.length !== 1) return { status: 'NOT_EXPECTED_RED', reason: `${scenarioIds[0]} has ${failed.length} failed steps; exactly one expected assertion failure is required`, scenarios: [{ scenario_id: scenarioIds[0], steps }] };
  if (!failed[0].error_message.includes(expectedSignature)) {
    return { status: 'NOT_EXPECTED_RED', reason: 'the failed assertion does not match the declared expected-red signature', scenarios: [{ scenario_id: scenarioIds[0], steps }] };
  }
  return { status: 'EXPECTED_RED', reason: 'the selected behavior assertion failed with the declared signature', scenarios: [{ scenario_id: scenarioIds[0], steps }] };
}

function sanitizedEnvironment(env = process.env) {
  return {
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    endpoint: env.V5_EVIDENCE_S3_ENDPOINT ?? 'http://127.0.0.1:8333',
    evidence_bucket: env.V5_EVIDENCE_S3_BUCKET ?? 'symphony-v5-candidate-evidence',
  };
}

function sanitizeReportFields(value, env = process.env) {
  const seen = new Set(Object.entries(env)
    .filter(([key, secret]) => /(?:SECRET|TOKEN|PASSWORD|CREDENTIAL|ACCESS_KEY|API_KEY)/i.test(key) && typeof secret === 'string' && secret.length >= 4)
    .map(([, secret]) => secret));
  let text = JSON.stringify(value);
  for (const secret of seen) text = text.split(secret).join('[REDACTED]');
  return JSON.parse(text);
}

export async function finalizeV5ExpectedRed({ wpId, reportPath, baseSha, testOnlySha, testOnlyShaKind = 'git_commit', command, runnerError, manifestPath: suppliedManifestPath, reentryId, root = process.cwd(), env = process.env } = {}) {
  assert.match(wpId ?? '', /^WP-V5-0[0-8]$/, 'A valid V5 work-package ID is required.');
  assert.ok(reportPath, 'The Cucumber report path is required.');
  assert.match(baseSha ?? '', /^[a-f0-9]{40,64}$/i, 'The exact base SHA is required.');
  assert.match(testOnlySha ?? '', /^[a-f0-9]{40,64}$/i, 'The exact test-only SHA is required.');
  const manifestPath = suppliedManifestPath
    ? path.resolve(root, suppliedManifestPath)
    : path.join(root, 'tools/ci/gate-manifests', `${wpId.toLowerCase().replace('wp-v5-', 'v5-wp-')}.json`);
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.work_package, wpId, 'Expected-red manifest names a different work package.');
  assert.equal(Boolean(reentryId), Boolean(manifest.reentry_id), 'Re-entry ID must be supplied only with a controlled re-entry manifest.');
  if (reentryId) assert.equal(manifest.reentry_id, reentryId, 'Expected-red re-entry ID disagrees with its manifest.');
  const namespace = reentryId ? v5ReentryEvidencePaths(manifest) : null;
  const absoluteReport = path.resolve(root, reportPath);
  let evaluated;
  let reportDigest = null;
  let sanitizedReportBytes = null;
  try {
    const reportBytes = readFileSync(absoluteReport);
    const parsedReport = JSON.parse(reportBytes.toString('utf8'));
    const sanitizedReport = sanitizeReportFields(parsedReport, env);
    sanitizedReportBytes = Buffer.from(`${JSON.stringify(sanitizedReport, null, 2)}\n`);
    reportDigest = digest(sanitizedReportBytes);
    evaluated = evaluateExpectedRed(sanitizedReport, {
      scenarioIds: manifest.expected_red.scenario_ids ?? manifest.scenario_contracts.map((item) => item.scenario_id),
      expectedSignature: manifest.expected_red.signature,
    });
  } catch (error) {
    evaluated = { status: 'NOT_EXPECTED_RED', reason: `Cucumber report could not be read or parsed: ${error.message}`, scenarios: [] };
  }
  const artifactDir = namespace
    ? path.join(root, namespace.result.replace(/\/expected-red\/expected-red-result\.json$/, ''))
    : path.join(root, 'artifacts/v5', wpId.toLowerCase(), 'expected-red');
  mkdirSync(artifactDir, { recursive: true });
  const resultRecord = {
    schema_version: 1,
    work_package: wpId,
    ...(reentryId ? { reentry_id: reentryId } : {}),
    status: evaluated.status,
    reason: evaluated.reason,
    base_sha: baseSha,
    test_only_sha: testOnlySha,
    test_only_sha_kind: testOnlyShaKind,
    command,
    environment: sanitizedEnvironment(env),
    expected_signature: manifest.expected_red.signature,
    scenario_ids: manifest.expected_red.scenario_ids ?? manifest.scenario_contracts.map((item) => item.scenario_id),
    report_path: reportPath,
    report_sha256: reportDigest,
    scenarios: sanitizeReportFields(evaluated.scenarios, env),
    runner_error: runnerError ? sanitizeReportFields(String(runnerError).slice(0, 2000), env) : undefined,
  };
  const resultPath = path.join(artifactDir, 'expected-red-result.json');
  const summaryPath = path.join(artifactDir, 'expected-red-summary.txt');
  const reportOutputPath = path.join(artifactDir, 'cucumber-report.json');
  const evidencePaths = namespace ?? {
    evidenceReport: `evidence/v5/${wpId.toLowerCase()}/expected-red/cucumber-report.json`,
    evidenceResult: `evidence/v5/${wpId.toLowerCase()}/expected-red/expected-red-result.json`,
    evidenceSummary: `evidence/v5/${wpId.toLowerCase()}/expected-red/expected-red-summary.txt`,
    evidencePointer: `evidence/v5/${wpId.toLowerCase()}/expected-red/evidence-pointer.json`,
  };
  if (sanitizedReportBytes) writeFileSync(reportOutputPath, sanitizedReportBytes);
  const resultBytes = Buffer.from(`${JSON.stringify(resultRecord, null, 2)}\n`);
  const summaryBytes = Buffer.from(`${wpId}: ${evaluated.status}\n${evaluated.reason}\nBase SHA: ${baseSha}\nTest-only SHA (${testOnlyShaKind}): ${testOnlySha}\n`);
  const evidenceEntries = [
    { path: evidencePaths.evidenceResult, bytes: resultBytes },
    { path: evidencePaths.evidenceSummary, bytes: summaryBytes },
  ];
  if (sanitizedReportBytes) evidenceEntries.push({ path: evidencePaths.evidenceReport, bytes: sanitizedReportBytes });
  validateV5EvidenceEntries(evidenceEntries);
  writeFileSync(resultPath, resultBytes);
  writeFileSync(summaryPath, summaryBytes);
  const uploaded = [];
  if (sanitizedReportBytes) {
    uploaded.push(await uploadAndVerifyEvidence({
      filePath: reportOutputPath,
      objectKey: evidencePaths.evidenceReport,
      root,
      env,
    }));
  }
  for (const [filePath, key] of [
    [resultPath, evidencePaths.evidenceResult],
    [summaryPath, evidencePaths.evidenceSummary],
  ]) {
    uploaded.push(await uploadAndVerifyEvidence({ filePath, objectKey: key, root, env }));
  }
  const pointerPath = path.join(artifactDir, 'evidence-pointer.json');
  const pointerRecord = {
    schema_version: 1,
    work_package: wpId,
    ...(reentryId ? { reentry_id: reentryId } : {}),
    status: evaluated.status,
    base_sha: baseSha,
    test_only_sha: testOnlySha,
    objects: uploaded,
  };
  const pointerBytes = Buffer.from(`${JSON.stringify(pointerRecord, null, 2)}\n`);
  validateV5EvidenceEntries([{ path: `evidence/v5/${wpId.toLowerCase()}/expected-red/evidence-pointer.json`, bytes: pointerBytes }]);
  writeFileSync(pointerPath, pointerBytes);
  const pointer = await uploadAndVerifyEvidence({
    filePath: pointerPath,
    objectKey: evidencePaths.evidencePointer,
    root,
    env,
  });
  const accepted = evaluated.status === 'EXPECTED_RED';
  console.log(JSON.stringify({ ...pointerRecord, pointer, accepted }));
  return { ...pointerRecord, pointer, accepted, exit_code: accepted ? 0 : 1 };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [wpId, reportPath, baseSha, testOnlySha, ...commandParts] = process.argv.slice(2);
  finalizeV5ExpectedRed({ wpId, reportPath, baseSha, testOnlySha, testOnlyShaKind: process.env.V5_TEST_ONLY_SHA_KIND ?? 'git_commit', command: commandParts.join(' ') })
    .then((result) => { process.exitCode = result.exit_code; })
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
