export type MigrationMembershipPool = {
  query(sql: string, values?: unknown[]): Promise<{ rows: Array<Record<string, unknown>> }>;
  end(): Promise<void>;
};

export const PHASE1_GATE_COMMANDS: string[];
export function withLocalTestMigrationMembership<T>(
  baseEnv: NodeJS.ProcessEnv,
  fn: () => Promise<T>,
  options?: { Pool?: new (options: { connectionString: string; connectionTimeoutMillis: number }) => MigrationMembershipPool },
): Promise<T>;
export function withLocalPhase1GateEnvironment<T>(fn: (environment: NodeJS.ProcessEnv) => Promise<T>, baseEnv?: NodeJS.ProcessEnv): Promise<T>;
export function runPhase1Gate(options?: Record<string, unknown>): Promise<void>;
