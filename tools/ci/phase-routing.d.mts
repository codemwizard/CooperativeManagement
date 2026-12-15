export type PhaseRouteContext = {
  eventName: 'push' | 'pull_request';
  refName?: string;
  headRef?: string;
  baseRef?: string;
  labels?: string[];
  inputs?: Record<string, unknown>;
};

export type PhaseRoutingManifest = {
  schema_version: number;
  version: string;
  approval_reference: string;
  protected_refs: string[];
  routes: Array<Record<string, unknown> & { id: string; pattern: string; shared_regression: boolean; closure_verifiers: boolean }>;
};

export type ActivePhaseManifest = {
  schema_version: number;
  version: string;
  active_project_phase: number;
  post_merge_gate: string;
  release_scope?: string;
  required_shared_regression: boolean;
  approval_reference: string;
  effective_from: string;
  gate_manifest: string;
};

export type PhaseRouteResult = {
  event: 'push' | 'pull_request';
  source_branch: string;
  project_phase: number | 'unscoped';
  work_package?: string;
  protected_target: boolean;
  shared_regression: true;
  phase_gate: string;
  manifest_version: string;
};

export function classifyPhaseRoute(context: PhaseRouteContext, manifest: PhaseRoutingManifest, activePhase?: ActivePhaseManifest): PhaseRouteResult;
