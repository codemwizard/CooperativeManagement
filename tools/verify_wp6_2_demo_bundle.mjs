import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const workspaceRoot = path.join(root, 'apps', 'workspace');
const outputDir = path.join(workspaceRoot, 'artifacts', 'wp6.2-production-bundle');
const evidenceDir = path.join(root, 'evidence', 'phase1', 'wp6.2');
mkdirSync(evidenceDir, { recursive: true });
const vite = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');
const build = spawnSync(process.execPath, [vite, 'build', workspaceRoot, '--config', path.join(workspaceRoot, 'vite.config.ts'), '--outDir', 'artifacts/wp6.2-production-bundle', '--emptyOutDir'], {
  cwd: root, encoding: 'utf8', windowsHide: true,
  env: { ...process.env, VITE_DEMO: 'true', RUNTIME_PROFILE: 'production', APP_ENV: 'production', DATA_MODE: 'real', SYNTHETIC_ONLY: 'false' },
});
const log = `${build.stdout ?? ''}${build.stderr ?? ''}`;
writeFileSync(path.join(evidenceDir, 'production-bundle-build.log'), log);
process.stdout.write(log);
if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);

function filesUnder(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    return entry.isDirectory() ? filesUnder(entryPath) : [entryPath];
  });
}

const files = filesUnder(outputDir).filter((file) => /\.(?:js|css|html)$/i.test(file));
const forbidden = ['data-testid="demo-panel"', 'Reset the synthetic demo fixture?', 'Reset unavailable', '/demo/reset', '/demo/status'];
const found = [];
for (const file of files) {
  const content = await import('node:fs/promises').then(({ readFile }) => readFile(file, 'utf8'));
  for (const fingerprint of forbidden) if (content.includes(fingerprint)) found.push({ file: path.relative(root, file), fingerprint });
}
const result = { status: found.length === 0 ? 'passed' : 'failed', build_profile: 'production', raw_build_flag: true, effective_demo_controls: false, scanned_assets: files.length, forbidden_fingerprints: found };
writeFileSync(path.join(evidenceDir, 'production-bundle-check.json'), `${JSON.stringify(result, null, 2)}\n`);
const resolvedWorkspaceRoot = path.resolve(workspaceRoot);
const resolvedOutputDir = path.resolve(outputDir);
if (!resolvedOutputDir.startsWith(`${resolvedWorkspaceRoot}${path.sep}`) || path.basename(resolvedOutputDir) !== 'wp6.2-production-bundle') {
  throw new Error('Refusing cleanup outside the generated WP6.2 production bundle directory.');
}
rmSync(resolvedOutputDir, { recursive: true, force: true });
console.log(JSON.stringify(result));
if (found.length) process.exit(1);
