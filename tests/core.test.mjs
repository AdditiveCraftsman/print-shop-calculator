import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculate, defaultState, parseHours, roundPrice, fulfillmentPreset } from '../src/core.js';

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} != ${expected}`);
function blank(job = {}, settings = {}) {
  const s = defaultState();
  return { job: { ...s.job, gramsInput: 0, printTimeInput: '0', designMinutes: 0, postMinutes: 0, ...job },
    settings: { ...s.settings, packagingCost: 0, minPrice: 0, markupPct: 0, roundTo: 0, paymentFeeEnabled: false, ...settings } };
}
const quote = (job, settings) => { const s = blank(job, settings); return calculate(s.job, s.settings); };

test('fresh defaults are independent and default quote is 17 USD', () => {
  const a = defaultState(), b = defaultState(); a.job.jobName = 'changed';
  assert.equal(b.job.jobName, ''); assert.equal(calculate(b.job, b.settings).customerPays, 17);
});
test('time parses decimal, H:MM and suffixed forms', () => {
  for (const [input, expected] of [['6', 6], ['15.1', 15.1], ['3:30', 3.5], ['15h6m', 15.1],
    ['15h 6m', 15.1], ['2h', 2], ['45m', 0.75], ['0', 0], ['1.5h', 1.5], ['90m', 1.5]]) near(parseHours(input), expected);
});
test('invalid or ambiguous time is rejected instead of zeroed', () => {
  for (const input of ['', 'abc', '1:60', '1:2', '1:30:20', '-2', 'Infinity', '2 hours', '1h x', ':30']) assert.throws(() => parseHours(input));
});
test('per-part material, electricity and machine use full batch totals', () => {
  const q = quote({ gramsInput: 100, wastePct: 10, printTimeInput: '2', batchEnabled: true, quantity: 3 });
  near(q.material, 6.6); near(q.electricity, 0.312); near(q.machine, 6); near(q.totalGrams, 330); near(q.totalHours, 6);
});
test('whole-batch inputs count once regardless of quantity', () => {
  const q = quote({ gramsInput: 100, wastePct: 10, printTimeInput: '2', batchEnabled: true, quantity: 3, batchInputMode: 'wholeBatch' });
  near(q.material, 2.2); near(q.electricity, 0.104); near(q.machine, 2); near(q.totalGrams, 110); near(q.totalHours, 2);
});
test('batch off has effective quantity one without losing entered quantity', () => {
  const s = blank({ batchEnabled: false, quantity: 5, gramsInput: 100, wastePct: 0 });
  const q = calculate(s.job, s.settings); near(q.material, 2); assert.equal(q.quantity, 1); assert.equal(s.job.quantity, 5);
});
test('design is once and post-processing per part with visible complexity factor', () => {
  const q = quote({ batchEnabled: true, quantity: 3, designMinutes: 10, postMinutes: 5, complexity: 1.5 }, { laborRate: 30 });
  near(q.design, 7.5); near(q.post, 11.25); near(q.production, 18.75);
});
test('fixed overhead is per order in both input interpretations', () => {
  for (const mode of ['perPart', 'wholeBatch']) near(quote({ batchEnabled: true, quantity: 3, batchInputMode: mode }, { overheadFixed: 2 }).production, 2);
});
test('fulfillment is per order including total delivery mileage and time', () => {
  const q = quote({ batchEnabled: true, quantity: 3 }, { packagingCost: 2, shippingLabelCost: 6,
    deliveryMiles: 10, deliveryRatePerMile: 0.6, deliveryMinutes: 30, deliveryRatePerHr: 20, tollsEtcCost: 1 });
  near(q.fulfillment, 25); near(q.totalCost, 25);
});
test('markup scope includes fulfillment only when selected', () => {
  near(quote({}, { overheadFixed: 10, packagingCost: 2, markupPct: 50 }).netTarget, 17);
  near(quote({}, { overheadFixed: 10, packagingCost: 2, markupPct: 50, applyMarkupToFulfillment: true }).netTarget, 18);
});
test('order minimum is rounded once for the order, not per unit', () => {
  const q = quote({ batchEnabled: true, quantity: 3 }, { minPrice: 10.2, roundTo: 1 });
  near(q.netTarget, 11); near(q.customerPays, 11); near(q.unitPrice, 11 / 3);
});
test('final prices round upward to cents even with increment disabled', () => {
  near(roundPrice(10.001), 10.01); near(roundPrice(10.01), 10.01); near(roundPrice(10.01, 0.25), 10.25);
  near(quote({}, { overheadFixed: 10.001 }).customerPays, 10.01);
});
test('payment gross-up uses final transaction total and protects net target', () => {
  const q = quote({}, { minPrice: 100, paymentFeeEnabled: true, paymentPctFee: 3, paymentFixedFee: 0.3 });
  near(q.customerPays, 103.41); near(q.fee, 103.41 * 0.03 + 0.3); assert.ok(q.netReceived >= q.netTarget);
  const rounded = quote({}, { minPrice: 100, roundTo: 1, paymentFeeEnabled: true, paymentPctFee: 3, paymentFixedFee: 0.3 });
  near(rounded.customerPays, 104); near(rounded.netReceived, 100.58);
});
test('acquisition is counted once; spread changes allocation, ignore removes cost', () => {
  const common = { batchEnabled: true, quantity: 3, acquisitionCost: 30 };
  const order = quote({ ...common, acquisitionMode: 'order' });
  const spread = quote({ ...common, acquisitionMode: 'spread' });
  near(order.production, 30); near(spread.production, 30);
  near(order.firstAllocated, 30); near(order.additionalAllocated, 0);
  near(spread.firstAllocated, 10); near(spread.additionalAllocated, 10);
  near(quote({ ...common, acquisitionMode: 'ignore' }).production, 0);
});
test('first plus additional allocated costs reconcile in all batch and acquisition modes', () => {
  for (const batchInputMode of ['perPart', 'wholeBatch']) for (const acquisitionMode of ['order', 'spread', 'ignore']) {
    const q = quote({ gramsInput: 110, printTimeInput: '3h30m', batchEnabled: true, quantity: 7,
      batchInputMode, designMinutes: 10, postMinutes: 5, acquisitionCost: 20, acquisitionMode }, { overheadFixed: 2 });
    near(q.firstAllocated + q.additionalAllocated * (q.quantity - 1), q.production);
  }
});
test('workspace mode never alters calculation', () => {
  const state = defaultState(), expected = calculate(state.job, state.settings);
  for (const mode of ['maker', 'seller', 'operator']) { state.mode = mode; assert.deepEqual(calculate(state.job, state.settings), expected); }
});
test('invalid economic values are rejected, never clamped silently', () => {
  for (const value of [-1, NaN, Infinity, '20', null]) assert.throws(() => quote({}, { laborRate: value }));
  for (const quantity of [0, 1.2, 100001]) assert.throws(() => quote({ quantity }));
  for (const paymentPctFee of [100, 101]) assert.throws(() => quote({}, { paymentPctFee }));
  assert.throws(() => quote({}, { roundTo: 0.001 }));
  assert.throws(() => quote({ batchInputMode: 'unknown' }));
  assert.throws(() => quote({ acquisitionMode: 'amortize' }));
});
test('computed overflow is rejected visibly', () => {
  assert.throws(() => quote({ gramsInput: 1e9, wastePct: 1e9 }, { materialCostPerKg: 1e9 }));
});
test('preset changes explicit fulfillment costs while retaining rates', () => {
  const original = defaultState().settings, next = fulfillmentPreset(original, 'delivery');
  assert.equal(next.deliveryMiles, 10); assert.equal(next.deliveryMinutes, 30); assert.equal(next.deliveryRatePerHr, 20);
  assert.equal(original.deliveryMiles, 0);
  assert.equal(fulfillmentPreset(next, 'shipping').applyMarkupToFulfillment, true);
});
test('pricing invariants hold over batch modes, quantities, fee rates and increments', () => {
  for (const batchInputMode of ['perPart', 'wholeBatch']) for (const quantity of [1, 3, 19])
    for (const paymentPctFee of [0, 2.9, 25, 99]) for (const roundTo of [0, 0.05, 1]) {
      const q = quote({ batchEnabled: true, quantity, batchInputMode, gramsInput: 123.4, printTimeInput: '2:30',
        designMinutes: 7, postMinutes: 3, acquisitionCost: 11.23 },
      { overheadFixed: 2.5, packagingCost: 1.75, markupPct: 37, minPrice: 15, paymentFeeEnabled: true, paymentPctFee, paymentFixedFee: 0.3, roundTo });
      assert.ok(q.netReceived + 1e-7 >= q.netTarget);
      near(q.production + q.fulfillment, q.totalCost);
      near(q.unitPrice * q.quantity, q.customerPays);
      near(q.material + q.electricity + q.machine + q.design + q.post + q.overhead + q.acquisition, q.production);
    }
});
