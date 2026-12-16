import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { classifyPhaseRoute } from '../../tools/ci/phase-routing.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const manifest = JSON.parse(readFileSync(path.join(root, 'tools/ci/phase-routing-manifest.json'), 'utf8'));

describe('phase routing contract', () => {
  it.each([
    ['push', 'codex/phase1-fix-evidence', undefined, 'phase1-closure', 1, undefined],
    ['pull_request', undefined, 'feature/phase1-wp7-fix', 'phase1-closure', 1, undefined],
    ['push', 'codex/phase2/wp-v5-00-tenant-foundation', undefined, 'v5-wp-00', 2, 'WP-V5-00'],
    ['pull_request', undefined, 'feature/phase2/wp-v5-08-hardening', 'v5-wp-08', 2, 'WP-V5-08'],
    ['push', 'codex/phase2/process-ci-routing', undefined, 'phase2-process', 2, undefined],
    ['pull_request', undefined, 'phase2/process/ci-routing', 'phase2-process', 2, undefined],
    ['push', 'feature/phase10/wp-03-new-work', undefined, 'phase-10-wp-03', 10, 'WP-03'],
  ])('classifies %s source branch %s %s', (eventName, refName, headRef, expectedGate, expectedPhase, expectedWp) => {
    const route = classifyPhaseRoute({ eventName: eventName as 'push' | 'pull_request', refName, headRef, baseRef: 'main' }, manifest);
    expect(route.phase_gate).toBe(expectedGate);
    expect(route.project_phase).toBe(expectedPhase);
    expect(route.work_package ?? undefined).toBe(expectedWp);
    expect(route.source_branch).toBe(eventName === 'pull_request' ? headRef : refName);
    expect(route.manifest_version).toBe(manifest.version);
  });

  it('uses the PR head and never lets base branch, labels, or dispatch inputs select the gate', () => {
    const route = classifyPhaseRoute({
      eventName: 'pull_request', refName: '12/merge', headRef: 'codex/phase2/process-ci-routing',
      baseRef: 'phase1/closeout', labels: ['phase1'], inputs: { phase: '1' },
    }, manifest);
    expect(route.phase_gate).toBe('phase2-process');
    expect(route.source_branch).toBe('codex/phase2/process-ci-routing');
  });

  it.each([
    ['push', 'codex/phase2', undefined],
    ['push', 'codex/phase2/wp-v5-00-foundation-wp-v5-01-extra', undefined],
    ['push', 'codex/phase2/process-ci-wp-v5-00-mixed', undefined],
    ['pull_request', undefined, 'codex/phase2/wp-v5-09-invalid'],
    ['push', 'codex/phase10x/wp-03-invalid', undefined],
  ])('rejects incomplete or ambiguous selection: %s %s %s', (eventName, refName, headRef) => {
    expect(() => classifyPhaseRoute({ eventName: eventName as 'push' | 'pull_request', refName, headRef }, manifest)).toThrow(/phase|selection|branch|unsupported/i);
  });

  it('uses active-phase selection for protected pushes and refuses missing or inconsistent active manifests', () => {
    const active = JSON.parse(readFileSync(path.join(root, 'tools/ci/active-phase.json'), 'utf8'));
    expect(active.approval_reference).toContain('SYMPHONY-AUTH-OVERRIDE-001');
    expect(active.effective_from).toBe('2026-12-14');
    expect(classifyPhaseRoute({ eventName: 'push', refName: 'main' }, manifest, active).phase_gate).toBe('phase2-post-merge');
    expect(() => classifyPhaseRoute({ eventName: 'push', refName: 'main' }, manifest)).toThrow(/active.phase/i);
    const approved = { ...active, approval_reference: 'TEST-APPROVAL', effective_from: '2026-12-15' };
    expect(classifyPhaseRoute({ eventName: 'push', refName: 'main' }, manifest, approved).phase_gate).toBe(approved.post_merge_gate);
    expect(() => classifyPhaseRoute({ eventName: 'push', refName: 'main' }, manifest, { ...active, active_project_phase: 1 })).toThrow(/active.phase|schema|gate/i);
  });

  it('rejects malformed route and gate manifest contracts instead of falling back', () => {
    expect(() => classifyPhaseRoute({ eventName: 'pull_request', headRef: 'codex/phase2/process-ci' }, { ...manifest, version: '' })).toThrow(/manifest|version/i);
    expect(() => classifyPhaseRoute({ eventName: 'pull_request', headRef: 'codex/phase2/process-ci' }, { ...manifest, routes: [] })).toThrow(/route|manifest/i);
  });
});
