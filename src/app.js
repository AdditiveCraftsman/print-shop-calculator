import { DEFAULT_JOB, calculate, parseHours, fulfillmentPreset, validateProfile, splitDeposit } from './core.js';
import { loadWorkspace, saveWorkspace, applyImport, exportBackup, exportPacket, backupFileName, MAX_JSON_CHARS } from './data.js';

const $ = id => document.getElementById(id);
const storage = { getItem: key => window.localStorage.getItem(key), setItem: (key, value) => window.localStorage.setItem(key, value) };
const loaded = loadWorkspace(storage);
let state = loaded.state, blocked = loaded.blocked, originalRaw = loaded.raw;
let valid = true;
const controls = [];
const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
function element(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}
function notice(message) { $('storage-notice').textContent = message; $('storage-notice').hidden = !message; }
notice(loaded.message);
// Definitions generate accessible labels and controls, never markup from user data.
function field(group, scope, key, label, type = 'number', options) {
  const wrap = element('div', undefined, `field${type === 'textarea' ? ' wide' : ''}`);
  const id = `${scope}-${key}`;
  const labelEl = element('label', label); labelEl.htmlFor = id;
  const input = element(type === 'select' ? 'select' : type === 'textarea' ? 'textarea' : 'input');
  input.id = id;
  if (type === 'select') {
    for (const [value, title] of options) { const option = element('option', title); option.value = value; input.append(option); }
  } else if (type !== 'textarea') {
    input.type = type;
    if (type === 'number') {
      const whole = key === 'quantity' || key === 'quoteValidDays';
      input.min = whole ? '1' : '0'; input.step = whole ? '1' : 'any';
    }
  }
  if (type === 'checkbox') { wrap.classList.add('checkbox'); wrap.append(input, labelEl); }
  else wrap.append(labelEl, input);
  $(group).append(wrap);
  controls.push({ input, scope, key, type });
  input.addEventListener(type === 'select' || type === 'checkbox' ? 'change' : 'input', () => {
    if (key === 'scenarioPreset') {
      const draft = readForm();
      draft.settings = fulfillmentPreset(draft.settings, input.value);
      fillForm(draft);
    }
    updateFromForm();
  });
}
const f = field;
f('print-fields', 'job', 'jobName', 'Job name', 'text');
f('print-fields', 'settings', 'materialCostPerKg', 'Material price · $/kg');
f('print-fields', 'job', 'gramsInput', 'Filament used · g');
f('print-fields', 'job', 'wastePct', 'Waste allowance · %');
f('print-fields', 'job', 'printTimeInput', 'Print time · hours, H:MM or 2h30m', 'text');
f('print-fields', 'settings', 'printerWatts', 'Average printer power · W');
f('print-fields', 'job', 'batchEnabled', 'Batch pricing enabled', 'checkbox');
f('print-fields', 'job', 'quantity', 'Quantity · parts');
f('print-fields', 'job', 'batchInputMode', 'Grams & time describe', 'select', [['perPart', 'One part — multiply by quantity'], ['wholeBatch', 'Whole plate / batch — already totals']]);
f('print-fields', 'job', 'jobNotes', 'Job notes', 'textarea');
for (const [key, label] of [['kwhRate', 'Electricity · $/kWh'], ['machineRatePerHr', 'Machine · $/hour'], ['laborRate', 'Labor · $/hour'], ['overheadFixed', 'Fixed overhead · $/order']]) f('shop-fields', 'settings', key, label);
f('shop-fields', 'job', 'designMinutes', 'Design / setup · minutes once per order');
f('shop-fields', 'job', 'postMinutes', 'Post-processing · minutes per part');
f('shop-fields', 'job', 'complexity', 'Labor complexity multiplier', 'select', [['1', 'Normal × 1.00'], ['1.25', 'Complex × 1.25'], ['1.5', 'Extreme × 1.50']]);
f('acquisition-fields', 'job', 'acquisitionCost', 'External file / design purchase · $');
f('acquisition-fields', 'job', 'acquisitionMode', 'Acquisition cost allocation', 'select', [['order', 'Charge once to this order'], ['spread', 'Spread once across current quantity'], ['ignore', 'Ignore — already recovered']]);
f('acquisition-fields', 'job', 'acquisitionNotes', 'Source / license notes', 'textarea');
f('fulfillment-fields', 'settings', 'scenarioPreset', 'Fulfillment preset · selecting resets costs', 'select', [['pickup', 'Pickup / local'], ['delivery', 'Delivery / meetup'], ['shipping', 'Shipping']]);
for (const [key, label] of [['packagingCost', 'Packaging · $/order'], ['shippingLabelCost', 'Shipping label · $/order'], ['deliveryMiles', 'Total delivery distance · miles, including return'], ['deliveryRatePerMile', 'Delivery · $/mile'], ['deliveryMinutes', 'Total delivery time · minutes'], ['deliveryRatePerHr', 'Delivery labor · $/hour'], ['tollsEtcCost', 'Tolls / parking · $/order']]) f('fulfillment-fields', 'settings', key, label);
for (const [key, label] of [['markupPct', 'Markup · % (not profit margin)'], ['minPrice', 'Minimum net target · $/order'], ['roundTo', 'Round up to · $ (0 = whole cents)'], ['paymentPctFee', 'Payment processing · %'], ['paymentFixedFee', 'Fixed transaction fee · $']]) f('pricing-fields', 'settings', key, label);
f('pricing-fields', 'settings', 'applyMarkupToFulfillment', 'Apply markup to fulfillment too', 'checkbox');
f('pricing-fields', 'settings', 'paymentFeeEnabled', 'Cover payment processing fees', 'checkbox');
f('profile-fields', 'profile', 'businessName', 'Business name', 'text');
f('profile-fields', 'profile', 'contactLine', 'Contact · phone, email or website', 'text');
f('profile-fields', 'profile', 'quoteValidDays', 'Quote valid for · days');
f('profile-fields', 'profile', 'depositPct', 'Deposit to start · % of total (0 = none)');
f('profile-fields', 'profile', 'showJobNotes', 'Show job notes on the customer quote', 'checkbox');
f('profile-fields', 'profile', 'quoteTerms', 'Terms printed on the quote · payment, lead time, revisions', 'textarea');

function fillForm(next) {
  for (const { input, scope, key, type } of controls) {
    if (type === 'checkbox') input.checked = next[scope][key];
    else {
      // Retain valid imported complexity values beyond the three convenient presets.
      if (key === 'complexity' && ![...input.options].some(option => option.value === String(next[scope][key]))) {
        const option = element('option', `Custom × ${next[scope][key]}`); option.value = String(next[scope][key]); input.append(option);
      }
      input.value = next[scope][key];
    }
  }
}
function readForm() {
  const draft = { ...state, job: { ...state.job }, settings: { ...state.settings }, profile: { ...state.profile } };
  for (const { input, scope, key, type } of controls) {
    draft[scope][key] = type === 'checkbox' ? input.checked
      : type === 'number' || key === 'complexity' ? (input.value.trim() === '' ? NaN : Number(input.value)) : input.value;
  }
  return draft;
}
function persist() {
  if (blocked) return;
  try { saveWorkspace(storage, state); }
  catch (error) { notice(`Autosave failed: ${error.message}. Work remains in memory. Copy a backup before closing this page.`); }
}
function showMode() {
  for (const button of document.querySelectorAll('[data-mode]')) button.setAttribute('aria-pressed', String(button.dataset.mode === state.mode));
  for (const el of document.querySelectorAll('.advanced')) el.hidden = state.mode === 'maker';
  for (const el of document.querySelectorAll('.operator')) el.hidden = state.mode !== 'operator';
}
function pairs(target, rows) {
  $(target).replaceChildren(...rows.map(([label, value, subtotal]) => {
    const row = element('div', undefined, subtotal ? 'subtotal' : undefined);
    row.append(element('dt', label), element('dd', value));
    return row;
  }));
}
function render(next = state) {
  showMode();
  let quote;
  try {
    quote = calculate(next.job, next.settings); validateProfile(next.profile); valid = true;
    $('validation-error').hidden = true;
    $('parsed-time').textContent = `Parsed time: ${parseHours(next.job.printTimeInput).toFixed(2)} hr · ${quote.totalHours.toFixed(2)} hr for the order`;
  } catch (error) {
    valid = false;
    $('validation-error').hidden = false; $('validation-error').textContent = error.message;
    $('customer-price').textContent = '—'; $('unit-price').textContent = 'Correct the input to calculate a quote.';
    $('parsed-time').textContent = 'Only valid inputs are saved. Check the message beside the quote.';
    $('breakdown').replaceChildren(); $('allocation').replaceChildren(); $('quote-meta').replaceChildren();
    closeCustomerQuote();
  }
  for (const id of ['save-quote', 'copy-summary', 'customer-quote-open', 'export-backup', 'export-packet', 'download-backup']) $(id).disabled = !valid;
  $('batch-note').textContent = !next.job.batchEnabled ? 'Single part · batch pricing is off. Quantity is retained for later use.'
    : next.job.batchInputMode === 'wholeBatch' ? 'Whole batch: entered grams and time are plate totals. Only post-processing scales per part.'
      : 'Per part: entered grams and time are multiplied by quantity. Design and fixed overhead apply once.';
  if (!quote) return;
  $('customer-price').textContent = money(quote.customerPays);
  $('unit-price').textContent = `${quote.quantity} ${quote.quantity === 1 ? 'part' : 'parts'} · ${money(quote.unitPrice)} average price / part`;
  $('quote-meta').replaceChildren(...[['Net target', quote.netTarget], ['Payment fee estimate', quote.fee], ['Estimated net received', quote.netReceived]].map(([label, amount]) => {
    const p = element('p'); p.append(element('span', label), element('b', money(amount))); return p;
  }));
  pairs('breakdown', [['Material', money(quote.material)], ['Electricity', money(quote.electricity)], ['Machine', money(quote.machine)],
    ['Design / setup · once', money(quote.design)], ['Post-processing · all parts', money(quote.post)], ['Overhead · once', money(quote.overhead)],
    ['External design / file', money(quote.acquisition)], ['Production subtotal', money(quote.production), true],
    ['Fulfillment · whole order', money(quote.fulfillment)], ['Total order cost', money(quote.totalCost), true]]);
  pairs('allocation', [['First part · allocated production', money(quote.firstAllocated)], ['Additional part · allocated production', money(quote.additionalAllocated)],
    ['Average cost incl. fulfillment', money(quote.averageCost)], ['Total material incl. waste', `${quote.totalGrams.toFixed(2)} g`]]);
  pairs('diagnostic-values', [['Electricity / machine', `${money(next.settings.kwhRate)}/kWh · ${money(next.settings.machineRatePerHr)}/h`],
    ['Labor rate / complexity', `${money(next.settings.laborRate)}/h · ×${next.job.complexity}`],
    ['Design / post minutes', `${next.job.designMinutes} once · ${next.job.postMinutes}/part`],
    ['Overhead / acquisition', `${money(quote.overhead)} · ${money(quote.acquisition)}`], ['Acquisition allocation', next.job.acquisitionMode],
    ['Markup / minimum', `${next.settings.markupPct}% · ${money(next.settings.minPrice)}`],
    ['Rounding increment', next.settings.roundTo ? money(next.settings.roundTo) : 'Whole cents'],
    ['Fulfillment / marked up', `${money(quote.fulfillment)} · ${next.settings.applyMarkupToFulfillment ? 'Yes' : 'No'}`],
    ['Payment fees', next.settings.paymentFeeEnabled ? `${next.settings.paymentPctFee}% + ${money(next.settings.paymentFixedFee)}` : 'Off']]);
  if (!$('customer-quote').hidden) buildCustomerQuote(next, quote);
}
// Customer-facing document: built only from text nodes, and only from the final order price.
let quoteRef = '', quoteDate = new Date();
const longDate = date => date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
function newQuoteRef(date) {
  const pad = n => String(n).padStart(2, '0');
  const tail = [...crypto.getRandomValues(new Uint8Array(2))].map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return `Q-${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${tail}`;
}
function buildCustomerQuote(next, q) {
  const p = next.profile, doc = $('cq-doc');
  const validUntil = new Date(quoteDate); validUntil.setDate(validUntil.getDate() + p.quoteValidDays);
  const head = element('header', undefined, 'cq-head'), from = element('div', undefined, 'cq-from');
  if (p.businessName) from.append(element('h2', p.businessName));
  else from.append(element('p', 'Add your business name in section 06 · Customer quote.', 'cq-hint'));
  if (p.contactLine) from.append(element('p', p.contactLine));
  const meta = element('div', undefined, 'cq-meta'), dl = element('dl');
  for (const [label, value] of [['Quote no.', quoteRef], ['Date', longDate(quoteDate)], ['Valid until', longDate(validUntil)]]) {
    const row = element('div'); row.append(element('dt', label), element('dd', value)); dl.append(row);
  }
  meta.append(element('p', 'QUOTE', 'cq-title'), dl);
  head.append(from, meta);
  const table = element('table'), thead = element('thead'), headRow = element('tr');
  for (const title of ['Description', 'Qty', 'Unit price', 'Amount']) headRow.append(element('th', title));
  thead.append(headRow);
  const body = element('tbody'), line = element('tr');
  line.append(element('td', next.job.jobName || 'Custom 3D printed part'), element('td', String(q.quantity)),
    element('td', money(q.unitPrice)), element('td', money(q.customerPays)));
  body.append(line);
  const foot = element('tfoot'), totalRow = element('tr'), label = element('td', 'Total (USD)');
  label.colSpan = 3; totalRow.append(label, element('td', money(q.customerPays))); foot.append(totalRow);
  if (p.depositPct > 0) {
    const { deposit, balance } = splitDeposit(q.customerPays, p.depositPct);
    const rows = [[`Deposit to start (${p.depositPct}%)`, deposit]];
    if (balance > 0) rows.push(['Balance on delivery', balance]);
    for (const [title, amount] of rows) {
      const row = element('tr', undefined, 'cq-payment'), cell = element('td', title);
      cell.colSpan = 3; row.append(cell, element('td', money(amount))); foot.append(row);
    }
  }
  table.append(thead, body, foot);
  const parts = [head, table];
  if (q.quantity > 1 && Math.round(q.unitPrice * 100) * q.quantity !== Math.round(q.customerPays * 100)) {
    parts.push(element('p', 'Unit price is the order total divided by quantity, rounded to the cent. The total above is the price of the full order.', 'cq-note'));
  }
  if (p.showJobNotes && next.job.jobNotes) parts.push(element('h3', 'Notes'), element('p', next.job.jobNotes, 'cq-text'));
  if (p.quoteTerms) parts.push(element('h3', 'Terms'), element('p', p.quoteTerms, 'cq-text'));
  parts.push(element('p', 'All prices in US dollars.', 'cq-foot'));
  doc.replaceChildren(...parts);
}
function closeCustomerQuote() {
  $('customer-quote').hidden = true; document.body.classList.remove('quote-open');
}
function updateFromForm() {
  const draft = readForm(); render(draft);
  if (valid) { state = draft; persist(); }
}
function renderHistory() {
  const articles = state.quotes.map(quote => {
    const result = calculate(quote.job, quote.settings), article = element('article');
    article.append(element('h3', quote.job.jobName || 'Untitled job'), element('strong', money(result.customerPays)),
      element('p', `${result.quantity} parts · ${quote.job.batchInputMode} · ${quote.createdAt}`));
    const open = element('button', 'Reopen quote'); open.type = 'button';
    open.addEventListener('click', () => {
      if (!window.confirm('Replace the current job and pricing settings with this saved quote?')) return;
      state = { ...state, job: { ...quote.job }, settings: { ...quote.settings } };
      fillForm(state); render(); persist(); $('job-form').scrollIntoView({ behavior: 'smooth' });
    });
    article.append(open); return article;
  });
  for (const quote of state.legacyQuotes) {
    const article = element('article'); article.append(element('h3', quote.jobName || 'Legacy quote'), element('strong', money(quote.customerPays)),
      element('p', `${quote.createdAt} · ${quote.qty} parts · ${quote.batchMode}`), element('p', 'Legacy summary only — full original inputs were not saved.'));
    articles.push(article);
  }
  $('quote-history').replaceChildren(...(articles.length ? articles : [element('p', 'No saved quotes yet. Save the current quote to keep its inputs and settings.', 'field-help')]));
}
async function copy(text, status) {
  try { await navigator.clipboard.writeText(text); $(status).textContent = 'Copied. The text is also available below.'; }
  catch { $(status).textContent = 'Clipboard unavailable. Select and copy the text below.'; }
}
for (const button of document.querySelectorAll('[data-mode]')) button.addEventListener('click', () => {
  state.mode = button.dataset.mode; render(readForm()); persist();
});
$('job-form').addEventListener('submit', event => event.preventDefault());
$('new-job').addEventListener('click', () => {
  if (!window.confirm('Start a new job? Current unsaved inputs will be replaced. Saved quotes and shop settings stay.')) return;
  state.job = { ...DEFAULT_JOB }; fillForm(state); render(); persist();
});
$('save-quote').addEventListener('click', () => {
  updateFromForm(); if (!valid) return;
  state.quotes = [{ id: crypto.randomUUID(), createdAt: new Date().toISOString(), job: { ...state.job }, settings: { ...state.settings } }, ...state.quotes].slice(0, 100);
  persist(); renderHistory(); $('action-status').textContent = 'Quote saved. The latest 100 full quotes are retained; copy backups for a longer history. View quotes in Operator mode.';
});
$('copy-summary').addEventListener('click', async () => {
  updateFromForm(); if (!valid) return;
  const q = calculate(state.job, state.settings);
  const summary = [`Print Shop Calculator — ${state.job.jobName || 'Untitled job'}`, `Customer total: ${money(q.customerPays)} USD`,
    `Quantity: ${q.quantity} · ${state.job.batchInputMode} · average ${money(q.unitPrice)}/part`,
    `Order cost: ${money(q.totalCost)} · net target ${money(q.netTarget)}`, `Payment fee estimate: ${money(q.fee)} · net received ${money(q.netReceived)}`,
    `Filament incl. waste: ${q.totalGrams.toFixed(2)} g · print duration: ${q.totalHours.toFixed(2)} h`, state.job.jobNotes].filter(Boolean).join('\n');
  $('summary-area').value = summary; $('summary-section').hidden = false; await copy(summary, 'action-status');
});
for (const [id, exporter] of [['export-backup', exportBackup], ['export-packet', exportPacket]]) $(id).addEventListener('click', async () => {
  updateFromForm(); if (!valid) return;
  const raw = exporter(state); $('json-area').value = raw; await copy(raw, 'transfer-status');
});
function runImport(raw, kind, source = kind) {
  if (!window.confirm(`Import ${source}? This replaces ${kind === 'packet' ? 'the current job and any included settings' : 'the workspace and saved quotes'}. Copy your current backup first.`)) return;
  try {
    const next = applyImport(storage, raw, kind, state);
    state = next; blocked = false; originalRaw = raw;
    fillForm(state); render(); renderHistory(); notice('');
    $('transfer-status').textContent = kind === 'legacy' ? 'Legacy inputs imported. Review order overhead and rounding. Legacy history is preserved as summaries; original storage is unchanged.'
      : kind === 'packet' ? 'Job Packet imported and recalculated. Included pricing settings were applied; otherwise this workspace’s settings were used.' : 'Backup imported and saved successfully.';
  } catch (error) { $('transfer-status').textContent = `Import rejected; current workspace unchanged. ${error.message}`; }
}
for (const kind of ['backup', 'packet', 'legacy']) $(`import-${kind}`).addEventListener('click', () => runImport($('json-area').value, kind));
$('backup-file').addEventListener('change', async () => {
  const input = $('backup-file'), file = input.files[0];
  input.value = '';
  if (!file) return;
  // Reject before reading: 4 bytes per character is the UTF-8 ceiling for the JSON size limit.
  if (file.size > MAX_JSON_CHARS * 4) {
    $('transfer-status').textContent = 'Import rejected; current workspace unchanged. The file is too large to be a Calculator backup.';
    return;
  }
  let raw;
  try { raw = await file.text(); }
  catch { $('transfer-status').textContent = 'Import rejected; current workspace unchanged. The file could not be read.'; return; }
  runImport(raw, 'backup', `backup file “${file.name}”`);
});
$('download-backup').addEventListener('click', () => {
  updateFromForm(); if (!valid) return;
  const name = backupFileName();
  const url = URL.createObjectURL(new Blob([exportBackup(state)], { type: 'application/json' }));
  const link = element('a'); link.href = url; link.download = name;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $('transfer-status').textContent = `Downloaded ${name}. Keep it somewhere outside this browser.`;
});
$('customer-quote-open').addEventListener('click', () => {
  updateFromForm(); if (!valid) return;
  quoteDate = new Date(); quoteRef = newQuoteRef(quoteDate);
  $('customer-quote').hidden = false; document.body.classList.add('quote-open');
  buildCustomerQuote(state, calculate(state.job, state.settings));
  $('customer-quote').scrollIntoView({ behavior: 'smooth' });
});
$('customer-quote-close').addEventListener('click', closeCustomerQuote);
$('customer-quote-print').addEventListener('click', () => window.print());
// Browsers print the page title and use it as the PDF name; keep the client's copy free of app branding.
const pageTitle = document.title;
window.addEventListener('beforeprint', () => { if (!$('customer-quote').hidden) document.title = `Quote ${quoteRef}`; });
window.addEventListener('afterprint', () => { document.title = pageTitle; });
$('recover-raw').addEventListener('click', () => {
  $('json-area').value = originalRaw ?? '';
  $('transfer-status').textContent = originalRaw === null ? 'No original stored JSON was found.' : 'Original stored JSON shown unchanged. Copy it somewhere safe; this action does not import or overwrite anything.';
});
fillForm(state); render(); renderHistory();
