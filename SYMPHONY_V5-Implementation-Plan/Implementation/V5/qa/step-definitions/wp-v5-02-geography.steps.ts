import assert from 'node:assert/strict';
import { After, Before, defineStep, World, setWorldConstructor } from '@cucumber/cucumber';
import { buildApiServer } from '../../../../../apps/api/src/server.js';
import type { ApiRuntimeConfig } from '../../../../../apps/api/src/runtime-config.js';

interface ScenarioContract {
  readonly method: 'POST' | 'PATCH';
  readonly path: string;
  readonly status: number;
  readonly fields: readonly string[];
  readonly values?: Readonly<Record<string, unknown>>;
  readonly payload: Readonly<Record<string, unknown>>;
}

const tenantId = '00000000-0000-4000-8000-000000000521';
const creatorProfileId = '00000000-0000-4000-8000-000000000522';
const projectId = '00000000-0000-4000-8000-000000000523';
const siteId = '00000000-0000-4000-8000-000000000524';
const areaId = '00000000-0000-4000-8000-000000000525';
const authorityId = '00000000-0000-4000-8000-000000000526';

const contracts: Record<string, ScenarioContract> = {
  'AT-006': { method: 'POST', path: `/projects/${projectId}/sites`, status: 201,
    fields: ['projectId', 'siteId', 'siteUseRole', 'authorityStatus'],
    values: { projectId, siteUseRole: 'activity_hub', authorityStatus: 'valid' },
    payload: { siteId, siteUseRole: 'activity_hub', authorityId } },
  'AT-007': { method: 'POST', path: `/projects/${projectId}/sites`, status: 201,
    fields: ['projectId', 'siteId', 'siteUseRole', 'associationId'],
    values: { projectId, siteId, siteUseRole: 'core' },
    payload: { siteId, siteUseRole: 'core', authorityId } },
  'AT-010': { method: 'POST', path: '/shared-allocations', status: 201,
    fields: ['allocationId', 'sourceActivityId', 'lines', 'reconciled'],
    values: { sourceActivityId: '00000000-0000-4000-8000-000000000530', reconciled: true },
    payload: { sourceActivityId: '00000000-0000-4000-8000-000000000530', lines: [
      { projectId, quantity: 60, basis: 'quantity' },
      { projectId: '00000000-0000-4000-8000-000000000531', quantity: 40, basis: 'quantity' },
    ] } },
  'AT-011': { method: 'POST', path: '/land-use-authorities', status: 201,
    fields: ['authorityId', 'holderId', 'grantor', 'coveredArea', 'effectiveFrom', 'validationStatus'],
    values: { holderId: creatorProfileId, validationStatus: 'pending_review' },
    payload: { holderId: creatorProfileId, grantor: 'synthetic_landholder_011', siteId, areaId,
      coveredArea: { type: 'Polygon', coordinates: [[[28, -15], [28.001, -15], [28.001, -15.001], [28, -15.001], [28, -15]]] },
      effectiveFrom: '2026-12-01', evidenceType: 'lease', evidenceRef: 'SYN-LAND-AUTHORITY-011' } },
  'AT-013': { method: 'POST', path: `/projects/${projectId}/funding`, status: 201,
    fields: ['projectId', 'fundingArrangementId', 'fundingSource', 'ownerProfileId'],
    values: { projectId, ownerProfileId: creatorProfileId },
    payload: { fundingSource: 'synthetic_grant_013', amount: 10000, currency: 'ZMW' } },
  'AT-030': { method: 'POST', path: `/projects/${projectId}/activate`, status: 200,
    fields: ['projectId', 'status', 'eligibilityAssessmentId'],
    values: { projectId, status: 'active' },
    payload: { eligibilityAssessmentId: '00000000-0000-4000-8000-000000000532' } },
  'AT-031': { method: 'POST', path: '/land-eligibility/overlap-reviews', status: 201,
    fields: ['reviewId', 'finding', 'authorityAssessments'],
    values: { finding: 'review_required' },
    payload: { leftProjectId: projectId, rightProjectId: '00000000-0000-4000-8000-000000000533',
      overlappingSiteId: siteId, authorityIds: [authorityId, '00000000-0000-4000-8000-000000000534'] } },
  'AT-059': { method: 'POST', path: '/land-eligibility/assessments', status: 201,
    fields: ['assessmentId', 'creatorProfileId', 'thresholdHectares', 'qualifies', 'components'],
    values: { creatorProfileId, thresholdHectares: 5, qualifies: true },
    payload: { creatorProfileId, projectId, thresholdPolicyId: 'synthetic-configured-threshold',
      components: [{ siteId, areaId, hectares: 5, contiguous: true, useRole: 'core', authorityId }] } },
  'AT-061': { method: 'POST', path: `/projects/${projectId}/sites`, status: 201,
    fields: ['projectId', 'siteId', 'associationId', 'fundingArrangementIds'],
    values: { projectId, siteId },
    payload: { siteId, siteUseRole: 'core', authorityId, fundingArrangementId: '00000000-0000-4000-8000-000000000535' } },
  'AT-063': { method: 'POST', path: '/exchange/projection-runs', status: 201,
    fields: ['projectionRunId', 'recipientOrganizationId', 'sourceAuthorizationId', 'liveDisclosureEnabled'],
    values: { liveDisclosureEnabled: false },
    payload: { projectId, recipientOrganizationId: '00000000-0000-4000-8000-000000000536',
      sourceAuthorizationId: 'SYN-DISCLOSURE-AUTH-063', profileId: 'synthetic-minimal-project-profile' } },
  'AT-066': { method: 'POST', path: '/provider/submissions', status: 201,
    fields: ['submissionId', 'taskId', 'reviewState', 'sourcePackageDigest'],
    values: { reviewState: 'pending_review' },
    payload: { taskId: '00000000-0000-4000-8000-000000000537', sourcePackageDigest: 'sha256:synthetic-v5-provider-066',
      response: { remediationEvidenceRef: 'SYN-REMEDIATION-066' } } },
  'AT-078': { method: 'POST', path: '/sites', status: 201,
    fields: ['siteId', 'tenantId', 'description', 'geometry', 'areaHectares', 'use', 'source', 'effectiveFrom', 'areas', 'authorities'],
    values: { tenantId, areaHectares: 5, source: 'synthetic_field_survey' },
    payload: { tenantId, creatorProfileId, description: 'Synthetic cooperative core site',
      geometry: { type: 'Polygon', coordinates: [[[28, -15], [28.001, -15], [28.001, -15.001], [28, -15.001], [28, -15]]] },
      areaHectares: 5, use: 'agriculture', source: 'synthetic_field_survey', effectiveFrom: '2026-12-01',
      areas: [{ areaId, name: 'Synthetic core field', areaHectares: 5, use: 'crop_production' }],
      authorities: [{ holderId: creatorProfileId, grantor: 'synthetic_landholder_078', coveredArea: areaId,
        evidenceType: 'lease', evidenceRef: 'SYN-LAND-AUTHORITY-078', validationStatus: 'pending_review' }] } },
  'AT-079': { method: 'POST', path: `/projects/${projectId}/lifecycle`, status: 200,
    fields: ['projectId', 'previousStatus', 'status', 'lifecycleEventId', 'accessPolicyVersion'],
    values: { projectId, status: 'paused' },
    payload: { transition: 'pause', reason: 'synthetic seasonal pause 079' } },
};

interface GeographyWorld extends World {
  scenarioId?: string;
  actionText?: string;
  assertionText?: string;
  contract?: ScenarioContract;
  app?: ReturnType<typeof buildApiServer>;
  response?: { statusCode: number; json(): unknown };
}

class V5GeographyWorld extends World implements GeographyWorld {
  scenarioId?: string;
  actionText?: string;
  assertionText?: string;
  contract?: ScenarioContract;
  app?: ReturnType<typeof buildApiServer>;
  response?: GeographyWorld['response'];
}

setWorldConstructor(V5GeographyWorld);

Before(function (this: GeographyWorld, { pickle, gherkinDocument }) {
  this.scenarioId = pickle.tags.map((tag) => tag.name.replace(/^@/, '')).find((tag) => /^AT-\d{3}$/.test(tag));
  assert.ok(this.scenarioId && contracts[this.scenarioId], 'WP-V5-02 requires an explicit API contract for each selected scenario.');
  const scenario = gherkinDocument.feature?.children.map((child) => child.scenario).find((item) => item?.name === pickle.name);
  assert.ok(scenario, `${this.scenarioId}: source Gherkin scenario must be available to the contract runner.`);
  const action = scenario.steps.find((step) => step.keyword.trim() === 'When');
  assert.ok(action, `${this.scenarioId}: scenario must declare an action.`);
  this.actionText = action.text;
  this.assertionText = scenario.steps.at(-1)?.text;
  assert.ok(this.assertionText, `${this.scenarioId}: scenario must end with an acceptance assertion.`);
  this.contract = contracts[this.scenarioId];

  const config = { dataMode: 'test', runtimeProfile: 'test', host: '127.0.0.1', port: 0,
    publicOrigin: 'http://v5-test.local' } as ApiRuntimeConfig;
  this.app = buildApiServer({ config, routes: { verifyCsrf: async () => true,
    authorize: async (request) => {
      request.authSession = { tenantId, userId: creatorProfileId, sessionId: 'wp-v5-02-synthetic-session' } as never;
    },
  } });
});

After(async function (this: GeographyWorld) {
  await this.app?.close();
});

defineStep(/(.+)/, async function (this: GeographyWorld, text: string) {
  assert.ok(this.scenarioId && this.contract && this.app, 'WP-V5-02 scenario setup must complete before its steps run.');
  if (text === this.actionText) {
    this.response = await this.app.inject({ method: this.contract.method, url: this.contract.path,
      payload: this.contract.payload,
      headers: { origin: 'http://v5-test.local', 'idempotency-key': `wp-v5-02-${this.scenarioId?.toLowerCase()}` },
    });
    assert.ok(this.response.statusCode < 500,
      `${this.scenarioId}: infrastructure failure is not expected-red evidence (HTTP ${this.response.statusCode}).`);
    return;
  }
  if (text !== this.assertionText) return;

  assert.ok(this.response, `${this.scenarioId}: action did not produce an API response.`);
  assert.equal(this.response.statusCode, this.contract.status,
    `${this.scenarioId}: site and project geography behavior assertion: expected HTTP ${this.contract.status}, received ${this.response.statusCode}.`);
  const body = this.response.json() as Record<string, unknown>;
  for (const field of this.contract.fields) {
    const value = field.split('.').reduce<unknown>((current, part) => current && typeof current === 'object'
      ? (current as Record<string, unknown>)[part] : undefined, body);
    assert.notEqual(value, undefined, `${this.scenarioId}: response must include ${field}.`);
  }
  for (const [field, expected] of Object.entries(this.contract.values ?? {})) {
    const value = field.split('.').reduce<unknown>((current, part) => current && typeof current === 'object'
      ? (current as Record<string, unknown>)[part] : undefined, body);
    assert.deepEqual(value, expected, `${this.scenarioId}: response violates ${field}.`);
  }
});
