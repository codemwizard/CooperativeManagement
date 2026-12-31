export interface V5HostedExpectedRedSeedPlanItem {
  sourcePath: string;
  objectKey: string;
  bucket: string;
  bytes: number;
  sha256: string;
}

export function buildV5HostedExpectedRedSeedPlan(
  manifest: {
    durable_evidence?: { hosted_ci_snapshot?: string };
    expected_red: {
      accepted_evidence: {
        pointer_object_key: string;
        pointer_sha256: string;
      };
    };
  },
  options?: { root?: string },
): V5HostedExpectedRedSeedPlanItem[];

export function seedV5HostedExpectedRed(options?: {
  wpId?: string;
  root?: string;
  env?: NodeJS.ProcessEnv;
}): Promise<{
  skipped: boolean;
  work_package: string;
  reason?: string;
  bucket?: string;
  object_count?: number;
  pointer_sha256?: string;
  retrieved_and_verified?: boolean;
}>;
