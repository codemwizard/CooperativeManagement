import assert from 'node:assert/strict';
import { Given, When, Then } from '@cucumber/cucumber';
import AxeBuilder from '@axe-core/playwright';
import type { Page, Response } from '@playwright/test';
import {
  institutionalPassword,
  institutionalUserId,
  organizationId,
  outsideOrganizationId,
  password,
  unionTaPassword,
  unionTaUserId,
  userId,
} from './wp6.1-fixture.js';
import { SymphonyWorld } from './world.js';

When('an item with standing {string} is rendered', async function (this: SymphonyWorld, standing: string) {
  const page = requiredPage(this);
  await page.goto(`${this.baseUrl}/components`);
  await page.getByRole('heading', { level: 1, name: 'Symphony Component Library' }).waitFor({ state: 'visible' });
  assert.match(await page.locator('body').innerText(), /synthetic component examples, not cooperative records/i);
  await assertNoAxeViolations(page, 'component status presentation');
  this.statusExample = page.getByTestId(`evidence-example-${standing}`);
  await this.statusExample.waitFor({ state: 'visible' });
});

Then('the chip shows text {string} and a {string} icon', async function (this: SymphonyWorld, expectedText: string, expectedShape: string) {
  const example = requiredStatusExample(this);
  const chip = example.locator('.finding-status');
  await chip.waitFor({ state: 'visible' });
  assert.equal((await chip.locator('span').last().innerText()).trim(), expectedText);
  assert.equal(await chip.getAttribute('data-shape'), expectedShape.trim().replace(/\s+/g, '-'));
  assert.ok(await chip.getAttribute('aria-label'), 'Status chip must have an accessible name and shape description.');
});

Then('the meaning does not depend on colour alone', async function (this: SymphonyWorld) {
  const chip = requiredStatusExample(this).locator('.finding-status');
  assert.equal(await chip.locator('.finding-status-shape').getAttribute('aria-hidden'), 'true');
  assert.ok((await chip.locator('.finding-status-shape').innerText()).trim(), 'A visible shape glyph must be present.');
  assert.ok((await chip.locator('span').last().innerText()).trim(), 'Visible text must remain alongside the shape.');
});

When('an official attempts an action that needs Chairperson approval', async function (this: SymphonyWorld) {
  const page = requiredPage(this);
  await signIn(page, this.baseUrl!, userId, password);
  await chooseContext(page, /Secretary/i);
  await page.goto(`${this.baseUrl}/coop/${organizationId}/bylaws`);
  await page.getByRole('heading', { level: 1, name: 'By-laws and requirements' }).waitFor({ state: 'visible' });
  await assertNoAxeViolations(page, 'blocked approval action');
  let requestCount = 0;
  page.on('request', (request) => { if (request.isNavigationRequest() === false) requestCount += 1; });
  const action = page.getByRole('button', { name: 'Approve by-law amendment' });
  await action.focus();
  await action.press('Enter');
  this.blockedRequestCount = requestCount;
  this.blockedAction = action;
});

Then('the action stays focusable with aria-disabled', async function (this: SymphonyWorld) {
  const action = this.blockedAction;
  assert.ok(action, 'No blocked-action control was captured.');
  assert.equal(await action.getAttribute('aria-disabled'), 'true');
  assert.equal(await action.evaluate((element) => document.activeElement === element), true);
});

Then('the reason {string} is visible text', async function (this: SymphonyWorld, reason: string) {
  assert.ok(await requiredPage(this).getByText(reason, { exact: true }).isVisible());
});

Then('a blocked result is announced with role alert and the rule code is shown in small monospace', async function (this: SymphonyWorld) {
  const page = requiredPage(this);
  assert.ok(await page.getByRole('alert').getByText('Needs Chairperson or Vice-Chairperson approval').isVisible());
  assert.equal(await page.locator('.blocked-action code').innerText(), 'OFFICE_AUTHORITY_REQUIRED');
});

Then('focus is not stolen', async function (this: SymphonyWorld) {
  assert.ok(this.blockedAction, 'No blocked-action control was captured.');
  assert.equal(await this.blockedAction.evaluate((element) => document.activeElement === element), true);
  assert.equal(this.blockedRequestCount, 0, 'Blocked action must not issue an API request.');
});

When('the provenance drawer is opened from a row', async function (this: SymphonyWorld) {
  const page = requiredPage(this);
  await signIn(page, this.baseUrl!, userId, password);
  await chooseContext(page, /Internal verifier/i);
  await page.goto(`${this.baseUrl}/coop/${organizationId}/evidence`);
  await page.getByRole('heading', { level: 1, name: 'Evidence register' }).waitFor({ state: 'visible' });
  const verifiedRow = page.getByRole('listitem').filter({ hasText: 'Cooperative-verified (internal)' }).first();
  await verifiedRow.locator('summary').click();
  const trigger = verifiedRow.getByRole('button', { name: 'View provenance' });
  await trigger.focus();
  await trigger.click();
  this.provenanceTrigger = trigger;
  this.provenanceDialog = page.getByRole('dialog', { name: 'Provenance' });
  await this.provenanceDialog.waitFor({ state: 'visible' });
  await assertNoAxeViolations(page, 'provenance drawer');
  this.provenanceSections = await this.provenanceDialog.locator('h3').allTextContents();
  this.provenanceUnavailableCount = await this.provenanceDialog.getByText('Unavailable.', { exact: true }).count();
});

Then('it has role dialog with a label, traps focus, closes on Escape and returns focus to the row', async function (this: SymphonyWorld) {
  const page = requiredPage(this);
  const dialog = this.provenanceDialog;
  const trigger = this.provenanceTrigger;
  assert.ok(dialog && trigger, 'Drawer scenario did not capture its trigger and dialog.');
  assert.equal(await dialog.getAttribute('aria-modal'), 'true');
  const close = dialog.getByRole('button', { name: 'Close provenance drawer' });
  await close.focus();
  await page.keyboard.press('Tab');
  assert.equal(await close.evaluate((element) => document.activeElement === element), true, 'Tab must stay within the dialog.');
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });
  await page.waitForFunction(() => document.activeElement?.textContent === 'View provenance');
  assert.equal(await trigger.evaluate((element) => document.activeElement === element), true);
});

Then('it lists supplied, admitted or submitted, approved, verified with class, disputes, history, duty process and limitation', async function (this: SymphonyWorld) {
  const dialog = this.provenanceDialog;
  assert.ok(dialog && this.provenanceSections, 'Provenance dialog was not captured.');
  for (const label of ['supplied', 'Admitted or submitted', 'Officially approved', 'Verified (class, scope, version)', 'Disputes', 'History', 'Duty process', 'Limitation']) {
    assert.ok(this.provenanceSections.some((heading) => new RegExp(escapeRegExp(label), 'i').test(heading)), `Missing provenance section: ${label}`);
  }
  assert.ok((this.provenanceUnavailableCount ?? 0) > 0, 'Unsupported lifecycle facts must fail closed as unavailable.');
});

When('a lender opens a claim verified by the internal verifier', async function (this: SymphonyWorld) {
  const page = requiredPage(this);
  assert.ok(institutionalUserId && institutionalPassword, 'The persisted synthetic PFI fixture was not enabled.');
  const apiResponses: Response[] = [];
  page.on('response', (response) => {
    if (response.url().includes('/workspace/institutional-findings')) apiResponses.push(response);
  });
  await signIn(page, this.baseUrl!, institutionalUserId, institutionalPassword);
  await chooseContext(page, /Lender analyst/i);
  await page.getByRole('link', { name: 'Institutional findings' }).click();
  await page.getByRole('heading', { level: 1, name: 'Institutional findings' }).waitFor({ state: 'visible' });
  await page.getByText('Cooperative-verified, not independent; your own due diligence applies', { exact: true }).waitFor({ state: 'visible' });
  await assertNoAxeViolations(page, 'institutional findings');
  const response = apiResponses.at(-1);
  assert.ok(response, 'Institutional findings API response was not observed.');
  assert.equal(response.status(), 200);
  const body = await response.json() as { data: Array<Record<string, unknown>> };
  assert.equal(body.data.length, 1);
  assert.deepEqual(Object.keys(body.data[0]!).sort(), ['evidenceItemId', 'findingAt', 'findingId', 'scope', 'standing', 'versionNumber'].sort());
  assert.equal(body.data[0]!.standing, 'verified_internal');
  const combined = `${JSON.stringify(body)}\n${await page.locator('body').innerText()}`;
  assert.doesNotMatch(combined, /Example Cooperative Secretary|@example\.invalid|\b[0-9]{6}\/\d{2}\/\d\b/i);
  assert.doesNotMatch(combined, /independently verified|institutionally verified|institutional approval/i);
});

Then('the page shows {string}', async function (this: SymphonyWorld, expected: string) {
  assert.ok(await requiredPage(this).getByText(expected, { exact: true }).isVisible());
});

Given('an active cooperative {string} with synthetic members', async function (this: SymphonyWorld, name: string) {
  assert.equal(name, 'Nsenga Honey Growers');
  assert.ok(this.baseUrl, 'Live WP6.3 API and browser fixture was not initialized.');
  this.organizationId = organizationId;
});

When('a {string} requests the member list', async function (this: SymphonyWorld, role: string) {
  const page = requiredPage(this);
  const institutional = role === 'pfi_analyst';
  const unionTa = role === 'union_ta';
  const actorId = institutional ? institutionalUserId! : unionTa ? unionTaUserId! : userId;
  const actorPassword = institutional ? institutionalPassword! : unionTa ? unionTaPassword! : password;
  await signIn(page, this.baseUrl!, actorId, actorPassword);
  if (role === 'secretary') await chooseContext(page, /Secretary/i);
  else if (role === 'internal_verifier') await chooseContext(page, /Internal verifier/i);
  else if (role === 'union_ta') await chooseContext(page, /Union TA/i);
  else if (role === 'pfi_analyst') await chooseContext(page, /Lender analyst/i);
  else if (role === 'member_of_other_coop') await chooseContext(page, /Secretary/i);
  else throw new Error(`Unsupported WP6.3 member-list role: ${role}`);
  const targetOrganization = role === 'member_of_other_coop' ? outsideOrganizationId : organizationId;
  const contextId = await page.evaluate(() => new URLSearchParams(location.search).get('context'));
  assert.ok(contextId, 'The selected workflow context must be retained when opening a direct route.');
  const routeWithContext = (route: string) => `${this.baseUrl}${route}?${new URLSearchParams({ context: contextId })}`;
  this.memberListRequestRole = role;
  this.memberListPayload = await page.evaluate(async (organizationId) => {
    const response = await fetch(`/privacy/members?${new URLSearchParams({ organizationId })}`, { credentials: 'same-origin', cache: 'no-store' });
    return { status: response.status, body: await response.json().catch(() => null) };
  }, targetOrganization);
  if (role === 'secretary' || role === 'internal_verifier') {
    await page.goto(routeWithContext(`/coop/${organizationId}/members`));
    await page.getByRole('heading', { level: 1, name: 'Members' }).waitFor({ state: 'visible' });
  } else if (role === 'pfi_analyst') {
    await page.goto(routeWithContext(`/coop/${organizationId}/institutional-findings`));
    await page.getByRole('heading', { level: 1, name: 'Institutional findings' }).waitFor({ state: 'visible' });
  } else if (role === 'union_ta') {
    await page.goto(routeWithContext(`/coop/${organizationId}/capability-gaps`));
    await page.getByRole('heading', { level: 1, name: 'Capability gaps' }).waitFor({ state: 'visible' });
  } else {
    await page.goto(routeWithContext(`/coop/${outsideOrganizationId}/members`));
    await page.getByRole('heading', {
      level: 1,
      name: /^(Workspace context unavailable|No active workspace context)$/,
    }).waitFor({ state: 'visible' });
  }
  this.memberListVisibleText = await page.locator('body').innerText();
  if (role === 'secretary' || role === 'internal_verifier' || role === 'pfi_analyst') {
    await assertNoAxeViolations(page, `${role} workspace route`);
  }
});

Then('NRC values are {string}', async function (this: SymphonyWorld, expected: string) {
  const role = this.memberListRequestRole;
  assert.ok(role, 'Member-list audience was not captured.');
  const envelope = this.memberListPayload as { status?: number; body?: { data?: Array<Record<string, unknown>> } } | undefined;
  assert.equal(envelope?.status, 200);
  const data = envelope?.body?.data;
  assert.ok(Array.isArray(data), 'Member-list API returned no data array.');
  const observable = `${JSON.stringify(envelope)}\n${this.memberListVisibleText ?? ''}`;
  assert.doesNotMatch(observable, /WP63-SYNTHETIC-NRC-CANARY-123456/);
  if (expected === 'masked, reveal on need') {
    assert.ok(data.length > 0);
    assert.ok(data.some((row) => row.identifierDisplay === expected));
    assert.match(observable, /masked, reveal on need/);
  } else {
    assert.deepEqual(data, []);
    assert.doesNotMatch(observable, /National identifier:|NRC/i);
  }
});

function requiredPage(world: SymphonyWorld) {
  assert.ok(world.page, 'WP6.3 browser page was not initialized.');
  return world.page;
}

async function assertNoAxeViolations(page: Page, surface: string): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'])
    .analyze();
  assert.deepEqual(
    results.violations.map(({ id, impact, description, nodes }) => ({
      id, impact, description, nodes: nodes.map((node) => node.html),
    })),
    [],
    `axe found accessibility violations on ${surface}`,
  );
  console.log(`WP6.3 axe PASS: ${surface}; 0 violations.`);
}

async function signIn(page: Page, url: string, loginId: string, loginPassword: string): Promise<void> {
  await page.goto(`${url}/login`);
  await page.getByLabel('Email or user ID').fill(loginId);
  await page.getByLabel('Password').fill(loginPassword);
  const loginResponsePromise = page.waitForResponse((response) => response.url().endsWith('/auth/login'));
  await page.getByRole('button', { name: 'Sign in' }).click();
  const loginResponse = await loginResponsePromise;
  if (!loginResponse.ok()) {
    const body = await loginResponse.json().catch(() => null) as { code?: string } | null;
    throw new Error(`Synthetic login failed (${loginResponse.status()}; code=${body?.code ?? 'unknown'}).`);
  }
  await page.waitForURL(/\/workspace(?:\/.*)?$/);
  const session = await page.evaluate(async () => {
    const response = await fetch('/auth/session', { credentials: 'same-origin' });
    return { status: response.status, body: await response.json().catch(() => null) };
  });
  if (session.status !== 200) {
    const code = typeof session.body === 'object' && session.body && 'code' in session.body ? session.body.code : 'unknown';
    throw new Error(`Synthetic login session did not persist (status ${session.status}; code=${code}).`);
  }
}

async function chooseContext(page: ReturnType<typeof requiredPage>, expected: RegExp): Promise<void> {
  const select = page.getByLabel('Current workflow', { exact: true });
  const option = select.locator('option').filter({ hasText: expected }).first();
  await option.waitFor({ state: 'attached' });
  const value = await option.getAttribute('value');
  assert.ok(value, `Expected a server-derived workflow context matching ${expected}.`);
  await select.selectOption(value);
}

function requiredStatusExample(world: SymphonyWorld) {
  assert.ok(world.statusExample, 'Status example was not captured.');
  return world.statusExample;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
