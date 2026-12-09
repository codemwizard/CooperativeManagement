export type Phase1GateRunner = (
  command: string,
  args: string[],
  options?: { cwd?: string; env?: NodeJS.ProcessEnv },
) => unknown | Promise<unknown>;

export const PHASE1_GATE_COMMANDS: readonly string[];

export function runPhase1Gate(options?: {
  candidateSha?: string;
  wp17CandidateSha?: string;
  run?: Phase1GateRunner;
  env?: NodeJS.ProcessEnv;
}): Promise<void>;

export function withLocalPhase1GateEnvironment<T>(
  fn: (env: NodeJS.ProcessEnv) => Promise<T>,
  baseEnv?: NodeJS.ProcessEnv,
): Promise<T>;
