export interface V5WpStartReadiness {
  ready: boolean;
  work_package: string;
  scenario_ids: string[];
  blockers: string[];
}

export interface V5HostedExpectedRedSnapshotVerification {
  work_package: string;
  pointer_sha256: string;
  report_sha256: string;
  verified: true;
}

export function validateV5WpStartManifest(
  manifest: unknown,
  options?: { root?: string; inventory?: unknown },
): { selected: Array<{ scenario_id: string; [key: string]: unknown }>; inventory: unknown };

export function assessV5WpStartReadiness(
  manifest: unknown,
  options?: { root?: string; inventory?: unknown },
): V5WpStartReadiness;

export function v5WpPostGateMode(
  manifest: unknown,
): 'preflight' | 'implementation';

export function verifyV5HostedExpectedRedSnapshot(
  manifest: unknown,
  options?: { root?: string },
): V5HostedExpectedRedSnapshotVerification;
