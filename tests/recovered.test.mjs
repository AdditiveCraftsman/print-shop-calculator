import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';

const bytes = readFileSync(new URL('../archive/netlify/2026-10-23/index.html', import.meta.url));
const html = bytes.toString('utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

// Run the archived script in isolated memory. Inject an observation hook into a
// copy of the script, never the evidence file. DOM stubs are not a browser test.
function recovered() {
  const elements = new Map();
  for (const [, id] of html.matchAll(/\bid="([^"]+)"/g)) {
    elements.set(id, {
      tagName: 'INPUT', value: '', textContent: '', innerHTML: '', style: {},
      classList: { toggle() {} }, addEventListener() {}
    });
  }
  const memory = new Map();
  const context = vm.createContext({
    document: { getElementById: id => elements.get(id), querySelectorAll: () => [] },
    localStorage: {
      getItem: key => memory.get(key) ?? null,
      setItem: (key, value) => memory.set(key, value),
      removeItem: key => memory.delete(key)
    }
  });
  const marker = '  syncUIFromState();\n  render();\n})();';
  const normalized = script.replaceAll('\r\n', '\n');
  assert.equal(normalized.split(marker).length, 2, 'observation hook must have exactly one insertion point');
  const observed = normalized.replace(marker,
    `  globalThis.recovery = { calc, parseHours, computeGross, applyPreset, defaults,
       get state() { return state; }, set state(value) { state = value; } };\n${marker}`);
  new vm.Script(observed).runInContext(context, { timeout: 1000 });
  return { api: context.recovery, elements, memory };
}

function isolated(overrides = {}) {
  const { api } = recovered();
  api.state = { ...api.defaults,
    gramsUsed: 0, printTime: '0', designMinutes: 0, postMinutes: 0,
    overheadFixed: 0, packagingCost: 0, markupPct: 0, minPrice: 0,
    roundTo: 0, paymentFeeEnabled: 0, ...overrides };
  return api;
}

test('archived deployment has its recorded byte-level SHA-256', () => {
  assert.equal(createHash('sha256').update(bytes).digest('hex'),
    'd80443700ef0427763e2c68cce684ddb73829c1c588dbcbc82b628cb0b324a3a');
});
test('recovered inline JavaScript parses and document closes', () => {
  assert.ok(script);
  new vm.Script(script);
  assert.match(html, /<\/script>\s*<\/body>\s*<\/html>\s*$/);
});
test('default isolated initialization populates fields and computes a 17 dollar quote', () => {
  const { api, elements, memory } = recovered();
  assert.equal(elements.get('printerWatts').value, 200);
  assert.equal(elements.get('materialCostPerKg').value, 20);
  assert.equal(api.calc().customerPays, 17);
  assert.equal(memory.size, 1);
});
test('internal UI modes do not change economics', () => {
  const { api } = recovered();
  const original = JSON.stringify(api.calc());
  for (const mode of ['simple', 'normal', 'expert']) {
    api.state.uiMode = mode;
    assert.equal(JSON.stringify(api.calc()), original);
  }
});
test('decimal and H:MM time formats parse', () => {
  const { api } = recovered();
  close(api.parseHours('15.1'), 15.1);
  close(api.parseHours('3:30'), 3.5);
});
test('KNOWN GAP: suffixed and invalid times silently evaluate to zero', () => {
  const { api } = recovered();
  assert.equal(api.parseHours('15h6m'), 0);
  assert.equal(api.parseHours('invalid'), 0);
});
test('material includes waste once', () => {
  close(isolated({ gramsUsed: 100, wastePct: 10, materialCostPerKg: 20 }).calc().variableMat, 2.2);
});
test('electricity and machine cost use hours', () => {
  const quote = isolated({ printTime: '2', printerWatts: 200, kwhRate: 0.26, machineRatePerHr: 1 }).calc();
  close(quote.variableElec, 0.104);
  close(quote.variableMachine, 2);
});
test('design is once per order and post labor once per part', () => {
  const quote = isolated({ batchEnabled: 1, batchQuantity: 3,
    laborRate: 30, designMinutes: 10, postMinutes: 5 }).calc();
  close(quote.laborCost, 12.5);
  close(quote.totalBaseCost, 12.5);
});
test('complexity multiplies both design and post labor', () => {
  close(isolated({ batchEnabled: 1, batchQuantity: 3, complexity: 1.5,
    laborRate: 30, designMinutes: 10, postMinutes: 5 }).calc().laborCost, 18.75);
});
test('per-part grams/time scale total costs by quantity', () => {
  const quote = isolated({ batchEnabled: 1, batchQuantity: 3,
    gramsUsed: 100, wastePct: 10, printTime: '2' }).calc();
  close(quote.totalBaseCost, (2.2 + 0.104 + 2) * 3);
  close(quote.totalFilament, 330);
});
test('whole-batch grams/time are counted once', () => {
  const quote = isolated({ batchEnabled: 1, batchQuantity: 3, batchInputMode: 'wholeBatch',
    gramsUsed: 100, wastePct: 10, printTime: '2' }).calc();
  close(quote.totalBaseCost, 2.2 + 0.104 + 2);
  close(quote.totalFilament, 110);
});
test('KNOWN DEVIATION: fixed overhead repeats per part, but once for whole batch', () => {
  const api = isolated({ batchEnabled: 1, batchQuantity: 3, overheadFixed: 2 });
  close(api.calc().totalBaseCost, 6);
  api.state.batchInputMode = 'wholeBatch';
  close(api.calc().totalBaseCost, 2);
});
test('KNOWN DISPLAY GAP: per-input material is not the batch material total', () => {
  const quote = isolated({ batchEnabled: 1, batchQuantity: 3,
    gramsUsed: 100, wastePct: 10 }).calc();
  close(quote.variableMat, 2.2);
  close(quote.totalBaseCost, 6.6);
});
test('fulfillment is per order, including delivery time and mileage', () => {
  const quote = isolated({ batchEnabled: 1, batchQuantity: 3, packagingCost: 2,
    shippingLabelCost: 6, deliveryMiles: 10, deliveryRatePerMile: 0.6,
    deliveryMinutes: 30, deliveryRatePerHr: 20, tollsEtcCost: 1 }).calc();
  close(quote.fulfillmentCost, 25);
});
test('fulfillment markup policy is explicit in the model', () => {
  const api = isolated({ overheadFixed: 10, packagingCost: 2, markupPct: 50 });
  close(api.calc().netTarget, 17);
  api.state.applyMarkupToFulfillment = 1;
  close(api.calc().netTarget, 18);
});
test('minimum price applies to total order before upward rounding', () => {
  const quote = isolated({ batchEnabled: 1, batchQuantity: 3, minPrice: 10.2, roundTo: 1 }).calc();
  close(quote.netTarget, 11);
});
test('payment gross-up covers percentage and fixed transaction fees', () => {
  const api = isolated({ minPrice: 100, paymentFeeEnabled: 1, paymentPctFee: 3, paymentFixedFee: 0.3 });
  const quote = api.calc();
  close(quote.customerPays, 100.3 / 0.97);
  close(quote.netReceived, 100);
});
test('fees are grossed up and rounded again after net target rounding', () => {
  const quote = isolated({ minPrice: 100, roundTo: 1, paymentFeeEnabled: 1,
    paymentPctFee: 3, paymentFixedFee: 0.3 }).calc();
  close(quote.customerPays, 104);
  close(quote.netReceived, 100.58);
});
test('no external script or stylesheet is needed by this deployment', () => {
  assert.doesNotMatch(html, /<script[^>]+src=/i);
  assert.doesNotMatch(html, /<link[^>]+rel=["']stylesheet/i);
});
