import { buildApiServer } from './server.js';
import type { FastifyPluginAsync } from 'fastify';
import { loadApiRuntimeConfig, validateApiStartupPolicy } from './runtime-config.js';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { randomBytes } from 'node:crypto';
import pg from 'pg';
import { createAuthComposition } from './authentication-composition.js';
import { checkAuthorityScopeReadiness, PostgresConsentRepository, PostgresVerifiedFindingRepository, PostgresWorkspaceContextRepository } from '@symphony/db';
import { createWorkspaceContextRoutes } from './routes/workspace-context.js';
import { createConsentRoutes } from './routes/consent.js';
import { createWriteStream, type WriteStream } from 'node:fs';
import { createPostgresCommandComposition } from './command-composition.js';
import { createCommandRoutes } from './routes/commands.js';
import { createIdentifierRoutes } from './routes/identifiers.js';
import { checkOpenBaoIdentifierKeys, createIdentifierRepositoryFromEnvironment } from './identifier-key-composition.js';
import { PostgresMemberMutationRepository } from './member-mutation-repository.js';
import { createMemberRoutes } from './routes/members.js';
import { createDemoResetRoutes, createPostgresDemoResetTargetInspector, readDemoResetScope, resetPostgresDemoControlFixture } from './routes/demo-reset.js';
import { createMemberEnrollmentRoutes } from './routes/member-enrollment.js';
import { PostgresMemberEnrollmentRepository } from './member-enrollment-repository.js';
import { createIdentityWorkflowRoutes } from './routes/identity-workflows.js';
import { createSiteRoutes } from './routes/sites.js';
import { PostgresSiteRepository } from './site-repository.js';
import { createProjectAssignmentRoutes } from './routes/project-assignments.js';
import { createProjectObservationRoutes } from './routes/project-observations.js';
import { PostgresIdentityWorkflowRepository } from './identity-workflow-repository.js';
import { PostgresProjectAssignmentRepository } from './project-assignment-repository.js';
import { createSharedAllocationRoutes } from './routes/shared-allocations.js';
import { createActivityRoutes } from './routes/activities.js';
import { PostgresActivityRecordRepository } from './activity-repository.js';
import { PostgresSharedAllocationRepository } from './shared-allocation-repository.js';
import { PostgresEvidenceProvenanceRepository } from './evidence-provenance-repository.js';
import { createEvidenceRoutes } from './routes/evidence.js';
import { S3EvidenceObjectStore } from './evidence-object-store.js';
import { PostgresAssurancePolicyRepository } from './assurance-policy-repository.js';
import { createAssurancePolicyRoutes } from './routes/assurance-policy.js';
import { PostgresGovernanceRepository } from './governance-repository.js';
import { createGovernanceRoutes } from './routes/governance.js';
import { PostgresAudioWorkflowRepository } from './audio-workflow-repository.js';
import { createAudioWorkflowRoutes } from './routes/audio-workflows.js';
import { createProcurementRoutes } from './routes/procurement.js';
import { PostgresProcurementRepository } from './procurement-repository.js';
import { createAssetRoutes } from './routes/assets.js';
import { PostgresAssetRepository } from './asset-repository.js';
import { createCashbookRoutes } from './routes/cashbook.js';
import { PostgresCashbookRepository } from './cashbook-repository.js';
import { createProjectFinanceRoutes } from './routes/project-finance.js';
import { PostgresProjectFinanceRepository } from './project-finance-repository.js';
import { createRequirementCatalogueRoutes } from './routes/requirement-catalogue.js';
import { PostgresRequirementCatalogueRepository } from './requirement-catalogue-repository.js';
import { createBuyerSalesRoutes } from './routes/buyer-sales.js';
import { PostgresBuyerSalesRepository } from './buyer-sales-repository.js';
import { createEquipmentLifecycleRoutes } from './routes/equipment-lifecycle.js';
import { PostgresEquipmentLifecycleRepository } from './equipment-lifecycle-repository.js';
import { createBusinessPlanRoutes } from './routes/business-plans.js';
import { PostgresBusinessPlanRepository } from './business-plan-repository.js';
import { createInventoryGenealogyRoutes } from './routes/inventory-genealogy.js';
import { PostgresInventoryGenealogyRepository } from './inventory-genealogy-repository.js';

/** The runtime profile is checked before Fastify opens the listener. */
export async function startApi(environment: NodeJS.ProcessEnv = process.env): Promise<void> {
  const config = loadApiRuntimeConfig(environment);
  validateApiStartupPolicy(config, environment);
  if (!config.publicOrigin) throw new Error('PUBLIC_ORIGIN is required to start the authenticated API.');
  const databaseUrl = environment['DATABASE_URL'];
  if (!databaseUrl && config.runtimeProfile === 'test') {
    const app = buildApiServer({ config });
    await app.listen({ host: config.host, port: config.port });
    return;
  }
  if (!databaseUrl) throw new Error('DATABASE_URL is required to start the authenticated API.');
  const encodedKey = environment['AUTH_THROTTLE_HMAC_KEY']
    ?? (config.runtimeProfile === 'test' ? randomBytes(32).toString('base64') : undefined);
  if (!encodedKey || !/^[A-Za-z0-9+/]+={0,2}$/.test(encodedKey)) {
    throw new Error('AUTH_THROTTLE_HMAC_KEY must be base64 encoded key material.');
  }
  const throttleHmacKey = Buffer.from(encodedKey, 'base64');
  if (throttleHmacKey.length < 32 || throttleHmacKey.toString('base64').replace(/=+$/, '') !== encodedKey.replace(/=+$/, '')) {
    throw new Error('AUTH_THROTTLE_HMAC_KEY must decode to at least 32 bytes of valid base64 key material.');
  }
  const pool = new pg.Pool({ connectionString: databaseUrl, max: 20 });
  let authEvidenceLog: WriteStream | undefined;
  const authEvidenceLogPath = environment['WP5_5_API_LOG_PATH'];
  if (authEvidenceLogPath) authEvidenceLog = createWriteStream(authEvidenceLogPath, { flags: 'a' });
  const auth = createAuthComposition({ pool, config, throttleHmacKey });
  const commandApiEnabled = isSyntheticCommandRuntime(config.runtimeProfile, environment);
  const commands = commandApiEnabled ? createPostgresCommandComposition(environment) : undefined;
  const workspaceContext = new PostgresWorkspaceContextRepository(pool);
  const verifiedFindings = new PostgresVerifiedFindingRepository(pool);
  const identifierKeys = createIdentifierRepositoryFromEnvironment(pool, environment);
  const privacyRoutes: FastifyPluginAsync = async (fastify) => {
    await fastify.register(createConsentRoutes(new PostgresConsentRepository(pool)));
    await fastify.register(createIdentifierRoutes(identifierKeys.repository, { dataMode: config.dataMode === 'test' ? 'test' : 'real' }));
    await fastify.register(createMemberRoutes(new PostgresMemberMutationRepository(pool, identifierKeys.provider, identifierKeys.repository), workspaceContext, {
      dataMode: config.dataMode === 'test' ? 'test' : 'real',
    }));
  };
  const demoScope = readDemoResetScope(environment);
  const app = buildApiServer({
    config,
    routes: {
      authentication: auth.authentication, verifyCsrf: auth.verifyCsrf,
      authorize: auth.authorize, rotateSession: auth.rotateSession,
      ...(commands ? { commands: createCommandRoutes(commands) } : {}),
      identity: createMemberEnrollmentRoutes(new PostgresMemberEnrollmentRepository(pool)),
      identityWorkflows: createIdentityWorkflowRoutes(new PostgresIdentityWorkflowRepository(pool, identifierKeys.provider)),
      projectAssignments: createProjectAssignmentRoutes(new PostgresProjectAssignmentRepository(pool)),
      sites: createSiteRoutes(new PostgresSiteRepository(pool)),
      projectObservations: createProjectObservationRoutes(new PostgresProjectAssignmentRepository(pool)),
      sharedAllocations: createSharedAllocationRoutes(new PostgresSharedAllocationRepository(pool)),
        activities: createActivityRoutes(new PostgresActivityRecordRepository(pool)),
      evidence: createEvidenceRoutes(new PostgresEvidenceProvenanceRepository(pool), new S3EvidenceObjectStore()),
      assurancePolicy: createAssurancePolicyRoutes(new PostgresAssurancePolicyRepository(pool)),
      governance: createGovernanceRoutes(new PostgresGovernanceRepository(pool)),
      audioWorkflows: createAudioWorkflowRoutes(new PostgresAudioWorkflowRepository(pool,new S3EvidenceObjectStore(),{
        providerKey:environment['AUDIO_PROVIDER_KEY']??'provider-unselected',model:environment['AUDIO_PROVIDER_MODEL']??'provider-unselected',version:environment['AUDIO_PROVIDER_VERSION']??'provider-unselected',
        configurationState:environment['AUDIO_PROVIDER_APPROVED']==='true'?'provider_approved':'provider_unselected',
        async process(){throw new Error('No approved audio provider adapter is configured.');},
      })),
      procurement: createProcurementRoutes(new PostgresProcurementRepository(pool)),
      assets: createAssetRoutes(new PostgresAssetRepository(pool)),
      cashbook: createCashbookRoutes(new PostgresCashbookRepository(pool)),
      projectFinance: createProjectFinanceRoutes(new PostgresProjectFinanceRepository(pool)),
      requirementCatalogue: createRequirementCatalogueRoutes(new PostgresRequirementCatalogueRepository(pool)),
      buyerSales: createBuyerSalesRoutes(new PostgresBuyerSalesRepository(pool)),
      equipmentLifecycle: createEquipmentLifecycleRoutes(new PostgresEquipmentLifecycleRepository(pool)),
      businessPlans: createBusinessPlanRoutes(new PostgresBusinessPlanRepository(pool)),
      inventoryGenealogy: createInventoryGenealogyRoutes(new PostgresInventoryGenealogyRepository(pool)),
      commandsEnabled: commandApiEnabled,
      workspace: createWorkspaceContextRoutes(workspaceContext, verifiedFindings),
      privacy: privacyRoutes,
      ...(config.runtimeProfile === 'demo' ? { demo: createDemoResetRoutes({
        runtime: config,
        scope: demoScope,
        inspector: createPostgresDemoResetTargetInspector({
          pool, databaseUrl, scope: demoScope, syntheticOnly: environment['SYNTHETIC_ONLY'] === 'true',
        }),
        resetDemoTenant: (tenantId) => resetPostgresDemoControlFixture(pool, tenantId),
      }) } : {}),
    },
    ...(authEvidenceLog ? { logStream: authEvidenceLog } : {}),
    readinessChecks: [
      { name: 'postgres-auth', check: auth.healthCheck },
      { name: 'wp2.6-authority-scope', check: () => checkAuthorityScopeReadiness(pool) },
      { name: 'openbao-identifier-keys', check: () => checkOpenBaoIdentifierKeys(identifierKeys.provider) },
    ],
  });
  const shutdown = (): void => { void app.close().catch(() => undefined); };
  app.addHook('onClose', async () => {
    await pool.end();
    await commands?.close();
    if (authEvidenceLog) await new Promise<void>((resolveClose) => authEvidenceLog!.end(resolveClose));
    process.off('SIGTERM', shutdown);
    process.off('SIGINT', shutdown);
  });
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
  try {
    await app.listen({ host: config.host, port: config.port });
  } catch (error) {
    await app.close();
    throw error;
  }
}

/** Command handlers currently have approved encryption and denial-audit adapters only in synthetic test mode. */
export function isSyntheticCommandRuntime(
  runtimeProfile: string,
  environment: NodeJS.ProcessEnv,
): boolean {
  return runtimeProfile === 'test'
    && environment['NODE_ENV'] === 'test'
    && environment['DATA_MODE'] === 'test'
    && environment['SYNTHETIC_ONLY'] === 'true';
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await startApi();
}
