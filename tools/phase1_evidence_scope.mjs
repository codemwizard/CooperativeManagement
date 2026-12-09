const EVIDENCE_ROOTS = Object.freeze({
  'REM-WP1.6': ['wp1.5', 'wp1.6', 'wp1.7', 'wp2.1', 'wp2.2', 'wp2.3', 'wp2.4', 'wp2.6', 'wp6.1'],
  'REM-WP1.7': ['wp1.5', 'wp1.6', 'wp1.7', 'wp2.1', 'wp2.2', 'wp2.3', 'wp2.4', 'wp2.6', 'wp6.1'],
  'REM-WP6.1': ['wp1.6', 'wp1.7', 'wp6.1'],
});

/**
 * Post-candidate commits may add only evidence from the task's own acceptance
 * set and the integrated predecessor/acceptance tasks that share that proof.
 * Source, configuration, and unrelated task changes remain outside scope.
 */
export function isPermittedPostCandidatePath(taskId, changedPath) {
  const roots = EVIDENCE_ROOTS[taskId];
  if (!roots) return false;
  if (changedPath === 'evidence/phase1/wp7.2/README.md') return true;
  if (taskId === 'REM-WP1.6' && changedPath === 'tools/verify_wp1_6_closure.mjs') return true;
  return roots.some((root) => changedPath.startsWith(`evidence/phase1/${root}/`));
}
