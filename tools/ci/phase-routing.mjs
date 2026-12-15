import assert from 'node:assert/strict';

function validateRoutingManifest(manifest) {
  assert.ok(manifest && manifest.schema_version === 1, 'Routing manifest schema/version is invalid.');
  assert.match(manifest.version ?? '', /^\d+\.\d+\.\d+$/, 'Routing manifest version is invalid.');
  assert.ok(manifest.approval_reference, 'Routing manifest approval reference is required.');
  assert.ok(Array.isArray(manifest.routes) && manifest.routes.length > 0, 'Routing manifest must define routes.');
  const ids = new Set();
  for (const route of manifest.routes) {
    assert.ok(route.id && !ids.has(route.id), 'Routing route IDs must be present and unique.');
    ids.add(route.id);
    assert.doesNotThrow(() => new RegExp(route.pattern), `Route ${route.id} has an invalid regular expression.`);
    assert.equal(typeof route.shared_regression, 'boolean', `Route ${route.id} must declare shared regression behavior.`);
    assert.equal(typeof route.closure_verifiers, 'boolean', `Route ${route.id} must declare closure behavior.`);
  }
  assert.deepEqual(manifest.protected_refs, ['main', 'master'], 'Protected refs must explicitly include main and master.');
}

function routeResult({ eventName, sourceBranch, projectPhase, workPackage, phaseGate, isProtectedTarget, manifest }) {
  return {
    event: eventName,
    source_branch: sourceBranch,
    project_phase: projectPhase ?? 'unscoped',
    work_package: workPackage,
    protected_target: isProtectedTarget,
    shared_regression: true,
    phase_gate: phaseGate,
    manifest_version: manifest.version,
  };
}

export function classifyPhaseRoute(context, manifest, activePhase) {
  validateRoutingManifest(manifest);
  assert.ok(context && ['push', 'pull_request'].includes(context.eventName), 'Unsupported event for phase routing.');
  const sourceBranch = context.eventName === 'pull_request' ? context.headRef : context.refName;
  assert.ok(typeof sourceBranch === 'string' && sourceBranch.length > 0, 'Source branch is missing from event context.');
  assert.ok(!sourceBranch.startsWith('refs/') && !sourceBranch.includes('..'), 'Malformed source branch ref.');
  const protectedTarget = context.eventName === 'push'
    ? manifest.protected_refs.includes(sourceBranch)
    : manifest.protected_refs.includes(context.baseRef);

  const phase2ProductTokens = [...sourceBranch.matchAll(/wp-v5-(\d{2})-[a-z0-9]+/g)];
  const genericProductTokens = [...sourceBranch.matchAll(/(?:^|\/)wp-(\d{2})-[a-z0-9]+/g)];
  const processToken = /(?:^|\/)process(?:-|\/)/.test(sourceBranch);
  if (phase2ProductTokens.length > 1 || genericProductTokens.length > 1
      || ((phase2ProductTokens.length + genericProductTokens.length) > 0 && processToken)) {
    throw new Error(`Conflicting or multiple phase/WP/process selections in source branch: ${sourceBranch}`);
  }

  if (context.eventName === 'push' && manifest.protected_refs.includes(sourceBranch)) {
    assert.ok(activePhase, 'Active-phase manifest is required for protected branch pushes.');
    assert.equal(activePhase.schema_version, 1, 'Active-phase manifest schema is invalid.');
    assert.match(activePhase.version ?? '', /^\d+\.\d+\.\d+$/, 'Active-phase manifest version is invalid.');
    assert.ok(activePhase.approval_reference && activePhase.approval_reference !== 'PENDING_OWNER_APPROVAL', 'Active-phase approval is missing.');
    assert.ok(activePhase.effective_from && activePhase.effective_from !== 'PENDING_OWNER_APPROVAL', 'Active-phase effective date is missing.');
    assert.equal(activePhase.required_shared_regression, true, 'Active-phase manifest must require shared regression.');
    assert.match(activePhase.post_merge_gate ?? '', /^phase\d+-post-merge$/, 'Protected branch gate must be an aggregate post-merge gate.');
    assert.ok(Number.isInteger(activePhase.active_project_phase) && activePhase.active_project_phase > 0, 'Active project phase must be a positive integer.');
    assert.equal(activePhase.post_merge_gate, `phase${activePhase.active_project_phase}-post-merge`, 'Active-phase number and post-merge gate disagree.');
    assert.ok(activePhase.gate_manifest, 'Active-phase gate manifest reference is required.');
    assert.ok(!/closure|wp1\.7|predecessor/i.test(activePhase.post_merge_gate), 'Protected branch gate cannot select a historical closure verifier.');
    return routeResult({ eventName: context.eventName, sourceBranch, projectPhase: activePhase.active_project_phase, phaseGate: activePhase.post_merge_gate, isProtectedTarget: true, manifest });
  }

  let matches = [];
  for (const route of manifest.routes) {
    const match = new RegExp(route.pattern).exec(sourceBranch);
    if (match) matches.push({ route, match });
  }
  if (matches.length > 1) throw new Error(`Ambiguous phase route for source branch: ${sourceBranch}`);
  if (matches.length === 1) {
    const { route, match } = matches[0];
    if (route.id === 'unscoped-development' && /(?:^|[\/-])phase\d*(?:$|[\/-])|(?:^|[\/-])wp(?:-v5)?-?\d/i.test(sourceBranch)) {
      throw new Error(`Malformed, unsupported, or ambiguous phase/WP selection in source branch: ${sourceBranch}`);
    }
    const phase = Number(match.groups?.phase ?? match.groups?.phase2 ?? route.project_phase);
    const wpToken = match.groups?.wp;
    const wp = wpToken ? `${route.wp_prefix ?? ''}${wpToken}` : undefined;
    const phaseGate = route.phase_gate ?? route.phase_gate_template
      ?.replace('{phase}', String(phase))
      .replace('{wp}', wpToken ?? '');
    assert.ok(phaseGate, `Route ${route.id} did not resolve a phase gate.`);
    if (route.id === 'phase1') assert.equal(route.closure_verifiers, true, 'Phase 1 route must retain its closure verifier policy.');
    else assert.equal(route.closure_verifiers, false, 'Later-phase routes must not select historical closure verifiers.');
    return routeResult({ eventName: context.eventName, sourceBranch, projectPhase: Number.isFinite(phase) ? phase : undefined, workPackage: wp, phaseGate, isProtectedTarget: protectedTarget, manifest });
  }
  throw new Error(`Missing or unsupported phase/WP/process selection for source branch: ${sourceBranch}`);
}
