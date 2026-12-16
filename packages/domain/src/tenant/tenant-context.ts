/** Trusted tenant identity supplied by authenticated server composition. */
export interface TrustedTenantPrincipal {
  readonly actorUserId: string;
  readonly tenantId: string;
}

/** A persisted or emitted domain object that belongs to exactly one tenant. */
export interface TenantOwned {
  readonly tenantId: string;
}

/**
 * Domain transitions must not move state or events across the tenant selected
 * from the trusted command context. Repositories and PostgreSQL RLS remain
 * independent defence-in-depth boundaries.
 */
export function transitionBelongsToTenant<TAggregate extends TenantOwned, TEvent extends TenantOwned>(
  trustedTenantId: string,
  aggregate: TAggregate,
  events: readonly TEvent[],
): boolean {
  return aggregate.tenantId === trustedTenantId
    && events.every((event) => event.tenantId === trustedTenantId);
}
