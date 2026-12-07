import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validatePhase1BddReport } from './phase1-contracts.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = path.join(root, 'evidence/phase1/bdd-scenarios.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const phase1Scenarios = manifest.scenarios.filter((scenario) => (scenario.phase ?? 1) === 1);
const bddMap = JSON.parse(readFileSync(path.join(root, 'evidence/phase1/bdd-work-package-map.json'), 'utf8'));
function parseArguments(args) {
  let workPackage;
  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (argument === '--') continue;
    if (argument !== '--work-package') throw new Error(`Unsupported argument: ${argument}`);
    if (workPackage) throw new Error('--work-package may be supplied only once');
    workPackage = args[index + 1];
    if (!workPackage || workPackage.startsWith('--')) throw new Error('--work-package requires a work-package ID');
    index += 1;
  }
  if (workPackage && !['REM-WP1.6', 'REM-WP1.7', 'REM-WP1', 'REM-WP2.5', 'REM-WP4.3'].includes(workPackage)) {
    throw new Error(`Unsupported work-package selector: ${workPackage}`);
  }
  return workPackage;
}
const workPackage = parseArguments(process.argv.slice(2));
const wp1CumulativeIds = new Set(['BDD-AUD-001', 'BDD-AUD-002', 'BDD-AUD-003', 'BDD-AUD-004', 'BDD-AUD-005', 'BDD-AUD-006', 'BDD-AUD-010', 'BDD-AUD-015']);
const selectedScenarios = workPackage === 'REM-WP1.6'
  ? phase1Scenarios.filter((scenario) => bddMap.scenarios.find((entry) => entry.id === scenario.id)?.owner_tasks?.includes(workPackage))
  : workPackage === 'REM-WP1.7'
    ? phase1Scenarios.filter((scenario) => bddMap.scenarios.find((entry) => entry.id === scenario.id)?.owner_tasks?.includes(workPackage))
  : workPackage === 'REM-WP2.5'
    ? phase1Scenarios.filter((scenario) => ['BDD-UNI-001', 'BDD-UNI-002'].includes(scenario.id))
  : workPackage === 'REM-WP4.3'
    ? phase1Scenarios.filter((scenario) => bddMap.scenarios.find((entry) => entry.id === scenario.id)?.owner_tasks?.includes(workPackage))
  : workPackage === 'REM-WP1'
    ? phase1Scenarios.filter((scenario) => wp1CumulativeIds.has(scenario.id))
    : phase1Scenarios;
const needsWp32PrivacyFixture = selectedScenarios.some((scenario) => ['BDD-PRV-003', 'BDD-PRV-004'].includes(scenario.id));
if (workPackage && selectedScenarios.length === 0) throw new Error(`${workPackage} has no scenarios in the frozen Phase 1 manifest`);
const runId = new Date().toISOString().replaceAll(':', '').replaceAll('.', '');
const candidate = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
const artifactDirectory = path.resolve(process.env.PHASE1_BDD_ARTIFACT_DIR
  ?? path.join(root, 'artifacts', 'phase1-bdd', candidate, runId));
mkdirSync(artifactDirectory, { recursive: true });
const runMetadata = {
  candidate,
  work_package: workPackage ?? null,
  selected_scenario_ids: selectedScenarios.map((scenario) => scenario.id),
  branch: execFileSync('git', ['branch', '--show-current'], { cwd: root, encoding: 'utf8' }).trim(),
  worktree_clean: execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).trim().length === 0,
  started_at: new Date().toISOString(),
};
writeFileSync(path.join(artifactDirectory, 'run-metadata.json'), `${JSON.stringify(runMetadata, null, 2)}\n`, 'utf8');
const defaultReportPath = path.join(artifactDirectory, 'default-cucumber.json');
const cucumberCli = path.join(root, 'node_modules/@cucumber/cucumber/bin/cucumber.js');
const liveWorkspaceIds = new Set(['BDD-UXW-001', 'BDD-UXW-002', 'BDD-UXW-003', 'BDD-UXW-004']);
const liveAuthIds = new Set(['BDD-ENR-004']);
const liveTelemetryIds = new Set(['BDD-AUD-007']);
const livePurgeIds = new Set(['BDD-PRV-011']);
const wp25Ids = ['BDD-UNI-001', 'BDD-UNI-002'];
const wp35Ids = ['BDD-PRV-010'];
const wp62Ids = ['BDD-UXW-010', 'BDD-UXW-011'];
const wp63Ids = ['BDD-PRV-005', 'BDD-UXW-005', 'BDD-UXW-009', 'BDD-UXW-013', 'BDD-UXW-015'];
const ownerProfileIds = new Set([...wp25Ids, ...wp35Ids, ...wp62Ids, ...wp63Ids]);
const livePrivacyOwners = new Map([
  ['wp32', ['BDD-PRV-001', 'BDD-PRV-002', 'BDD-PRV-003', 'BDD-PRV-004']],
  ['wp31', ['BDD-PRV-006', 'BDD-PRV-009']],
  ['wp34', ['BDD-PRV-007']],
]);
const livePrivacyIds = new Set([...livePrivacyOwners.values()].flat());
const defaultScenarioIds = selectedScenarios
  .filter((scenario) => !liveWorkspaceIds.has(scenario.id) && !liveAuthIds.has(scenario.id) && !liveTelemetryIds.has(scenario.id)
    && !livePrivacyIds.has(scenario.id) && !livePurgeIds.has(scenario.id)
    && (!ownerProfileIds.has(scenario.id) || (workPackage === 'REM-WP2.5' && wp25Ids.includes(scenario.id))))
  .map((scenario) => `@${scenario.id}`);
const defaultTagExpression = workPackage === 'REM-WP2.5'
  ? `(${defaultScenarioIds.join(' or ')})`
  : `(${defaultScenarioIds.join(' or ')}) and not @wip and not @phase6`;
const liveAuthArtifactDirectory = path.join(artifactDirectory, 'wp5.5');
const liveAuthReportPath = path.join(liveAuthArtifactDirectory, 'bdd-enr-004.json');
const liveWorkspaceArtifactDirectory = path.join(artifactDirectory, 'wp6.1');
const liveWorkspaceReportPath = path.join(liveWorkspaceArtifactDirectory, 'cucumber-report.json');
const liveTelemetryArtifactDirectory = path.join(artifactDirectory, 'ui-telemetry');
const liveTelemetryReportPath = path.join(liveTelemetryArtifactDirectory, 'cucumber-report.json');
const livePurgeArtifactDirectory = path.join(artifactDirectory, 'wp4.3');
const livePurgeReportPath = path.join(livePurgeArtifactDirectory, 'cucumber-report.json');
const wp25ReportPath = path.join(artifactDirectory, 'wp25-cucumber.json');
const wp35ReportPath = path.join(artifactDirectory, 'wp35-cucumber.json');
const wp62ArtifactDirectory = path.join(artifactDirectory, 'wp6.2');
const wp62ReportPath = path.join(wp62ArtifactDirectory, 'cucumber-report.json');
const wp63ArtifactDirectory = path.join(artifactDirectory, 'wp6.3');
const wp63ReportPath = path.join(wp63ArtifactDirectory, 'cucumber-report.json');

function retainProcessOutput(name, result) {
  writeFileSync(path.join(artifactDirectory, `${name}.stdout.log`), result.stdout ?? '', 'utf8');
  writeFileSync(path.join(artifactDirectory, `${name}.stderr.log`), result.stderr ?? '', 'utf8');
}

function runCucumber(profile, reportPath, tags) {
  const args = [cucumberCli, '--config', 'cucumber.cjs', '--profile', profile];
  if (tags) args.push('--tags', tags);
  args.push('--format', `json:"${reportPath.replaceAll('\\', '/') }"`);
  const result = spawnSync(process.execPath, args, {
    cwd: root,
    encoding: 'utf8',
    env: {
      ...process.env,
      NODE_ENV: 'test',
      RUNTIME_PROFILE: 'test',
      APP_ENV: 'test',
      DATA_MODE: 'test',
      SYNTHETIC_ONLY: 'true',
      AUTH_THROTTLE_HMAC_KEY: process.env.AUTH_THROTTLE_HMAC_KEY ?? Buffer.alloc(32, 0x61).toString('base64'),
      NODE_OPTIONS: [process.env.NODE_OPTIONS, '--import=tsx'].filter(Boolean).join(' '),
    },
  });
  retainProcessOutput(`cucumber-${profile}`, result);
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.error) console.error(`Cucumber profile ${profile} could not start: ${result.error.message}`);
  return result.status ?? (result.error ? 1 : 0);
}

function runLiveAuthBdd() {
  const runner = path.join(root, 'tools/run_wp5_5_live_bdd.mjs');
  const result = spawnSync(process.execPath, [runner], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
    env: {
      ...process.env,
      NODE_ENV: 'test',
      RUNTIME_PROFILE: 'test',
      APP_ENV: 'test',
      DATA_MODE: 'test',
      SYNTHETIC_ONLY: 'true',
      WP5_5_ARTIFACT_DIR: liveAuthArtifactDirectory,
      AUTH_THROTTLE_HMAC_KEY: process.env.AUTH_THROTTLE_HMAC_KEY ?? Buffer.alloc(32, 0x61).toString('base64'),
      NODE_OPTIONS: [process.env.NODE_OPTIONS, '--import=tsx'].filter(Boolean).join(' '),
    },
  });
  retainProcessOutput('live-wp5.5', result);
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.error) console.error(`WP5.5 live authentication runner could not start: ${result.error.message}`);
  return result.status ?? (result.error ? 1 : 0);
}

function runLiveWorkspaceBdd() {
  const runner = path.join(root, 'tools/run_wp6_1_bdd.mjs');
  const result = spawnSync(process.execPath, [runner], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
    env: {
      ...process.env,
      AUTH_THROTTLE_HMAC_KEY: process.env.AUTH_THROTTLE_HMAC_KEY ?? Buffer.alloc(32, 0x61).toString('base64'),
      WP6_1_EVIDENCE_DIR: path.relative(root, liveWorkspaceArtifactDirectory),
    },
  });
  retainProcessOutput('live-wp6.1', result);
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.error) console.error(`WP6.1 Cucumber runner could not start: ${result.error.message}`);
  return result.status ?? (result.error ? 1 : 0);
}

function runLiveTelemetryBdd() {
  const runner = path.join(root, 'tools/run_wp6_1_bdd.mjs');
  const result = spawnSync(process.execPath, [runner], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
    env: {
      ...process.env,
      AUTH_THROTTLE_HMAC_KEY: process.env.AUTH_THROTTLE_HMAC_KEY ?? Buffer.alloc(32, 0x61).toString('base64'),
      WP6_1_SCENARIO_SET: 'telemetry',
      WP6_1_EVIDENCE_DIR: path.relative(root, liveTelemetryArtifactDirectory),
    },
  });
  retainProcessOutput('live-ui-telemetry', result);
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.error) console.error(`Live UI telemetry runner could not start: ${result.error.message}`);
  return result.status ?? (result.error ? 1 : 0);
}

function runLivePurgeBdd() {
  const runner = path.join(root, 'tools/run_wp4_3_purge_bdd.mjs');
  const result = spawnSync(process.execPath, [runner], {
    cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
    env: { ...process.env, WP4_3_ARTIFACT_DIR: livePurgeArtifactDirectory },
  });
  retainProcessOutput('live-wp4.3-purge', result);
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.error) console.error(`WP4.3 disposable PostgreSQL BDD runner could not start: ${result.error.message}`);
  return result.status ?? (result.error ? 1 : 0);
}

function runLiveWp62Bdd() {
  const runner = path.join(root, 'tools/run_wp6_2_demo_tests.mjs');
  const result = spawnSync(process.execPath, [runner], {
    cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024,
    env: { ...process.env, WP6_2_EVIDENCE_DIR: path.relative(root, wp62ArtifactDirectory) },
  });
  retainProcessOutput('live-wp6.2', result);
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.error) console.error(`WP6.2 demo BDD runner could not start: ${result.error.message}`);
  return result.status ?? (result.error ? 1 : 0);
}

function runLiveWp63Bdd() {
  const runner = path.join(root, 'tools/run_wp6_3_bdd.mjs');
  const result = spawnSync(process.execPath, [runner], {
    cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024,
    env: { ...process.env, WP6_3_EVIDENCE_DIR: path.relative(root, wp63ArtifactDirectory) },
  });
  retainProcessOutput('live-wp6.3', result);
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.error) console.error(`WP6.3 live BDD runner could not start: ${result.error.message}`);
  return result.status ?? (result.error ? 1 : 0);
}

function runLivePrivacyBdd(profile, scenarioIds) {
  const reportPath = path.join(artifactDirectory, `${profile}-privacy-cucumber.json`);
  const tags = `(${scenarioIds.map((id) => `@${id}`).join(' or ')})`;
  return runCucumber(profile, reportPath, tags);
}

const validatorSummary = { ...runMetadata, profile_exit_codes: {}, validation_errors: [], passed: false };
try {
  if (workPackage) console.log(`Running ${workPackage}: ${selectedScenarios.length} mapped scenarios [${selectedScenarios.map((scenario) => scenario.id).join(', ')}]. Artifacts: ${artifactDirectory}`);
  const profile = workPackage === 'REM-WP2.5' ? 'wp25' : 'default';
  const purgeStatus = !workPackage || workPackage === 'REM-WP4.3' ? runLivePurgeBdd() : 0;
  const defaultStatus = workPackage === 'REM-WP4.3' ? 0 : runCucumber(profile, defaultReportPath, defaultTagExpression);
  const authStatus = workPackage ? 0 : runLiveAuthBdd();
  const workspaceStatus = workPackage ? 0 : runLiveWorkspaceBdd();
  const telemetryStatus = workPackage ? 0 : runLiveTelemetryBdd();
  const privacyStatuses = workPackage ? {} : Object.fromEntries([...livePrivacyOwners].map(([profile, ids]) => [profile, runLivePrivacyBdd(profile, ids)]));
  const ownerProfileStatuses = workPackage ? {} : {
    wp25: runCucumber('wp25', wp25ReportPath, `(${wp25Ids.map((id) => `@${id}`).join(' or ')})`),
    wp35: runCucumber('default', wp35ReportPath, `(${wp35Ids.map((id) => `@${id}`).join(' or ')})`),
    wp62: runLiveWp62Bdd(),
    wp63: runLiveWp63Bdd(),
  };
  validatorSummary.profile_exit_codes = {
    default: defaultStatus, live_auth: authStatus, live_workspace: workspaceStatus,
    live_telemetry: telemetryStatus, live_purge: purgeStatus, ...privacyStatuses, ...ownerProfileStatuses,
  };
  const reportLoadErrors = [];
  const readCucumberReport = (reportPath) => {
    try {
      return JSON.parse(readFileSync(reportPath, 'utf8'));
    } catch (error) {
      const message = `Phase 1 BDD report missing or invalid at ${reportPath}: ${error instanceof Error ? error.message : String(error)}`;
      console.error(message);
      reportLoadErrors.push(message);
      process.exitCode = 1;
      return [];
    }
  };
  const reports = [
    ...(workPackage === 'REM-WP4.3' ? readCucumberReport(livePurgeReportPath) : readCucumberReport(defaultReportPath)),
    ...(!workPackage ? readCucumberReport(livePurgeReportPath) : []),
    ...(!workPackage ? readCucumberReport(wp25ReportPath) : []),
    ...(!workPackage ? readCucumberReport(wp35ReportPath) : []),
    ...(!workPackage ? readCucumberReport(wp62ReportPath) : []),
    ...(!workPackage ? readCucumberReport(wp63ReportPath) : []),
    ...Object.keys(privacyStatuses).flatMap((profile) => readCucumberReport(path.join(artifactDirectory, `${profile}-privacy-cucumber.json`))),
    ...(workPackage ? [] : readCucumberReport(liveAuthReportPath)),
    ...(workPackage ? [] : readCucumberReport(liveWorkspaceReportPath)),
    ...(workPackage ? [] : readCucumberReport(liveTelemetryReportPath)),
  ];
  {
    const validationManifest = workPackage ? { ...manifest, scenarios: selectedScenarios } : { ...manifest, scenarios: phase1Scenarios };
    const errors = validatePhase1BddReport(reports, validationManifest);
    validatorSummary.validation_errors = [...reportLoadErrors, ...errors];
    if (errors.length) {
      for (const error of errors) console.error(`FAIL ${error}`);
      process.exitCode = 1;
    } else if (reportLoadErrors.length || defaultStatus !== 0 || authStatus !== 0 || workspaceStatus !== 0 || telemetryStatus !== 0 || purgeStatus !== 0
      || Object.values(privacyStatuses).some((status) => status !== 0) || Object.values(ownerProfileStatuses).some((status) => status !== 0)) {
      process.exitCode = 1;
    } else {
      validatorSummary.passed = true;
      console.log(workPackage
        ? `All ${selectedScenarios.length} selected ${workPackage} scenarios were executed and passed.`
        : `All ${phase1Scenarios.length} mandatory Phase 1 BDD scenarios were executed and passed; ${manifest.scenarios.length - phase1Scenarios.length} approved later-phase scenarios remain in the global inventory.`);
    }
  }
} finally {
  validatorSummary.finished_at = new Date().toISOString();
  validatorSummary.exit_code = process.exitCode ?? 0;
  writeFileSync(path.join(artifactDirectory, 'validator-summary.json'), `${JSON.stringify(validatorSummary, null, 2)}\n`, 'utf8');
  console.log(`BDD artifacts retained at ${artifactDirectory}`);
}
