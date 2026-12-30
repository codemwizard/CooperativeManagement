export function v5ReentryNamespace(workPackage: string, reentryId: string): { readonly evidence: string; readonly artifacts: string };
export function v5ReentryEvidencePaths(manifest: { work_package: string; reentry_id: string }): Readonly<{
  report: string;
  result: string;
  summary: string;
  pointer: string;
  evidenceReport: string;
  evidenceResult: string;
  evidenceSummary: string;
  evidencePointer: string;
}>;
export function resolveV5ReentryManifestPath(root: string, manifestPath: string): string;
export function validateV5ReentryManifest(manifest: any, options?: { root?: string; inventory?: any }): {
  work_package: string;
  reentry_id: string;
  status: string;
  scenario_ids: string[];
  prior_exit_sha: string;
};
