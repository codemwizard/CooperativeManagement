export interface Wp17EvidenceCommand {
  command: string;
  result: string;
  artifact?: string;
}

export interface Wp17EvidenceRecord {
  task_id: string;
  commit: string;
  status: Record<string, string>;
  commands: Wp17EvidenceCommand[];
  limitations: string[];
  reviewer?: string;
  [key: string]: unknown;
}

export interface FinalizeWp17EvidenceInput {
  record: Wp17EvidenceRecord;
  candidate: string;
  evidenceHead: string;
  finalArtifact: string;
  verificationPassed: boolean;
}

export interface FinalizeWp17EvidenceResult {
  record: Wp17EvidenceRecord;
  proof: string;
}

export function finalizeWp17Evidence(input: FinalizeWp17EvidenceInput): FinalizeWp17EvidenceResult;
