// Pure, DOM-free economic model. Monetary outputs are USD; final prices are cents.
export const DEFAULT_SETTINGS = Object.freeze({
  printerWatts: 200, materialCostPerKg: 20, kwhRate: 0.26, machineRatePerHr: 1,
  laborRate: 25, overheadFixed: 0, markupPct: 35, minPrice: 10, roundTo: 1,
  scenarioPreset: 'pickup', packagingCost: 1.5, shippingLabelCost: 0,
  deliveryMiles: 0, deliveryRatePerMile: 0.6, deliveryMinutes: 0,
  deliveryRatePerHr: 20, tollsEtcCost: 0, applyMarkupToFulfillment: false,
  paymentFeeEnabled: true, paymentPctFee: 2.9, paymentFixedFee: 0.3
});
export const DEFAULT_JOB = Object.freeze({
  jobName: '', jobNotes: '', printerId: '', materialId: '', gramsInput: 100,
  wastePct: 8, printTimeInput: '2', batchEnabled: false, quantity: 1,
  batchInputMode: 'perPart', designMinutes: 5, postMinutes: 10, complexity: 1,
  acquisitionCost: 0, acquisitionMode: 'order', acquisitionNotes: ''
});
// Business identity printed on customer quotes. Workspace-level, never part of a Job Packet.
export const DEFAULT_PROFILE = Object.freeze({
  businessName: '', contactLine: '', quoteValidDays: 14, depositPct: 0, quoteTerms: '', showJobNotes: false
});
export function defaultState() {
  return { mode: 'seller', settings: { ...DEFAULT_SETTINGS }, job: { ...DEFAULT_JOB }, profile: { ...DEFAULT_PROFILE },
    components: [], quotes: [], legacyQuotes: [] };
}
export function object(value, name) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${name} must be an object.`);
  return value;
}
export function allowed(value, keys, name) {
  object(value, name);
  const extra = Object.keys(value).find(key => !keys.includes(key));
  if (extra) throw new Error(`${name}: unsupported field ${extra}.`);
}
export function number(value, name, min = 0, max = 1e9) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
    throw new Error(`${name} must be a finite number between ${min} and ${max}.`);
  }
  return value;
}
export function text(value, name, max = 10000) {
  if (typeof value !== 'string' || value.length > max) throw new Error(`${name} must be text, up to ${max} characters.`);
  return value;
}
function choice(value, choices, name) {
  if (!choices.includes(value)) throw new Error(`${name} must be ${choices.join(' or ')}.`);
  return value;
}
export function parseHours(input) {
  const value = String(input).trim();
  let hours;
  if (/^\d+(?:\.\d+)?$/.test(value)) hours = Number(value);
  else if (/^\d+:\d{2}$/.test(value)) {
    const [h, m] = value.split(':').map(Number);
    if (m >= 60) throw new Error('Print time minutes must be between 00 and 59.');
    hours = h + m / 60;
  } else {
    const match = value.match(/^(?:(\d+(?:\.\d+)?)\s*h)?\s*(?:(\d+(?:\.\d+)?)\s*m)?$/i);
    if (!match || (!match[1] && !match[2])) throw new Error('Enter print time as 2.5, 2:30, 2h30m, 2h or 45m.');
    hours = Number(match[1] || 0) + Number(match[2] || 0) / 60;
  }
  return number(hours, 'Print hours', 0, 1e6);
}
function record(input, defaults, name) {
  allowed(input, Object.keys(defaults), name);
  for (const [key, initial] of Object.entries(defaults)) {
    if (!Object.hasOwn(input, key)) throw new Error(`${name}.${key} is required.`);
    if (typeof initial === 'number') number(input[key], `${name}.${key}`);
    else if (typeof initial === 'boolean') {
      if (typeof input[key] !== 'boolean') throw new Error(`${name}.${key} must be true or false.`);
    } else text(input[key], `${name}.${key}`);
  }
  return { ...input };
}
export function validateSettings(input) {
  const result = record(input, DEFAULT_SETTINGS, 'Settings');
  choice(result.scenarioPreset, ['pickup', 'delivery', 'shipping'], 'Fulfillment preset');
  if (result.paymentPctFee >= 100) throw new Error('Payment percentage must be less than 100%.');
  number(result.roundTo, 'Rounding increment', 0, 1e6);
  if (Math.abs(result.roundTo * 100 - Math.round(result.roundTo * 100)) > 1e-7) {
    throw new Error('Rounding increment must use whole cents.');
  }
  return result;
}
export function validateJob(input) {
  const result = record(input, DEFAULT_JOB, 'Job');
  number(result.quantity, 'Quantity', 1, 100000);
  if (!Number.isInteger(result.quantity)) throw new Error('Quantity must be a whole number.');
  number(result.complexity, 'Complexity', 0.1, 10);
  choice(result.batchInputMode, ['perPart', 'wholeBatch'], 'Batch input mode');
  choice(result.acquisitionMode, ['order', 'spread', 'ignore'], 'Acquisition allocation');
  text(result.jobName, 'Job name', 200);
  text(result.jobNotes, 'Job notes', 2000);
  text(result.acquisitionNotes, 'Acquisition notes', 2000);
  text(result.printerId, 'Printer ID', 200);
  text(result.materialId, 'Material ID', 200);
  text(result.printTimeInput, 'Print time', 80);
  parseHours(result.printTimeInput);
  return result;
}
export function validateProfile(input) {
  const result = record(input, DEFAULT_PROFILE, 'Quote profile');
  text(result.businessName, 'Business name', 120);
  text(result.contactLine, 'Contact line', 300);
  text(result.quoteTerms, 'Quote terms', 2000);
  number(result.quoteValidDays, 'Quote valid days', 1, 365);
  if (!Number.isInteger(result.quoteValidDays)) throw new Error('Quote valid days must be a whole number.');
  number(result.depositPct, 'Deposit percentage', 0, 100);
  return result;
}
// Splits a final price for payment terms only; never changes it. Deposit + balance always equals the total.
export function splitDeposit(total, pct) {
  const cents = Math.round(total * 100), deposit = Math.round(cents * pct / 100 + 1e-7);
  return { deposit: deposit / 100, balance: (cents - deposit) / 100 };
}
// Always charge whole cents. Optional increments are whole cents, never fractions.
export function roundPrice(value, increment = 0) {
  const step = Math.max(1, Math.round(increment * 100));
  return Math.ceil((value * 100 - 1e-7) / step) * step / 100;
}
// Order-level policy shared by single and multi-part orders: markup, minimum, rounding, then payment fees.
function priceOrder(production, fulfillment, s) {
  const totalCost = production + fulfillment;
  const preMinimum = (production + (s.applyMarkupToFulfillment ? fulfillment : 0)) * (1 + s.markupPct / 100)
    + (s.applyMarkupToFulfillment ? 0 : fulfillment);
  const netTarget = roundPrice(Math.max(preMinimum, s.minPrice), s.roundTo);
  const gross = s.paymentFeeEnabled ? (netTarget + s.paymentFixedFee) / (1 - s.paymentPctFee / 100) : netTarget;
  const customerPays = roundPrice(gross, s.roundTo);
  const fee = s.paymentFeeEnabled ? customerPays * s.paymentPctFee / 100 + s.paymentFixedFee : 0;
  return { totalCost, preMinimum, netTarget, customerPays, fee, netReceived: customerPays - fee };
}
export function calculate(jobInput, settingsInput) {
  const job = validateJob(jobInput);
  const s = validateSettings(settingsInput);
  const quantity = job.batchEnabled ? job.quantity : 1;
  const multiplier = job.batchInputMode === 'wholeBatch' ? 1 : quantity;
  const inputHours = parseHours(job.printTimeInput);
  const totalHours = inputHours * multiplier;
  const totalGrams = job.gramsInput * (1 + job.wastePct / 100) * multiplier;
  const material = totalGrams / 1000 * s.materialCostPerKg;
  const electricity = s.printerWatts / 1000 * totalHours * s.kwhRate;
  const machine = totalHours * s.machineRatePerHr;
  const design = job.designMinutes / 60 * s.laborRate * job.complexity;
  const postPerPart = job.postMinutes / 60 * s.laborRate * job.complexity;
  const post = postPerPart * quantity;
  const acquisition = job.acquisitionMode === 'ignore' ? 0 : job.acquisitionCost;
  const variable = material + electricity + machine;
  const orderOnly = design + s.overheadFixed + acquisition;
  const production = variable + design + post + s.overheadFixed + acquisition;
  const delivery = s.deliveryMiles * s.deliveryRatePerMile + s.deliveryMinutes / 60 * s.deliveryRatePerHr + s.tollsEtcCost;
  const fulfillment = s.packagingCost + s.shippingLabelCost + delivery;
  const { totalCost, preMinimum, netTarget, customerPays, fee, netReceived } = priceOrder(production, fulfillment, s);
  const variablePerPart = variable / quantity;
  // Whole-plate production is allocated evenly, not described as marginal cost.
  const acquisitionOnFirst = job.acquisitionMode === 'order' ? acquisition : 0;
  const acquisitionEach = job.acquisitionMode === 'spread' ? acquisition / quantity : 0;
  const additionalAllocated = variablePerPart + postPerPart + acquisitionEach;
  const firstAllocated = additionalAllocated + design + s.overheadFixed + acquisitionOnFirst;
  const result = { quantity, inputHours, totalHours, totalGrams, material, electricity, machine,
    design, post, overhead: s.overheadFixed, acquisition, production, delivery, fulfillment,
    totalCost, preMinimum, netTarget, customerPays, fee, netReceived,
    unitPrice: customerPays / quantity, averageCost: totalCost / quantity,
    firstAllocated, additionalAllocated, orderOnly };
  for (const [key, value] of Object.entries(result)) number(value, `Calculated ${key}`, 0, 1e12);
  return result;
}
export function fulfillmentPreset(settings, name) {
  choice(name, ['pickup', 'delivery', 'shipping'], 'Fulfillment preset');
  return { ...settings, scenarioPreset: name, packagingCost: name === 'shipping' ? 2 : 1.5,
    shippingLabelCost: name === 'shipping' ? 6 : 0, deliveryMiles: name === 'delivery' ? 10 : 0,
    deliveryMinutes: name === 'delivery' ? 30 : 0, tollsEtcCost: 0,
    applyMarkupToFulfillment: name === 'shipping' };
}
// Multi-part orders: different parts, each with its own inputs, priced as one order.
// An empty list means a normal single-design job, so single-part pricing never depends on this code.
export const MAX_COMPONENTS = 50;
export const COMPONENT_RATES = Object.freeze(['materialCostPerKg', 'printerWatts', 'kwhRate', 'machineRatePerHr', 'laborRate']);
const COMPONENT_FIELDS = ['name', 'quantity', 'gramsInput', 'printTimeInput', 'batchInputMode', 'wastePct', 'postMinutes'];
const COMPONENT_LABELS = { quantity: 'Quantity', gramsInput: 'Filament', printTimeInput: 'Print time', batchInputMode: 'Grams and time mode',
  wastePct: 'Waste allowance', postMinutes: 'Post-processing', materialCostPerKg: 'Material price', printerWatts: 'Printer power',
  kwhRate: 'Electricity rate', machineRatePerHr: 'Machine rate', laborRate: 'Labor rate' };
function validateComponent(input, index) {
  const where = `Part ${index + 1}`;
  allowed(input, [...COMPONENT_FIELDS, 'rates'], where);
  for (const key of COMPONENT_FIELDS) if (!Object.hasOwn(input, key)) throw new Error(`${where}: ${key} is required.`);
  text(input.name, `${where}: Name`, 120);
  if (!input.name.trim()) throw new Error(`${where}: enter a name.`);
  const label = `${where} (${input.name.trim()})`, rates = input.rates === undefined ? {} : input.rates;
  number(input.quantity, `${label}: Quantity`, 1, 100000);
  if (!Number.isInteger(input.quantity)) throw new Error(`${label}: Quantity must be a whole number.`);
  for (const key of ['gramsInput', 'wastePct', 'postMinutes']) number(input[key], `${label}: ${COMPONENT_LABELS[key]}`);
  choice(input.batchInputMode, ['perPart', 'wholeBatch'], `${label}: ${COMPONENT_LABELS.batchInputMode}`);
  text(input.printTimeInput, `${label}: Print time`, 80);
  try { parseHours(input.printTimeInput); } catch (error) { throw new Error(`${label}: ${error.message}`); }
  allowed(rates, COMPONENT_RATES, `${label} rates`);
  for (const [key, value] of Object.entries(rates)) number(value, `${label}: ${COMPONENT_LABELS[key]}`);
  return { ...Object.fromEntries(COMPONENT_FIELDS.map(key => [key, input[key]])), rates: { ...rates } };
}
export function validateComponents(input) {
  if (!Array.isArray(input) || input.length > MAX_COMPONENTS) throw new Error(`Parts must be a list of at most ${MAX_COMPONENTS}.`);
  return input.map(validateComponent);
}
export function calculateMultipart(componentsInput, orderInput, settingsInput) {
  const order = validateJob(orderInput), settings = validateSettings(settingsInput);
  const components = validateComponents(componentsInput);
  if (!components.length) throw new Error('Add at least one part.');
  // Each part's own production cost: no order-level charges, markup, minimum, rounding or fees.
  const rows = components.map(({ name, rates, ...inputs }) => {
    const q = calculate({ ...DEFAULT_JOB, ...inputs, batchEnabled: true, complexity: order.complexity, designMinutes: 0 },
      { ...settings, ...rates, overheadFixed: 0, packagingCost: 0, shippingLabelCost: 0, deliveryMiles: 0,
        deliveryMinutes: 0, tollsEtcCost: 0, markupPct: 0, minPrice: 0, roundTo: 0, paymentFeeEnabled: false });
    return { name, quantity: q.quantity, totalGrams: q.totalGrams, totalHours: q.totalHours, material: q.material,
      electricity: q.electricity, machine: q.machine, post: q.post, directCost: q.production };
  });
  const sum = key => rows.reduce((total, row) => total + row[key], 0);
  const directCost = sum('directCost'), quantity = sum('quantity');
  // Design, overhead, acquisition and fulfillment are charged once for the order.
  const shared = calculate({ ...order, gramsInput: 0, printTimeInput: '0', postMinutes: 0, batchEnabled: false }, settings);
  const production = directCost + shared.production;
  const priced = priceOrder(production, shared.fulfillment, settings);
  const result = { quantity, totalHours: sum('totalHours'), totalGrams: sum('totalGrams'), material: sum('material'),
    electricity: sum('electricity'), machine: sum('machine'), design: shared.design, post: sum('post'),
    overhead: shared.overhead, acquisition: shared.acquisition, directCost, sharedCost: shared.totalCost,
    production, delivery: shared.delivery, fulfillment: shared.fulfillment, ...priced };
  for (const [key, value] of Object.entries(result)) number(value, `Calculated ${key}`, 0, 1e12);
  // Split the final price by direct cost (by quantity if nothing has a direct cost); largest remainders get the leftover cents.
  const weights = rows.map(row => directCost > 0 ? row.directCost / directCost : row.quantity / quantity);
  const cents = Math.round(priced.customerPays * 100);
  const raw = weights.map(weight => weight * cents), allocated = raw.map(Math.floor);
  const rank = raw.map((value, i) => ({ i, remainder: value - allocated[i] })).sort((a, b) => b.remainder - a.remainder || a.i - b.i);
  const remaining = cents - allocated.reduce((a, b) => a + b, 0);
  for (let i = 0; i < remaining; i++) allocated[rank[i % rank.length].i]++;
  return { ...result, components: rows.map((row, i) => ({ ...row, allocatedSharedCost: shared.totalCost * weights[i],
    allocatedSellingPrice: allocated[i] / 100 })) };
}
// The one entry point for app and data code, so a multi-part order can never be priced as a single part by accident.
export function calculateOrder({ job, settings, components }) {
  return components.length ? calculateMultipart(components, job, settings) : calculate(job, settings);
}
