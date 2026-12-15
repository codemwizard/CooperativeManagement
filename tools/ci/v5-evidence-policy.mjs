import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';

export const V5_EVIDENCE_LIMITS = Object.freeze({ per_file_bytes: 512 * 1024, per_wp_bytes: 2 * 1024 * 1024 });
const ALLOWED_EXTENSIONS = new Set(['.json', '.yaml', '.yml', '.md', '.txt', '.sha256']);

export function validateV5EvidenceEntries(entries, limits = V5_EVIDENCE_LIMITS) {
  assert.ok(Array.isArray(entries), 'V5 evidence entries must be an array.');
  const totals = new Map();
  const paths = new Set();
  let totalBytes = 0;
  for (const entry of entries) {
    const relativePath = String(entry.path ?? '').replaceAll('\\', '/');
    assert.match(relativePath, /^evidence\/v5\/wp-v5-(?:0[0-8])\//, `Evidence path is outside a V5 WP directory: ${relativePath}`);
    assert.ok(!relativePath.split('/').includes('..'), `Evidence path traversal is forbidden: ${relativePath}`);
    assert.ok(!paths.has(relativePath), `Duplicate evidence path: ${relativePath}`);
    paths.add(relativePath);
    assert.ok(!/(?:\.raw\.log|\.zip)$/i.test(relativePath), `Raw logs and archives are not permitted evidence files: ${relativePath}`);
    const extension = path.posix.extname(relativePath).toLowerCase();
    assert.ok(ALLOWED_EXTENSIONS.has(extension), `Evidence file extension is not approved: ${relativePath}`);
    const bytes = Buffer.isBuffer(entry.bytes) ? entry.bytes : Buffer.from(entry.bytes ?? '');
    assert.ok(bytes.length <= limits.per_file_bytes, `${relativePath} exceeds the 512 KiB individual evidence limit.`);
    let text;
    try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
    catch { throw new Error(`${relativePath} contains binary or invalid UTF-8 evidence.`); }
    assert.ok(!text.includes('\0'), `${relativePath} contains binary data.`);
    assert.doesNotMatch(text, /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/i, `${relativePath} contains a private key.`);
    assert.doesNotMatch(text, /(?:OPENBAO_TOKEN|(?:DATABASE|MIGRATION|PHASE1_TEST_ADMIN)_DATABASE_URL|(?:API|ACCESS|REFRESH)_TOKEN|CLIENT_SECRET|(?:AWS|V5_EVIDENCE_S3)_(?:ACCESS_KEY_ID|SECRET_ACCESS_KEY))\s*["']?\s*[:=]\s*["']?(?!\[REDACTED\]|<redacted>)[^\s,"']+/i, `${relativePath} appears to contain a credential or secret.`);
    assert.doesNotMatch(text, /postgres(?:ql)?:\/\/[^\s/@:]+:[^\s/@]+@/i, `${relativePath} contains credentials in a database URL.`);
    const wp = relativePath.split('/')[2];
    const nextTotal = (totals.get(wp) ?? 0) + bytes.length;
    assert.ok(nextTotal <= limits.per_wp_bytes, `${wp} exceeds the 2 MiB aggregate evidence limit.`);
    totals.set(wp, nextTotal);
    totalBytes += bytes.length;
  }
  return {
    file_count: paths.size,
    total_bytes: totalBytes,
    work_packages: Object.fromEntries([...totals].sort(([left], [right]) => left.localeCompare(right)).map(([wp, bytes]) => [wp, { file_count: entries.filter((entry) => entry.path.replaceAll('\\', '/').split('/')[2] === wp).length, total_bytes: bytes }])),
    limits: { ...limits },
  };
}

export function readTrackedV5Evidence(root = process.cwd()) {
  const output = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', 'evidence/v5'], { cwd: root, encoding: 'utf8' });
  return output.split(/\r?\n/).filter(Boolean).map((relativePath) => ({
    path: relativePath,
    bytes: readFileSync(path.join(root, relativePath)),
  }));
}
