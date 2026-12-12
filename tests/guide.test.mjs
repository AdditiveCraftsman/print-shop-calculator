// Locks the answer key in docs/QUOTE_VERIFICATION_GUIDE.md. If a price here changes,
// either the calculator changed financial policy or the guide must be updated with it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_JOB, DEFAULT_SETTINGS, calculate, fulfillmentPreset } from '../src/core.js';

// "Shared setup for all four quotes": preset first, then the listed values. New job resets the job.
const sharedSettings = () => ({ ...fulfillmentPreset({ ...DEFAULT_SETTINGS }, 'pickup'),
  materialCostPerKg: 20, printerWatts: 200, kwhRate: 0.33, machineRatePerHr: 1, laborRate: 30, overheadFixed: 0,
  packagingCost: 0, shippingLabelCost: 0, deliveryMiles: 0, deliveryMinutes: 0, tollsEtcCost: 0,
  markupPct: 0, minPrice: 0, roundTo: 0, paymentPctFee: 2.8, paymentFixedFee: 0.3,
  applyMarkupToFulfillment: false, paymentFeeEnabled: false });
const sharedJob = () => ({ ...DEFAULT_JOB, wastePct: 0, designMinutes: 0, postMinutes: 0, complexity: 1,
  batchEnabled: false, quantity: 1, batchInputMode: 'perPart', acquisitionCost: 0, acquisitionMode: 'order' });
const near = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < 1e-9, `${label}: ${actual} ≠ ${expected}`);
const cents = (value, expected, label) => assert.equal(value.toFixed(2), expected.toFixed(2), label);

function check(result, expected) {
  for (const [key, value] of Object.entries(expected)) near(result[key], value, key);
}

test('Quote 1 · single bracket, five hours', () => {
  const job = { ...sharedJob(), jobName: 'Test 1 - Single bracket', gramsInput: 100, printTimeInput: '5' };
  const r = calculate(job, sharedSettings());
  check(r, { totalHours: 5, material: 2, electricity: 0.33, machine: 5, design: 0, post: 0, overhead: 0,
    acquisition: 0, fulfillment: 0, totalCost: 7.33, netTarget: 7.33, customerPays: 7.33, netReceived: 7.33, unitPrice: 7.33 });
  const watts400 = calculate(job, { ...sharedSettings(), printerWatts: 400 });
  check(watts400, { electricity: 0.66, customerPays: 7.66 });
});

test('Quote 2 · three clips with per-part inputs (also the README example)', () => {
  const job = { ...sharedJob(), jobName: 'Test 2 - Three clips', gramsInput: 50, wastePct: 10, printTimeInput: '2h',
    batchEnabled: true, quantity: 3, batchInputMode: 'perPart', designMinutes: 10, postMinutes: 6 };
  const r = calculate(job, { ...sharedSettings(), overheadFixed: 2, markupPct: 25, roundTo: 0.5 });
  check(r, { inputHours: 2, totalHours: 6, totalGrams: 165, material: 3.3, electricity: 0.396, machine: 6,
    design: 5, post: 9, overhead: 2, totalCost: 25.696, preMinimum: 32.12, netTarget: 32.5, customerPays: 32.5 });
  cents(r.totalCost, 25.70, 'displayed order cost'); cents(r.unitPrice, 10.83, 'average price / part');
  cents(r.firstAllocated, 13.23, 'first part'); cents(r.additionalAllocated, 6.23, 'each additional part');
  cents(r.averageCost, 8.57, 'average cost incl. fulfillment');
});

test('Quote 3 · four feet on one plate, and the three acquisition allocations', () => {
  const job = { ...sharedJob(), jobName: 'Test 3 - Four feet', gramsInput: 250, printTimeInput: '3:45',
    batchEnabled: true, quantity: 4, batchInputMode: 'wholeBatch', designMinutes: 12, postMinutes: 4,
    complexity: 1.25, acquisitionCost: 12, acquisitionMode: 'spread' };
  const settings = { ...sharedSettings(), overheadFixed: 3 };
  const r = calculate(job, settings);
  check(r, { totalHours: 3.75, totalGrams: 250, material: 5, electricity: 0.2475, machine: 3.75, design: 7.5,
    post: 10, overhead: 3, acquisition: 12, fulfillment: 0, totalCost: 41.4975, customerPays: 41.5 });
  cents(r.unitPrice, 10.38, 'average price / part');
  cents(r.firstAllocated, 18.25, 'first part'); cents(r.additionalAllocated, 7.75, 'each additional part');
  const once = calculate({ ...job, acquisitionMode: 'order' }, settings);
  near(once.customerPays, 41.5, 'charge once total');
  cents(once.firstAllocated, 27.25, 'charge once first'); cents(once.additionalAllocated, 4.75, 'charge once additional');
  const ignored = calculate({ ...job, acquisitionMode: 'ignore' }, settings);
  check(ignored, { acquisition: 0, customerPays: 29.5 });
});

test('Quote 4 · shipped spacer with minimum, rounding and fee gross-up', () => {
  const job = { ...sharedJob(), jobName: 'Test 4 - Shipped spacer', gramsInput: 50, printTimeInput: '45m' };
  const shipping = fulfillmentPreset(sharedSettings(), 'shipping');
  assert.equal(shipping.packagingCost, 2); assert.equal(shipping.shippingLabelCost, 6);
  assert.equal(shipping.applyMarkupToFulfillment, true);
  const settings = { ...shipping, markupPct: 25, minPrice: 15.2, roundTo: 0.5, paymentFeeEnabled: true };
  const r = calculate(job, settings);
  check(r, { totalHours: 0.75, material: 1, electricity: 0.0495, machine: 0.75, production: 1.7995, fulfillment: 8,
    totalCost: 9.7995, preMinimum: 12.249375, netTarget: 15.5, customerPays: 16.5, fee: 0.762, netReceived: 15.738 });
  cents(r.production, 1.80, 'production subtotal'); cents(r.totalCost, 9.80, 'order cost');
  cents(r.fee, 0.76, 'fee'); cents(r.netReceived, 15.74, 'net received');
  check(calculate(job, { ...settings, minPrice: 0 }), { netTarget: 12.5, customerPays: 13.5 });
  check(calculate(job, { ...settings, minPrice: 0, applyMarkupToFulfillment: false }), { netTarget: 10.5, customerPays: 11.5 });
});

test('the guide\'s invalid time "10min" is rejected', () => {
  assert.throws(() => calculate({ ...sharedJob(), printTimeInput: '10min' }, sharedSettings()), /print time/i);
});
