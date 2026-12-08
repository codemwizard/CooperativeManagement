export interface Phase1PredecessorEvidence {
  commit?: string;
  claims?: {
    coverage_limitations?: unknown;
  };
  commands?: Array<{
    command?: string;
    result?: string;
    artifact?: string;
  }>;
}

export function allowsHostedCandidateWithoutLocalObject(
  taskId: string,
  evidence: Phase1PredecessorEvidence | null | undefined,
): boolean;

export function closureProofArtifact(
  evidence: Phase1PredecessorEvidence | null | undefined,
  verifierScript: string,
): string | undefined;
