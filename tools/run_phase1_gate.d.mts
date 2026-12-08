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
}): Promise<void>;
