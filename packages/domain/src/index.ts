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
export * from './privacy/identifier-blind-index.js';
export { OpenBaoIdentifierKeyProvider } from './privacy/openbao-identifier-key-provider.js';
export type { OpenBaoIdentifierKeyProviderOptions } from './privacy/openbao-identifier-key-provider.js';
export { DataModeGuard } from './privacy/data-mode-guard.js';
export type { DataMode, DataModeGuardOptions, IdentifierType, ValidationResult } from './privacy/data-mode-guard.js';
export { LocalDevKeyProvider, PiiVaultError, createLocalDevKeyProviderFromEnv } from './privacy/key-provider.js';
export type { KeyProvider as PiiKeyProvider, KeyProviderMetadata, LocalDevKeyProviderOptions, PiiVaultErrorCode } from './privacy/key-provider.js';
