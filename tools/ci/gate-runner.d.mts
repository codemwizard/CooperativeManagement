export type GateCommand = {
  command: string;
  purpose: string;
  scope: string;
  expected_result: string;
  environment_loading: string;
  timeout_seconds: number;
  raw_evidence: string;
  structured_evidence: string;
  retention_class: string;
};

export type GateManifest = {
  schema_version?: number;
  version?: string;
  gate_id: string;
  owner?: string;
  approving_authority?: string;
  scope?: string;
  commands: GateCommand[];
};

export type GateRunResult = { status?: number | null; stdout?: string; stderr?: string; error?: Error };
export function validateGateManifests(root?: string): Record<string, GateManifest>;
export function runGateManifest(manifest: GateManifest, options?: {
  cwd?: string;
  env?: NodeJS.ProcessEnv;
  run?: (command: string, options: { entry: GateCommand; env: NodeJS.ProcessEnv; cwd: string }) => GateRunResult | Promise<GateRunResult>;
}): Promise<void>;
