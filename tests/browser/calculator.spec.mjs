import { test, expect } from '@playwright/test';

const errors = new WeakMap();
test.beforeEach(async ({ page }) => {
  const messages = []; errors.set(page, messages);
  page.on('pageerror', error => messages.push(error.message));
  page.on('console', message => { if (message.type() === 'error') messages.push(message.text()); });
  page.on('dialog', dialog => dialog.accept());
  // Always exercise text fallbacks without touching the user's OS clipboard.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true,
      value: { writeText: async () => { throw new Error('Clipboard denied in isolated test'); } } });
  });
});
test.afterEach(async ({ page }) => { expect(errors.get(page)).toEqual([]); });

test('defaults, all three modes and discoverable hidden settings', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#customer-price')).toHaveText('$17.00');
  await expect(page.getByLabel('Average printer power · W')).toHaveValue('200');
  await page.getByRole('button', { name: 'Maker', exact: true }).click();
  await expect(page.getByLabel('Labor · $/hour', { exact: true })).toBeHidden();
  await page.getByText('Settings affecting this quote', { exact: true }).click();
  await expect(page.locator('#diagnostic-values')).toContainText('$25.00/h');
  await expect(page.locator('#customer-price')).toHaveText('$17.00');
  await page.getByRole('button', { name: 'Seller', exact: true }).click();
  await expect(page.getByLabel('Labor · $/hour', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Operator', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Backup & Job Packets', exact: true })).toBeVisible();
  await expect(page.locator('#customer-price')).toHaveText('$17.00');
});
test('per-part and whole-batch totals, once-only overhead and full-order breakdown', async ({ page }) => {
  await page.goto('/');
  await page.locator('#job-batchEnabled').check(); await page.locator('#job-quantity').fill('3');
  await page.locator('#settings-overheadFixed').fill('2');
  await expect(page.locator('#customer-price')).toHaveText('$44.00');
  await expect(page.locator('#breakdown')).toContainText('$6.48');
  await page.locator('#job-batchInputMode').selectOption('wholeBatch');
  await expect(page.locator('#customer-price')).toHaveText('$32.00');
  await expect(page.locator('#breakdown')).toContainText('$2.16');
  await page.reload(); await expect(page.locator('#customer-price')).toHaveText('$32.00');
  await expect(page.locator('#job-batchInputMode')).toHaveValue('wholeBatch');
});
test('suffixed time works; invalid time blocks export/save and does not replace valid storage', async ({ page }) => {
  await page.goto('/'); await page.locator('#job-printTimeInput').fill('15h6m');
  await expect(page.locator('#parsed-time')).toContainText('15.10 hr');
  await page.locator('#job-printTimeInput').fill('invalid');
  await expect(page.locator('#customer-price')).toHaveText('—');
  await expect(page.locator('#validation-error')).toBeVisible();
  await expect(page.locator('#save-quote')).toBeDisabled();
  await page.reload(); await expect(page.locator('#job-printTimeInput')).toHaveValue('15h6m');
});
test('summary has a usable text fallback when clipboard is denied', async ({ page }) => {
  await page.goto('/'); await page.getByRole('button', { name: 'Copy summary', exact: true }).click();
  await expect(page.locator('#summary-area')).toHaveValue(/Customer total: \$17.00 USD/);
  await expect(page.locator('#action-status')).toContainText('Clipboard unavailable');
});
test('saved quote snapshots reopen and render user text safely', async ({ page }) => {
  await page.goto('/'); await page.locator('#job-jobName').fill('<img src=x onerror=alert(1)>');
  await page.getByRole('button', { name: 'Save quote', exact: true }).click();
  await page.locator('#job-gramsInput').fill('999');
  await page.getByRole('button', { name: 'Operator', exact: true }).click();
  await expect(page.locator('#quote-history')).toContainText('<img src=x onerror=alert(1)>');
  await expect(page.locator('#quote-history img')).toHaveCount(0);
  await page.getByRole('button', { name: 'Reopen quote', exact: true }).click();
  await expect(page.locator('#job-gramsInput')).toHaveValue('100');
  await expect(page.locator('#customer-price')).toHaveText('$17.00');
});
test('clipboard-first backup round trip and rejected imports preserve workspace', async ({ page }) => {
  await page.goto('/'); await page.getByRole('button', { name: 'Operator', exact: true }).click();
  await page.locator('#job-jobName').fill('Backup fixture');
  await page.getByRole('button', { name: 'Copy backup JSON', exact: true }).click();
  const raw = await page.locator('#json-area').inputValue();
  expect(JSON.parse(raw).version).toBe(1);
  await page.locator('#job-gramsInput').fill('200');
  await page.locator('#json-area').fill(raw);
  await page.getByRole('button', { name: 'Import backup', exact: true }).click();
  await expect(page.locator('#job-gramsInput')).toHaveValue('100');
  await expect(page.locator('#transfer-status')).toContainText('successfully');
  for (const invalid of ['{broken', JSON.stringify({ ...JSON.parse(raw), version: 999 })]) {
    await page.locator('#json-area').fill(invalid);
    await page.getByRole('button', { name: 'Import backup', exact: true }).click();
    await expect(page.locator('#transfer-status')).toContainText('unchanged');
    await expect(page.locator('#job-jobName')).toHaveValue('Backup fixture');
    await expect(page.locator('#customer-price')).toHaveText('$17.00');
  }
});
test('Scheduler packet recalculates and Calculator packet round trips', async ({ page }) => {
  await page.goto('/'); await page.getByRole('button', { name: 'Operator', exact: true }).click();
  const packet = { version: 1, source: 'scheduler', job: { jobName: 'Scheduler fixture',
    gramsInput: 200, printTimeInput: '2h', batchEnabled: true, quantity: 3,
    batchInputMode: 'wholeBatch', designMinutes: 10, postMinutes: 5 } };
  await page.locator('#json-area').fill(JSON.stringify(packet));
  await page.getByRole('button', { name: 'Import Job Packet', exact: true }).click();
  await expect(page.locator('#job-jobName')).toHaveValue('Scheduler fixture');
  await expect(page.locator('#job-batchInputMode')).toHaveValue('wholeBatch');
  const price = await page.locator('#customer-price').textContent();
  await page.getByRole('button', { name: 'Copy Job Packet', exact: true }).click();
  const raw = await page.locator('#json-area').inputValue();
  await page.locator('#job-gramsInput').fill('999'); await page.locator('#json-area').fill(raw);
  await page.getByRole('button', { name: 'Import Job Packet', exact: true }).click();
  await expect(page.locator('#customer-price')).toHaveText(price);
});
test('corrupt stored data remains unchanged and can be recovered', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('print-shop-calculator:v1', '{damaged original'));
  await page.goto('/'); await expect(page.locator('#storage-notice')).toContainText('Autosave is paused');
  await page.locator('#job-gramsInput').fill('150');
  expect(await page.evaluate(() => localStorage.getItem('print-shop-calculator:v1'))).toBe('{damaged original');
  await page.getByRole('button', { name: 'Operator', exact: true }).click();
  await page.getByRole('button', { name: 'Recover stored JSON', exact: true }).click();
  await expect(page.locator('#json-area')).toHaveValue('{damaged original');
});
test('legacy migration preserves raw data and renders historic summaries as text', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('print_cost_single_file_v3', JSON.stringify({
    gramsUsed: 100, printTime: '2', uiMode: 'expert', quotes: [{ createdAt: '<b>old date</b>',
      customerPays: 17, netTarget: 16, unitCustomerPays: 17, qty: 1, batchMode: 'single', jobName: '<img src=x>' }]
  })));
  await page.goto('/'); await expect(page.locator('#storage-notice')).toContainText('Legacy inputs recovered');
  await expect(page.locator('#quote-history')).toContainText('<b>old date</b>');
  await expect(page.locator('#quote-history img')).toHaveCount(0);
  await page.locator('#job-gramsInput').fill('150');
  expect(JSON.parse(await page.evaluate(() => localStorage.getItem('print_cost_single_file_v3'))).gramsUsed).toBe(100);
});
test('layout fits viewport and exposes a visible quote with labeled inputs', async ({ page }, testInfo) => {
  await page.goto('/');
  await expect(page.getByLabel('Filament used · g', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.locator('#customer-price').scrollIntoViewIfNeeded();
  await expect(page.locator('#customer-price')).toBeVisible();
  await page.screenshot({ path: `recovery-screenshots/reconstructed-${testInfo.project.name}.png`, fullPage: false });
});
