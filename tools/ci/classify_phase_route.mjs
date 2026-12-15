import { appendFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { classifyPhaseRoute } from './phase-routing.mjs';

const eventName = process.env.GITHUB_EVENT_NAME;
const context = {
  eventName: process.env.ROUTE_EVENT_NAME ?? eventName,
  refName: process.env.ROUTE_REF_NAME ?? process.env.GITHUB_REF_NAME,
  headRef: process.env.ROUTE_HEAD_REF ?? process.env.GITHUB_HEAD_REF,
  baseRef: process.env.ROUTE_BASE_REF ?? process.env.GITHUB_BASE_REF,
};
const routingPath = path.resolve('tools/ci/phase-routing-manifest.json');
const activePath = path.resolve('tools/ci/active-phase.json');
const manifest = JSON.parse(readFileSync(routingPath, 'utf8'));
const active = JSON.parse(readFileSync(activePath, 'utf8'));

try {
  const result = classifyPhaseRoute(context, manifest, active);
  console.log(JSON.stringify(result, null, 2));
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `route=${JSON.stringify(result)}\nphase_gate=${result.phase_gate}\n`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
    '## CI routing decision', '',
    `- Source branch: \`${result.source_branch}\``,
    `- Project phase: \`${result.project_phase}\``,
    `- Work package: \`${result.work_package ?? 'process/general'}\``,
    `- Selected gate: \`${result.phase_gate}\``,
    `- Routing manifest: \`${result.manifest_version}\``,
  ].join('\n') + '\n');
} catch (error) {
  console.error(error?.message ?? error);
  process.exitCode = 1;
}
