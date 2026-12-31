import Fastify, { type FastifyError, type FastifyInstance, type FastifyLoggerOptions, type FastifyPluginAsync, type FastifyReply, type FastifyRequest } from 'fastify';
import { apiErrorResponseSchema, apiErrorStatus, type ApiErrorCode } from '@symphony/contracts';
import type { ApiRuntimeConfig } from './runtime-config.js';

export interface ApiRouteComposition {
  readonly authentication?: FastifyPluginAsync;
  readonly commands?: FastifyPluginAsync;
  /** False when the runtime deliberately has no approved command adapters. */
  readonly commandsEnabled?: boolean;
  readonly workspace?: FastifyPluginAsync;
  readonly privacy?: FastifyPluginAsync;
  readonly identity?: FastifyPluginAsync;
  readonly identityWorkflows?: FastifyPluginAsync;
  readonly projectAssignments?: FastifyPluginAsync;
  readonly projectObservations?: FastifyPluginAsync;
  readonly sharedAllocations?: FastifyPluginAsync;
  readonly activities?: FastifyPluginAsync;
  readonly evidence?: FastifyPluginAsync;
  readonly assurancePolicy?: FastifyPluginAsync;
  readonly governance?: FastifyPluginAsync;
  readonly audioWorkflows?: FastifyPluginAsync;
  readonly procurement?: FastifyPluginAsync;
  readonly assets?: FastifyPluginAsync;
  readonly cashbook?: FastifyPluginAsync;
  readonly projectFinance?: FastifyPluginAsync;
  readonly requirementCatalogue?: FastifyPluginAsync;
  readonly buyerSales?: FastifyPluginAsync;
  readonly equipmentLifecycle?: FastifyPluginAsync;
  readonly businessPlans?: FastifyPluginAsync;
  readonly inventoryGenealogy?: FastifyPluginAsync;
  readonly sites?: FastifyPluginAsync;
  /** Server guarded synthetic demo fixture reset; UI build flags never authorize this route. */
  readonly demo?: FastifyPluginAsync;
  /** Session/pre-auth-token validation is supplied by the authentication composition. */
  verifyCsrf?(request: FastifyRequest): Promise<boolean>;
  /** Enforces persisted-session authentication and forced-change route restrictions. */
  authorize?(request: FastifyRequest): Promise<ApiErrorCode | undefined>;
  /** Rotate the current session after an authorized privilege/tenant change. */
  rotateSession?(request:FastifyRequest,reply:FastifyReply):Promise<string|undefined>;
}

export interface ApiReadinessCheck {
  readonly name: string;
  check(): Promise<boolean>;
}

export interface ApiServerOptions {
  readonly config: ApiRuntimeConfig;
  readonly routes?: ApiRouteComposition;
  readonly readinessChecks?: readonly ApiReadinessCheck[];
  /** Optional destination used by deployment logging and deterministic redaction verification. */
  readonly logStream?: FastifyLoggerOptions['stream'];
}

function sendError(reply: FastifyReply, code: ApiErrorCode): void {
  void reply.status(apiErrorStatus[code]).send(apiErrorResponseSchema.parse({ code }));
}

export function buildApiServer(options: ApiServerOptions): FastifyInstance {
  const app = Fastify({
    trustProxy: false,
    logger: {
      ...(options.logStream ? { stream: options.logStream } : {}),
      redact: {
        paths: [
          'req.headers.authorization',
          'req.headers.cookie',
          'req.headers.x-csrf-token',
          'req.body.credential',
          'req.body.userId',
          'req.body.email',
          'req.body.currentCredential',
          'req.body.newPassword',
          'req.body.password',
        ],
        censor: '[REDACTED]',
      },
    },
    bodyLimit: 1024 * 1024,
    ajv: {
      customOptions: {
        removeAdditional: false,
        coerceTypes: false,
        useDefaults: false,
        allErrors: true,
      },
    },
  });
  app.decorateRequest('authSession', null);
  app.decorate('rotateAuthSession', options.routes?.rotateSession ?? (async () => undefined));

  app.setErrorHandler(async (error: FastifyError, _request, reply) => {
    if (error.code === 'FST_ERR_CTP_BODY_TOO_LARGE') {
      sendError(reply, 'REQUEST_TOO_LARGE');
      return;
    }
    if (error.code === 'FST_ERR_CTP_INVALID_JSON_BODY') {
      sendError(reply, 'INVALID_JSON');
      return;
    }
    if (error.code === 'FST_ERR_CTP_INVALID_MEDIA_TYPE') {
      sendError(reply, 'UNSUPPORTED_MEDIA_TYPE');
      return;
    }
    if (error.validation) {
      sendError(reply, 'INVALID_REQUEST');
      return;
    }
    sendError(reply, 'INTERNAL_ERROR');
  });

  app.addHook('onRequest', async (request, reply) => {
    const contentEncoding = request.headers['content-encoding'];
    if (contentEncoding && contentEncoding.toLowerCase() !== 'identity') {
      sendError(reply, 'UNSUPPORTED_MEDIA_TYPE');
      return;
    }

    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) {
      const origin = request.headers.origin;
      if (!options.config.publicOrigin || origin !== options.config.publicOrigin) {
        sendError(reply, 'CSRF_REJECTED'); return;
      }
      const verified = await options.routes?.verifyCsrf?.(request).catch(() => false) ?? false;
      if (!verified) {
        sendError(reply, 'CSRF_REJECTED'); return;
      }
    }

    const denial = await options.routes?.authorize?.(request).catch(() => 'UNAUTHENTICATED' as const);
    if (denial) sendError(reply, denial);
  });

  app.get('/health/live', async (_request, reply) => {
    reply.header('Cache-Control', 'no-store, private');
    return { status: 'live' };
  });

  app.get('/health/ready', async (_request, reply) => {
    reply.header('Cache-Control', 'no-store, private');
    const commandRouteReady = options.routes?.commandsEnabled === false
      || options.routes?.commands !== undefined;
    const routeCompositionReady = options.routes?.authentication !== undefined
      && commandRouteReady
      && options.routes.verifyCsrf !== undefined
      && (options.routes.authorize !== undefined || options.config.runtimeProfile === 'test')
      && (options.routes.rotateSession !== undefined || options.config.runtimeProfile === 'test');
    const checks = options.readinessChecks ?? [];
    const checksReady = checks.length > 0
      && (await Promise.all(checks.map(async (check) => {
        try {
          return await check.check();
        } catch {
          return false;
        }
      }))).every(Boolean);
    const ready = routeCompositionReady && checksReady && options.config.publicOrigin !== undefined;
    if (!ready) {
      await reply.status(503).send({ status: 'not_ready' });
      return;
    }
    return { status: 'ready' };
  });

  if (options.routes?.authentication) app.register(options.routes.authentication);
  if (options.routes?.commands) app.register(options.routes.commands);
  if (options.routes?.workspace) app.register(options.routes.workspace);
  if (options.routes?.privacy) app.register(options.routes.privacy);
  if (options.routes?.identity) app.register(options.routes.identity);
  if (options.routes?.identityWorkflows) app.register(options.routes.identityWorkflows);
  if (options.routes?.projectAssignments) app.register(options.routes.projectAssignments);
  if (options.routes?.projectObservations) app.register(options.routes.projectObservations);
  if (options.routes?.sharedAllocations) app.register(options.routes.sharedAllocations);
  if (options.routes?.activities) app.register(options.routes.activities);
  if (options.routes?.evidence) app.register(options.routes.evidence);
  if (options.routes?.assurancePolicy) app.register(options.routes.assurancePolicy);
  if (options.routes?.governance) app.register(options.routes.governance);
  if (options.routes?.audioWorkflows) app.register(options.routes.audioWorkflows);
  if (options.routes?.procurement) app.register(options.routes.procurement);
  if (options.routes?.assets) app.register(options.routes.assets);
  if (options.routes?.cashbook) app.register(options.routes.cashbook);
  if (options.routes?.projectFinance) app.register(options.routes.projectFinance);
  if (options.routes?.requirementCatalogue) app.register(options.routes.requirementCatalogue);
  if (options.routes?.buyerSales) app.register(options.routes.buyerSales);
  if (options.routes?.equipmentLifecycle) app.register(options.routes.equipmentLifecycle);
  if (options.routes?.businessPlans) app.register(options.routes.businessPlans);
  if (options.routes?.inventoryGenealogy) app.register(options.routes.inventoryGenealogy);
  if (options.routes?.sites) app.register(options.routes.sites);
  if (options.routes?.demo) app.register(options.routes.demo);
  return app;
}
