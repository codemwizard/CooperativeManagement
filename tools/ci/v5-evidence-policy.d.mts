export type V5EvidenceEntry = { path: string; bytes: Buffer | Uint8Array | string };
export const V5_EVIDENCE_LIMITS: Readonly<{ per_file_bytes: number; per_wp_bytes: number }>;
export function validateV5EvidenceEntries(entries: V5EvidenceEntry[], limits?: { per_file_bytes: number; per_wp_bytes: number }): {
  file_count: number;
  total_bytes: number;
  work_packages: Record<string, { file_count: number; total_bytes: number }>;
  limits: { per_file_bytes: number; per_wp_bytes: number };
};
export function readTrackedV5Evidence(root?: string): V5EvidenceEntry[];
