/**
 * @symphony/domain
 * Pure TypeScript domain models and kernel
 */

export const VERSION = '0.1.0';

export * from './kernel/command-envelope.js';
export * from './kernel/command-result.js';
export * from './kernel/ports.js';
export * from './kernel/command-bus.js';
export * from './kernel/command-digest.js';
export * from './tenant/tenant-context.js';
export * from './identity/member-operating-profile.js';
export * from './identity/project-membership.js';
export * from './identity/project-observation.js';
export * from './projects/contribution-scope.js';
export * from './projects/activity-record.js';
export * from './projects/shared-allocation.js';
export * from './projects/shared-allocation-record.js';
export * from './privacy/identifier-blind-index.js';
export { OpenBaoIdentifierKeyProvider } from './privacy/openbao-identifier-key-provider.js';
export type { OpenBaoIdentifierKeyProviderOptions } from './privacy/openbao-identifier-key-provider.js';
export { OpenBaoRetentionKeyProvider } from './privacy/openbao-retention-key-provider.js';
export type { OpenBaoRetentionKeyProviderOptions } from './privacy/openbao-retention-key-provider.js';
export { RetentionLifecycleService, RetentionLifecycleError } from './privacy/retention-lifecycle-service.js';
export type { RetentionLifecycleRecord, RetentionLifecycleRepository, RetentionKeyDeletionPort } from './privacy/retention-lifecycle-service.js';
export { DataModeGuard } from './privacy/data-mode-guard.js';
export type { DataMode, DataModeGuardOptions, IdentifierType, ValidationResult } from './privacy/data-mode-guard.js';
export { LocalDevKeyProvider, PiiVaultError, createLocalDevKeyProviderFromEnv } from './privacy/key-provider.js';
export type { KeyProvider as PiiKeyProvider, KeyProviderMetadata, LocalDevKeyProviderOptions, PiiVaultErrorCode } from './privacy/key-provider.js';

export { evaluatePersonEnterpriseAuthority } from './identity/person-enterprise-authority.js';
export type { PersonEnterpriseAuthorityVersion, PersonEnterpriseAuthorityDecisionReason } from './identity/person-enterprise-authority.js';
