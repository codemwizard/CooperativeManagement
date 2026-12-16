export type V5Scenario = {
  scenario_id: string;
  title: string;
  primary_requirement_id: string;
  covered_requirement_ids: string[];
  owning_qa_card: string;
  work_package: string;
  feature_paths: string[];
  step_definition_paths: string[];
  tags: string[];
  runner_profile: string;
  implementation_state: 'NOT_IMPLEMENTED' | 'IMPLEMENTED';
  test_readiness: 'NOT_EXECUTABLE' | 'EXECUTABLE';
};

export type V5AcceptanceInventory = {
  schema_version: number;
  version: string;
  status: string;
  source_baseline: string;
  feature_glob: string;
  step_definition_map_path: string;
  scenarios: V5Scenario[];
};

export const V5_FEATURE_GLOB: string;
export function buildV5AcceptanceInventory(root?: string): V5AcceptanceInventory;
export function validateV5AcceptanceInventory(inventory: V5AcceptanceInventory, root?: string): { scenario_count: number; scenario_ids: string[] };
