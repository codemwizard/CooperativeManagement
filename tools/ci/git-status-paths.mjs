export function parseGitPorcelainPaths(output) {
  return String(output).split('\0').filter(Boolean).map((entry) => entry.slice(3).replaceAll('\\', '/'));
}
