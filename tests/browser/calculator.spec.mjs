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
  expect(JSON.parse(raw).version).toBe(4);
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

test('backup file downloads, restores, and rejected files leave the workspace unchanged', async ({ page }) => {
  await page.goto('/'); await page.getByRole('button', { name: 'Operator', exact: true }).click();
  await page.locator('#job-jobName').fill('File fixture');
  await page.locator('#profile-businessName').fill('File Shop');
  const [download] = await Promise.all([page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download backup file', exact: true }).click()]);
  expect(download.suggestedFilename()).toMatch(/^print-shop-backup-\d{4}-\d{2}-\d{2}\.json$/);
  const raw = (await import('node:fs')).readFileSync(await download.path(), 'utf8');
  expect(JSON.parse(raw).version).toBe(4);
  expect(JSON.parse(raw).state.profile.businessName).toBe('File Shop');
  await page.locator('#job-gramsInput').fill('250'); await page.locator('#profile-businessName').fill('Changed');
  await page.locator('#backup-file').setInputFiles({ name: 'restore.json', mimeType: 'application/json', buffer: Buffer.from(raw) });
  await expect(page.locator('#transfer-status')).toContainText('successfully');
  await expect(page.locator('#job-gramsInput')).toHaveValue('100');
  await expect(page.locator('#profile-businessName')).toHaveValue('File Shop');
  for (const bad of ['{broken', JSON.stringify({ ...JSON.parse(raw), version: 999 })]) {
    await page.locator('#job-jobName').fill('Keep this');
    await page.locator('#backup-file').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from(bad) });
    await expect(page.locator('#transfer-status')).toContainText('unchanged');
    await expect(page.locator('#job-jobName')).toHaveValue('Keep this');
  }
  await page.reload(); await expect(page.locator('#job-jobName')).toHaveValue('Keep this');
});
test('version 1 backup pasted into the textarea imports with default quote details', async ({ page }) => {
  const v1 = (await import('node:fs')).readFileSync(new URL('../../examples/backup-v1.json', import.meta.url), 'utf8');
  await page.goto('/'); await page.getByRole('button', { name: 'Operator', exact: true }).click();
  await page.locator('#profile-businessName').fill('Will be replaced');
  await page.locator('#json-area').fill(v1);
  await page.getByRole('button', { name: 'Import backup', exact: true }).click();
  await expect(page.locator('#transfer-status')).toContainText('successfully');
  await expect(page.locator('#profile-businessName')).toHaveValue('');
  await expect(page.locator('#profile-quoteValidDays')).toHaveValue('14');
});
test('customer quote shows only the client price, renders text safely and prints alone', async ({ page }) => {
  await page.goto('/');
  await page.locator('#job-jobName').fill('Gate latch <img src=x onerror=alert(1)>');
  await page.locator('#job-jobNotes').fill('Internal: use leftover PETG');
  await page.locator('#job-batchEnabled').check(); await page.locator('#job-quantity').fill('3');
  await page.locator('#profile-businessName').fill('AdditiveCraftsman <b>bold</b>');
  await page.locator('#profile-contactLine').fill('787-555-0100');
  await page.locator('#profile-quoteTerms').fill('50% deposit.\nReady in 5 days.');
  await expect(page.locator('#customer-price')).toHaveText('$41.00');
  await page.getByRole('button', { name: 'Customer quote', exact: true }).click();
  const doc = page.locator('#cq-doc');
  await expect(doc).toBeVisible();
  await expect(doc).toContainText('AdditiveCraftsman <b>bold</b>');
  await expect(doc).toContainText('Gate latch <img src=x onerror=alert(1)>');
  await expect(doc.locator('img, b')).toHaveCount(0);
  await expect(doc.locator('tfoot')).toContainText('$41.00');
  await expect(doc).toContainText('$13.67');
  await expect(doc).toContainText('Unit price is the order total divided by quantity');
  await expect(doc).toContainText(/Q-\d{8}-[0-9A-F]{4}/);
  await expect(doc).toContainText('Ready in 5 days.');
  for (const internal of ['Net target', 'Markup', 'fee', 'Material', 'Internal: use leftover PETG']) await expect(doc).not.toContainText(internal);
  await page.locator('#profile-showJobNotes').check();
  await expect(doc).toContainText('Internal: use leftover PETG');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#job-form')).toBeHidden();
  await expect(page.locator('.cq-toolbar')).toBeHidden();
  await expect(doc).toBeVisible();
  await page.emulateMedia({ media: 'screen' });
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page.locator('#customer-quote')).toBeHidden();
  await page.reload(); await expect(page.locator('#profile-businessName')).toHaveValue('AdditiveCraftsman <b>bold</b>');
});
test('invalid quote details block saving and close the customer quote', async ({ page }) => {
  await page.goto('/'); await page.getByRole('button', { name: 'Customer quote', exact: true }).click();
  await expect(page.locator('#cq-doc')).toContainText('Add your business name');
  await page.locator('#profile-quoteValidDays').fill('0');
  await expect(page.locator('#validation-error')).toContainText('Quote valid days');
  await expect(page.locator('#customer-quote')).toBeHidden();
  await expect(page.locator('#customer-quote-open')).toBeDisabled();
  await expect(page.locator('#download-backup')).toBeDisabled();
});
test('QUOTE_VERIFICATION_GUIDE click path produces the answer key', async ({ page }) => {
  await page.goto('/'); await page.getByRole('button', { name: 'Seller', exact: true }).click();
  const fill = (key, value) => page.locator(`#${key}`).fill(String(value));
  const tick = (key, on) => on ? page.locator(`#${key}`).check() : page.locator(`#${key}`).uncheck();
  const price = page.locator('#customer-price');
  async function shared() {
    await page.getByRole('button', { name: 'New job', exact: true }).click();
    await page.locator('#settings-scenarioPreset').selectOption('pickup');
    for (const [key, value] of Object.entries({ materialCostPerKg: 20, printerWatts: 200, kwhRate: 0.33, machineRatePerHr: 1,
      laborRate: 30, overheadFixed: 0, packagingCost: 0, shippingLabelCost: 0, deliveryMiles: 0, deliveryMinutes: 0,
      tollsEtcCost: 0, markupPct: 0, minPrice: 0, roundTo: 0, paymentPctFee: 2.8, paymentFixedFee: 0.3 })) await fill(`settings-${key}`, value);
    await tick('settings-applyMarkupToFulfillment', false); await tick('settings-paymentFeeEnabled', false);
    for (const [key, value] of Object.entries({ wastePct: 0, designMinutes: 0, postMinutes: 0, acquisitionCost: 0 })) await fill(`job-${key}`, value);
    await tick('job-batchEnabled', false);
    await page.locator('#job-complexity').selectOption('1'); await page.locator('#job-acquisitionMode').selectOption('order');
  }
  await shared(); await fill('job-gramsInput', 100); await fill('job-printTimeInput', '5');
  await expect(page.locator('#parsed-time')).toContainText('5.00 hr'); await expect(price).toHaveText('$7.33');

  await shared(); await fill('job-gramsInput', 50); await fill('job-wastePct', 10); await fill('job-printTimeInput', '2h');
  await tick('job-batchEnabled', true); await fill('job-quantity', 3); await page.locator('#job-batchInputMode').selectOption('perPart');
  await fill('job-designMinutes', 10); await fill('job-postMinutes', 6);
  await fill('settings-overheadFixed', 2); await fill('settings-markupPct', 25); await fill('settings-roundTo', 0.5);
  await expect(price).toHaveText('$32.50');
  await expect(page.locator('#allocation')).toContainText('$13.23'); await expect(page.locator('#allocation')).toContainText('$6.23');

  await shared(); await fill('job-gramsInput', 250); await fill('job-printTimeInput', '3:45');
  await tick('job-batchEnabled', true); await fill('job-quantity', 4); await page.locator('#job-batchInputMode').selectOption('wholeBatch');
  await fill('job-designMinutes', 12); await fill('job-postMinutes', 4); await page.locator('#job-complexity').selectOption('1.25');
  await fill('settings-overheadFixed', 3); await fill('job-acquisitionCost', 12); await page.locator('#job-acquisitionMode').selectOption('spread');
  await expect(price).toHaveText('$41.50');
  await page.locator('#job-acquisitionMode').selectOption('ignore'); await expect(price).toHaveText('$29.50');

  await shared(); await fill('job-jobName', 'Test 4 - Shipped spacer'); await fill('job-gramsInput', 50); await fill('job-printTimeInput', '45m');
  await page.locator('#settings-scenarioPreset').selectOption('shipping');
  await expect(page.locator('#settings-packagingCost')).toHaveValue('2');
  await expect(page.locator('#settings-applyMarkupToFulfillment')).toBeChecked();
  await fill('settings-markupPct', 25); await fill('settings-minPrice', 15.2); await fill('settings-roundTo', 0.5);
  await tick('settings-paymentFeeEnabled', true);
  await expect(price).toHaveText('$16.50');
  await expect(page.locator('#quote-meta')).toContainText('$15.50'); await expect(page.locator('#quote-meta')).toContainText('$15.74');
  await page.getByRole('button', { name: 'Save quote', exact: true }).click();
  await fill('job-printTimeInput', '10min'); await expect(page.locator('#save-quote')).toBeDisabled();
  await page.getByRole('button', { name: 'Operator', exact: true }).click();
  await page.getByRole('button', { name: 'Reopen quote', exact: true }).first().click();
  await expect(page.locator('#job-printTimeInput')).toHaveValue('45m'); await expect(price).toHaveText('$16.50');
  await page.reload(); await expect(price).toHaveText('$16.50');
});

test('deposit prints exact amounts on the customer quote and never changes the price', async ({ page }) => {
  await page.goto('/');
  const price = page.locator('#customer-price'), doc = page.locator('#cq-doc'), deposit = page.locator('#profile-depositPct');
  await expect(price).toHaveText('$17.00'); await expect(deposit).toHaveValue('0');
  await page.getByRole('button', { name: 'Customer quote', exact: true }).click();
  await expect(doc).not.toContainText('Deposit'); await expect(doc).not.toContainText('Balance');
  await deposit.fill('50');
  await expect(doc.locator('.cq-payment')).toHaveText(['Deposit to start (50%)$8.50', 'Balance on delivery$8.50']);
  await expect(price).toHaveText('$17.00');
  await deposit.fill('100');
  await expect(doc.locator('.cq-payment')).toHaveText(['Deposit to start (100%)$17.00']);
  await deposit.fill('101');
  await expect(page.locator('#validation-error')).toContainText('Deposit percentage');
  await expect(page.locator('#customer-quote-open')).toBeDisabled();
  await deposit.fill('50'); await page.reload(); await expect(deposit).toHaveValue('50');
});
test('quote details saved by v0.2 survive the upgrade', async ({ page }) => {
  const v2 = (await import('node:fs')).readFileSync(new URL('../../examples/backup-v2.json', import.meta.url), 'utf8');
  await page.goto('/'); await page.evaluate(raw => localStorage.setItem('print-shop-calculator:v1', raw), v2);
  await page.reload();
  await expect(page.locator('#storage-notice')).toBeHidden();
  await expect(page.locator('#profile-businessName')).toHaveValue('Example Print Shop');
  await expect(page.locator('#profile-depositPct')).toHaveValue('0');
  await page.locator('#profile-depositPct').fill('50'); await page.reload();
  await expect(page.locator('#profile-businessName')).toHaveValue('Example Print Shop');
  await expect(page.locator('#profile-depositPct')).toHaveValue('50');
});

test('author credit appears on the page but never on the client quote or copied summary', async ({ page }) => {
  await page.goto('/');
  const title = 'Print Shop Calculator · AdditiveCraftsman', credit = /AdditiveCraftsman|Carlos Rosario/;
  await expect(page).toHaveTitle(title);
  await expect(page.locator('meta[name=author]')).toHaveAttribute('content', 'Carlos Rosario');
  await expect(page.locator('footer')).toContainText('USD estimates · Built by Carlos Rosario · AdditiveCraftsman');
  const link = page.locator('footer a');
  await expect(link).toHaveAttribute('href', 'https://github.com/AdditiveCraftsman'); await expect(link).toHaveAttribute('target', '_blank');
  await page.getByRole('button', { name: 'Copy summary', exact: true }).click();
  await expect(page.locator('#summary-area')).not.toHaveValue(credit);
  await page.getByRole('button', { name: 'Customer quote', exact: true }).click();
  await expect(page.locator('#cq-doc')).not.toContainText(credit);
  await page.evaluate(() => { window.print = () => { dispatchEvent(new Event('beforeprint')); window.printedTitle = document.title; dispatchEvent(new Event('afterprint')); }; });
  await page.locator('#customer-quote-print').click();
  expect(await page.evaluate(() => window.printedTitle)).toMatch(/^Quote Q-\d{8}-[0-9A-F]{4}$/);
  await expect(page).toHaveTitle(title);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('footer')).toBeHidden(); await expect(page.locator('.masthead')).toBeHidden();
});

test('several different parts price, save, reopen, back up and print as one order', async ({ page }) => {
  await page.goto('/');
  const price = page.locator('#customer-price'), box = page.getByLabel('Several different parts in this order');
  await page.locator('#job-jobName').fill('Cherubim statue');
  await expect(price).toHaveText('$17.00');
  await box.check(); await expect(price).toHaveText('$17.00');
  await expect(page.locator('#part-0-name')).toHaveValue('Cherubim statue'); await expect(page.locator('#job-gramsInput')).toBeHidden();
  for (const [key, value] of Object.entries({ materialCostPerKg: 25, kwhRate: 0.34, machineRatePerHr: 2, packagingCost: 0 })) await page.locator(`#settings-${key}`).fill(String(value));
  await page.locator('#job-designMinutes').fill('30');
  const rows = [['Base <b>x</b>', 166.84, '3:01'], ['Body', 334.96, '7:25'], ['Wing set', 170.73, '5:26']];
  for (const [i, [name, grams, time]] of rows.entries()) {
    if (i) { await page.getByRole('button', { name: '+ Add another part' }).click(); await expect(page.locator(`#part-${i}-name`)).toBeFocused(); }
    for (const [key, value] of Object.entries({ name, quantity: 2, gramsInput: grams, printTimeInput: time, postMinutes: 0 })) await page.locator(`#part-${i}-${key}`).fill(String(value));
  }
  await expect(price).toHaveText('$160.00'); await expect(page.locator('#unit-price')).toHaveText('6 pieces · 3 different parts');
  await page.getByRole('button', { name: 'Customer quote', exact: true }).click();
  const doc = page.locator('#cq-doc');
  await expect(doc.locator('tbody tr')).toHaveText(['Base <b>x</b>2$16.86$33.72', 'Body2$38.27$76.54', 'Wing set2$24.87$49.74']);
  await expect(doc.locator('b')).toHaveCount(0); await expect(doc.locator('tfoot')).toContainText('$160.00');
  await expect(doc).not.toContainText('Direct cost');
  await page.getByRole('button', { name: 'Close', exact: true }).click();
  await page.getByRole('button', { name: 'Copy summary', exact: true }).click();
  await expect(page.locator('#summary-area')).toHaveValue(/Body × 2: \$76\.54/);
  await page.getByRole('button', { name: 'Save quote', exact: true }).click();
  await page.reload(); await expect(price).toHaveText('$160.00'); await expect(page.locator('.part')).toHaveCount(3);
  await page.getByRole('button', { name: 'Maker', exact: true }).click();
  await expect(price).toHaveText('$160.00'); await expect(page.locator('#part-0-postMinutes')).toBeHidden();
  await page.getByRole('button', { name: 'Operator', exact: true }).click();
  await page.getByRole('button', { name: 'New job', exact: true }).click();
  await expect(page.locator('.part')).toHaveCount(0); await expect(page.locator('#job-gramsInput')).toBeVisible();
  await expect(page.locator('#quote-history')).toContainText('6 pieces · 3 different parts');
  await page.getByRole('button', { name: 'Reopen quote', exact: true }).click();
  await expect(price).toHaveText('$160.00'); await expect(page.locator('#part-2-name')).toHaveValue('Wing set');
  // Editing the reopened job must not change the saved copy.
  await page.locator('#part-1-gramsInput').fill('900'); await expect(price).not.toHaveText('$160.00');
  await expect(page.locator('#quote-history strong')).toHaveText('$160.00');
  await page.getByRole('button', { name: 'Reopen quote', exact: true }).click(); await expect(price).toHaveText('$160.00');
  for (const kind of ['backup', 'packet']) {
    await page.locator(`#export-${kind}`).click(); await expect(page.locator('#json-area')).toHaveValue(kind === 'backup' ? /calculator\.backup/ : /print-shop\.job/);
    const raw = await page.locator('#json-area').inputValue();
    await page.getByRole('button', { name: 'New job', exact: true }).click(); await expect(page.locator('.part')).toHaveCount(0);
    await page.locator('#json-area').fill(raw); await page.locator(`#import-${kind}`).click();
    await expect(price).toHaveText('$160.00'); await expect(page.locator('.part')).toHaveCount(3);
  }
});
test('part list editing: own rates, duplicate, remove, clear errors and switching back', async ({ page }) => {
  await page.goto('/'); const price = page.locator('#customer-price'), error = page.locator('#validation-error');
  await page.locator('#multipart-enabled').check();
  await page.getByRole('button', { name: 'Duplicate part 1' }).click(); await expect(page.locator('#part-1-name')).toHaveValue('Part 1 copy');
  const doubled = await price.textContent(); expect(doubled).not.toBe('$17.00');
  await page.locator('#part-1-printTimeInput').fill('1:75'); await expect(error).toContainText('Part 2 (Part 1 copy)');
  await expect(page.locator('#save-quote')).toBeDisabled(); await expect(price).toHaveText('—');
  await page.locator('#part-1-printTimeInput').fill('2'); await expect(price).toHaveText(doubled);
  await page.locator('#part-1-name').fill(' '); await expect(error).toContainText('Part 2: enter a name'); await page.locator('#part-1-name').fill('Clear PETG');
  await page.locator('.part').nth(1).getByText('Different material or printer rates').click();
  await page.locator('#part-1-rate-materialCostPerKg').fill('200'); await expect(price).not.toHaveText(doubled);
  await expect(page.locator('#allocation')).toContainText('Clear PETG × 1 · own rates');
  await page.reload(); await expect(page.locator('#part-1-rate-materialCostPerKg')).toHaveValue('200');
  await page.locator('#part-1-rate-materialCostPerKg').fill(''); await expect(price).toHaveText(doubled);
  await page.getByRole('button', { name: 'Remove part 2' }).click(); await expect(price).toHaveText('$17.00');
  await expect(page.getByRole('button', { name: 'Remove part 1' })).toBeDisabled();
  await page.locator('#multipart-enabled').uncheck(); await expect(page.locator('#parts')).toBeHidden(); await expect(price).toHaveText('$17.00');
});
test('v0.3.1 browser data and saved quotes survive the parts-list upgrade', async ({ page }) => {
  const v3 = JSON.parse((await import('node:fs')).readFileSync(new URL('../../examples/backup-v3.json', import.meta.url), 'utf8'));
  v3.state.quotes = [{ id: 'old', createdAt: '2026-12-26T06:00:00.000Z', job: { ...v3.state.job, jobName: 'Old saved quote' }, settings: v3.state.settings }];
  await page.goto('/'); await page.evaluate(raw => localStorage.setItem('print-shop-calculator:v1', raw), JSON.stringify(v3)); await page.reload();
  await expect(page.locator('#storage-notice')).toBeHidden(); await expect(page.locator('#profile-depositPct')).toHaveValue('50');
  await page.getByRole('button', { name: 'Operator', exact: true }).click();
  await page.locator('#job-gramsInput').fill('999');
  await page.getByRole('button', { name: 'Reopen quote', exact: true }).click();
  await expect(page.locator('#customer-price')).toHaveText('$17.00'); await expect(page.locator('#job-jobName')).toHaveValue('Old saved quote');
  await expect(page.locator('#multipart-enabled')).not.toBeChecked();
});
