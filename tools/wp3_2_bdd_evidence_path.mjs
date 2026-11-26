import { isAbsolute, relative, resolve, sep } from 'node:path';

/** Build a non-overwriting, candidate- and run-specific WP3.2 BDD evidence directory. */
export function wp32EvidenceDirectory(root, candidateSha, startedAt) {
  if (!/^[0-9a-f]{40}$/i.test(candidateSha)) throw new TypeError('WP3.2 evidence requires a full candidate SHA');
  const time = new Date(startedAt);
  if (!Number.isFinite(time.getTime()) || time.toISOString() !== startedAt) {
    throw new TypeError('WP3.2 evidence requires a canonical ISO timestamp');
  }
  const runId = startedAt.replace(/[-:]/g, '').replace(/\.(\d{3})Z$/, '$1Z');
  const evidence = resolve(root, 'evidence', 'phase1', 'remediation', 'wp3.2', 'candidates', candidateSha.toLowerCase(), 'runs', runId, 'live-bdd');
  const rel = relative(resolve(root), evidence);
  if (isAbsolute(rel) || rel === '..' || rel.startsWith(`..${sep}`)) {
    throw new TypeError('WP3.2 evidence directory escaped the repository root');
  }
  return evidence;
}
