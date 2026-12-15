export interface V5WpStartReadiness {
  ready: boolean;
  work_package: string;
  scenario_ids: string[];
  blockers: string[];
}

export function validateV5WpStartManifest(
  manifest: unknown,
  options?: { root?: string; inventory?: unknown },
): { selected: Array<{ scenario_id: string; [key: string]: unknown }>; inventory: unknown };

export function assessV5WpStartReadiness(
  manifest: unknown,
  options?: { root?: string; inventory?: unknown },
): V5WpStartReadiness;
