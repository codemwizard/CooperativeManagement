import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { runV5WorkPackage } from './v5-bdd-runner.mjs';
import { resolveV5ReentryManifestPath, validateV5ReentryManifest, v5ReentryEvidencePaths } from './v5-controlled-reentry.mjs';

const root = process.cwd();
const manifestPath = process.argv[2];
const dryRun = process.argv.includes('--dry-run');
assert.ok(manifestPath, 'Usage: node tools/ci/run_v5_reentry_bdd.mjs <re-entry-manifest.json>');
const absoluteManifestPath = resolveV5ReentryManifestPath(root, manifestPath);
const manifest = JSON.parse(readFileSync(absoluteManifestPath, 'utf8'));
validateV5ReentryManifest(manifest, { root });
assert.ok(dryRun
  ? ['SCOPE_RECONCILED', 'READY_FOR_EXPECTED_RED', 'EXPECTED_RED_ACCEPTED'].includes(manifest.status)
  : ['IMPLEMENTING', 'CANDIDATE_FROZEN', 'REVIEW_IN_PROGRESS'].includes(manifest.status),
dryRun ? 'Re-entry Cucumber mapping dry-run requires a reconciled cycle scope.' : 'Full re-entry Cucumber acceptance runs after expected-red acceptance and product implementation.');
const paths = v5ReentryEvidencePaths(manifest);
const reportPath = dryRun
  ? `${manifest.artifact_namespace}/step-readiness/cucumber-report.json`
  : paths.report.replace('/expected-red/', '/acceptance/');
const result = await runV5WorkPackage({
  root,
  wpId: manifest.work_package,
  inventoryPath: manifest.inventory_path,
  manifestPath: absoluteManifestPath,
  reportPath,
  expectedRed: dryRun,
  dryRun,
  scenarioIds: manifest.scenario_ids,
});
assert.equal(result.exit_code, 0, `${manifest.work_package} ${manifest.reentry_id} Cucumber acceptance failed.`);
console.log(dryRun
  ? `${manifest.work_package} ${manifest.reentry_id}: ${result.summary.scenario_count} Cucumber scenario bindings map across ${result.summary.step_count} skipped dry-run steps; behavior was not executed.`
  : `${manifest.work_package} ${manifest.reentry_id}: ${result.summary.passed_scenarios} re-entry Cucumber scenarios passed; prior WP closeout evidence was not selected or overwritten.`);
