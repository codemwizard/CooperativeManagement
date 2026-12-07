export interface RequiredCommandResult {
  status: number | null;
  signal?: string | null;
  error?: Error;
}

export interface RequiredCommandOptions {
  spawn?: (...args: unknown[]) => unknown;
  cwd?: string;
  env?: NodeJS.ProcessEnv;
}

export function runRequiredCommand(
  command: string,
  args?: string[],
  options?: RequiredCommandOptions,
): Promise<RequiredCommandResult>;
