import { createHash } from 'node:crypto';

export interface PortableEvidencePackage {
  readonly schemaVersion: 'symphony-evidence-export-v1';
  readonly integrity: { readonly algorithm: 'SHA-256'; readonly manifestSha256: string; readonly digestKind: string };
  readonly records: readonly { readonly payload: unknown; readonly payloadSha256: string }[];
  readonly storageObjects: readonly { readonly objectKey: string; readonly contentBase64: string; readonly contentSha256: string; readonly byteLength: number }[];
  readonly [key: string]: unknown;
}

export function verifyPortableEvidencePackage(value: unknown): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { valid: false, errors: ['package_not_object'] };
  const bundle = value as Partial<PortableEvidencePackage>;
  if (bundle.schemaVersion !== 'symphony-evidence-export-v1' || !bundle.integrity || !Array.isArray(bundle.records)
    || !Array.isArray(bundle.storageObjects)) return { valid: false, errors: ['package_schema_invalid'] };
  const unsigned = { ...bundle } as Record<string, unknown>;
  delete unsigned['integrity'];
  if (createHash('sha256').update(JSON.stringify(unsigned)).digest('hex') !== bundle.integrity.manifestSha256) errors.push('manifest_digest_mismatch');
  for (const record of bundle.records) {
    if (createHash('sha256').update(JSON.stringify(record.payload)).digest('hex') !== record.payloadSha256) errors.push(`record_digest_mismatch:${String((record as { evidenceVersionId?: unknown }).evidenceVersionId ?? 'unknown')}`);
  }
  for (const object of bundle.storageObjects) {
    const bytes = Buffer.from(object.contentBase64, 'base64');
    if (bytes.byteLength !== object.byteLength || createHash('sha256').update(bytes).digest('hex') !== object.contentSha256) errors.push(`object_digest_mismatch:${object.objectKey}`);
  }
  return { valid: errors.length === 0, errors };
}
