export function resolveTestMigrationEnvironment(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv;
export function runTestDatabaseMigrations(options?: {
  env?: NodeJS.ProcessEnv;
  spawn?: (
    command: string,
    args: string[],
    options: { cwd: string; env: NodeJS.ProcessEnv; encoding: 'utf8'; stdio: 'inherit' },
  ) => { status: number | null; error?: Error };
}): number;
