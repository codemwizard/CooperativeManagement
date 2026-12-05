import type { ApiRuntimeConfig } from './runtime-config.js';

export interface DemoResetConfiguredScope {
  readonly actorId?: string;
  readonly tenantId?: string;
  readonly targetMarker?: string;
  readonly syntheticOnly?: boolean;
}

export interface DemoResetAuthenticatedSession {
  readonly userId: string;
  readonly tenantId: string;
}

export interface DemoResetTargetProof {
  readonly tenantId: string;
  readonly marker: string;
  readonly databaseIsDisposable: boolean;
  readonly dataIsSynthetic: boolean;
}

export type DemoResetAuthorizationFailure =
  | 'wrong_runtime_profile'
  | 'invalid_demo_mode'
  | 'demo_scope_unconfigured'
  | 'target_marker_unverified'
  | 'wrong_actor'
  | 'wrong_tenant';

export type DemoResetAuthorization =
  | { readonly allowed: true; readonly tenantId: string }
  | { readonly allowed: false; readonly reason: DemoResetAuthorizationFailure };

/**
 * WP6.2 fail-closed policy seam. It consumes only the authenticated session and
 * server-verified target proof; request bodies and VITE_DEMO never participate.
 * The caller must verify the target marker using a trusted server-side store
 * before passing targetProof to this function.
 */
export function authorizeDemoReset(input: {
  readonly runtime: ApiRuntimeConfig;
  readonly scope: DemoResetConfiguredScope;
  readonly session: DemoResetAuthenticatedSession | null;
  readonly targetProof: DemoResetTargetProof | null;
}): DemoResetAuthorization {
  if (input.runtime.runtimeProfile !== 'demo') {
    return { allowed: false, reason: 'wrong_runtime_profile' };
  }
  if (input.runtime.appEnv !== 'development' || input.runtime.dataMode !== 'test' || input.scope.syntheticOnly !== true) {
    return { allowed: false, reason: 'invalid_demo_mode' };
  }
  const { actorId, tenantId, targetMarker } = input.scope;
  if (!isUuid(actorId) || !isUuid(tenantId) || !targetMarker || !input.session) {
    return { allowed: false, reason: 'demo_scope_unconfigured' };
  }
  const proof = input.targetProof;
  if (!proof || !proof.databaseIsDisposable || !proof.dataIsSynthetic
    || proof.tenantId !== tenantId || proof.marker !== targetMarker) {
    return { allowed: false, reason: 'target_marker_unverified' };
  }
  if (input.session.userId !== actorId) {
    return { allowed: false, reason: 'wrong_actor' };
  }
  if (input.session.tenantId !== tenantId) {
    return { allowed: false, reason: 'wrong_tenant' };
  }
  return { allowed: true, tenantId };
}

function isUuid(value: string | undefined): value is string {
  return value !== undefined
    && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
