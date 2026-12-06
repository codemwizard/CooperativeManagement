import assert from 'node:assert/strict';
import { Given, Then, When } from '@cucumber/cucumber';
import AxeBuilder from '@axe-core/playwright';
import { outsideOrganizationId, password, userId } from '../packages/testkit/src/step-definitions/wp6.1-fixture.js';
import { SymphonyWorld } from '../packages/testkit/src/step-definitions/world.js';

When('any persona screen is rendered', async function (this: SymphonyWorld) {
  assert.equal(process.env.RUNTIME_PROFILE, 'demo', 'The browser scenario requires the explicit demo runtime profile.');
  const page = requiredPage(this);
  await signIn(page, this.baseUrl!);
  const contexts = page.getByLabel('Current workflow', { exact: true });
  const secretary = contexts.locator('option').filter({ hasText: /secretary/i }).first();
  const value = await secretary.getAttribute('value');
  assert.ok(value, 'The persisted demo actor must have a server-derived secretary context.');
  await contexts.selectOption(value);
  await page.getByRole('heading', { level: 1, name: 'Overview' }).waitFor({ state: 'visible' });
});

Then('it contains no reset, tour, event log or scripted step control', async function (this: SymphonyWorld) {
  const page = requiredPage(this);
  const main = page.locator('#main-content');
  await main.waitFor({ state: 'visible' });
  const text = await main.innerText();
  assert.doesNotMatch(text, /reset|tour|event log|scripted step/i);
  assert.equal(await main.getByRole('button', { name: /reset|tour|event log|scripted step/i }).count(), 0);
});

When('the DemoPanel is opened in demo mode', async function (this: SymphonyWorld) {
  assert.equal(process.env.VITE_DEMO, 'true', 'Only the explicit demo build may expose demo controls.');
  await requiredPage(this).getByTestId('demo-panel').waitFor({ state: 'visible' });
});

Then('reset requires confirmation before running', async function (this: SymphonyWorld) {
  const page = requiredPage(this);
  let resetRequests = 0;
  page.on('request', (request) => { if (new URL(request.url()).pathname === '/demo/reset') resetRequests += 1; });
  await page.getByRole('button', { name: /Reset data/ }).click();
  await page.getByText('Reset the synthetic demo fixture?', { exact: true }).waitFor({ state: 'visible' });
  const accessibility = await new AxeBuilder({ page }).include('[data-testid="demo-panel"]').analyze();
  assert.deepEqual(accessibility.violations.map(({ id, impact, nodes }) => ({
    id, impact, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
  })), [], 'The demo control panel must pass axe accessibility rules.');
  assert.equal(resetRequests, 0, 'Opening confirmation must not call the reset endpoint.');
  const response = page.waitForResponse((candidate) => candidate.url().includes('/demo/reset') && candidate.request().method() === 'POST');
  await page.getByRole('button', { name: 'Yes, reset' }).click();
  assert.equal((await response).status(), 200, 'The persisted demo actor must be authorized only after confirmation.');
  await page.getByRole('status').filter({ hasText: 'Demo fixture reset.' }).waitFor({ state: 'visible' });
  assert.equal(resetRequests, 1, 'Confirmation must submit exactly one reset request.');
});

Given('an organisation outside the demo tenant', function (this: SymphonyWorld) {
  this.outsideOrganizationId = outsideOrganizationId;
});

When('any screen is rendered', async function (this: SymphonyWorld) {
  assert.ok(this.outsideOrganizationId, 'The isolated outside-tenant organization fixture was not prepared.');
  const page = requiredPage(this);
  await signIn(page, this.baseUrl!);
  await page.goto(`${this.baseUrl}/coop/${this.outsideOrganizationId}/overview`);
  await page.locator('#main-content').waitFor({ state: 'visible' });
});

Then('no seeded name or value appears', async function (this: SymphonyWorld) {
  const visible = await requiredPage(this).locator('body').innerText();
  assert.doesNotMatch(visible, /WP6\.2 OUTSIDE-ONLY PRIVATE SEED/);
  assert.doesNotMatch(visible, /WP6\.1 Member Cooperative/);
});

function requiredPage(world: SymphonyWorld) {
  assert.ok(world.page, 'The WP6.2 Cucumber browser was not initialized.');
  return world.page;
}

async function signIn(page: import('@playwright/test').Page, baseUrl: string): Promise<void> {
  await page.goto(`${baseUrl}/login`);
  await page.getByLabel('Email or user ID').fill(userId);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL(/\/workspace(?:\/.*)?$/);
}
