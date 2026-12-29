// Multi-part orders. The acceptance job is the user's Cherubim order from pull request 1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFAULT_JOB, MAX_COMPONENTS, calculate, calculateMultipart, calculateOrder, defaultState } from '../src/core.js';
import { exportBackup, importBackup, exportPacket, importPacket, saveWorkspace, MAX_JSON_CHARS } from '../src/data.js';

const near = (a, b, label = '') => assert.ok(Math.abs(a - b) < 1e-8, `${label} ${a} != ${b}`);
const cents = value => Math.round(value * 100);
const part = (name, gramsInput, printTimeInput, quantity = 2) =>
  ({ name, gramsInput, printTimeInput, quantity, batchInputMode: 'perPart', wastePct: 8, postMinutes: 0, rates: {} });
const fixture = name => readFileSync(new URL(`../examples/${name}`, import.meta.url), 'utf8');
function cherubim() {
  const s = defaultState();
  s.job = { ...s.job, jobName: 'Cherubim statue', designMinutes: 30 };
  s.settings = { ...s.settings, materialCostPerKg: 25, kwhRate: 0.34, machineRatePerHr: 2, packagingCost: 0 };
  s.components = [part('Base', 166.84, '3:01'), part('Body', 334.96, '7:25'), part('Wing set', 170.73, '5:26')];
  return s;
}
const reconciles = q => assert.equal(q.components.reduce((n, c) => n + cents(c.allocatedSellingPrice), 0), cents(q.customerPays));

test('acceptance order: exact totals, $160 at the real 31:44 and $161 only at a rounded 32 hours', () => {
  const s = cherubim(), q = calculateOrder(s);
  near(q.totalGrams, 1345.06 * 1.08); near(q.totalHours, 31 + 44 / 60); near(q.totalCost, 114.44115333333333);
  assert.equal(q.netTarget, 155); assert.equal(q.customerPays, 160);
  assert.deepEqual(q.components.map(c => c.allocatedSellingPrice), [33.72, 76.54, 49.74]); reconciles(q);
  const rounded = calculate({ ...s.job, postMinutes: 0, gramsInput: 1345.06, printTimeInput: '32' }, s.settings);
  near(rounded.totalCost, 114.99262); assert.equal(rounded.customerPays, 161);
});
test('mixed order matches the same totals entered as one job', () => {
  const s = cherubim(), q = calculateOrder(s);
  const one = calculate({ ...s.job, postMinutes: 0, gramsInput: 1345.06, printTimeInput: '31:44' }, s.settings);
  for (const key of ['material', 'electricity', 'machine', 'design', 'overhead', 'acquisition', 'production', 'fulfillment', 'totalCost',
    'preMinimum', 'netTarget', 'customerPays', 'fee', 'netReceived']) near(q[key], one[key], key);
  near(q.components.reduce((n, c) => n + c.allocatedSharedCost, 0), q.sharedCost);
  near(q.directCost + q.sharedCost, q.totalCost);
});
test('a one-part list prices exactly like the single job it came from', () => {
  for (const batchInputMode of ['perPart', 'wholeBatch']) for (const acquisitionMode of ['order', 'spread', 'ignore']) {
    const { settings } = defaultState();
    const job = { ...DEFAULT_JOB, batchEnabled: true, quantity: 3, batchInputMode, complexity: 1.25, acquisitionCost: 12, acquisitionMode };
    const s = { ...settings, overheadFixed: 3, applyMarkupToFulfillment: true, shippingLabelCost: 6 };
    const single = calculate(job, s);
    const q = calculateMultipart([{ name: 'Only', ...Object.fromEntries(['quantity', 'gramsInput', 'printTimeInput', 'batchInputMode', 'wastePct', 'postMinutes'].map(k => [k, job[k]])) }], job, s);
    near(q.totalCost, single.totalCost); assert.equal(q.customerPays, single.customerPays); near(q.post, single.post);
    assert.equal(q.components[0].allocatedSellingPrice, single.customerPays); near(q.acquisition, acquisitionMode === 'ignore' ? 0 : 12);
  }
});
test('whole-batch inputs are not multiplied, but post-processing is per piece; own rates override only that part', () => {
  const { job, settings } = defaultState();
  const plate = { ...part('Plate', 100, '2:00', 3), batchInputMode: 'wholeBatch', postMinutes: 6, rates: { machineRatePerHr: 4, laborRate: 50 } };
  const q = calculateMultipart([plate, part('Other', 100, '2:00', 1)], job, settings);
  near(q.components[0].totalHours, 2); near(q.components[0].totalGrams, 108); near(q.components[0].machine, 8); near(q.components[0].post, 15);
  near(q.components[1].machine, 2); near(q.design, 5 / 60 * settings.laborRate);
});
test('zero direct costs allocate by quantity, and cents always reconcile', () => {
  const { job, settings } = defaultState();
  const free = calculateMultipart([part('A', 0, '0', 1), part('B', 0, '0', 2)], job, { ...settings, roundTo: 0, minPrice: 10, paymentFeeEnabled: false });
  assert.deepEqual(free.components.map(c => c.allocatedSellingPrice), [3.33, 6.67]);
  for (let i = 1; i <= 300; i++) {
    const list = Array.from({ length: 1 + i % 9 }, (_, n) => part(`P${n}`, (i * 37.31 * (n + 1)) % 900, String((i * (n + 2)) % 17), 1 + (i + n) % 5));
    const q = calculateMultipart(list, job, { ...settings, roundTo: i % 2 ? 0 : 0.5 });
    reconciles(q); assert.ok(q.components.every(c => c.allocatedSellingPrice >= 0));
  }
});
test('invalid parts reject and name the part', () => {
  const { job, settings } = defaultState(), run = (...list) => () => calculateMultipart(list, job, settings);
  assert.throws(run(), /at least one part/);
  assert.throws(() => calculateMultipart(Array(MAX_COMPONENTS + 1).fill(part('A', 1, '1')), job, settings), /at most 50/);
  assert.throws(run(part('Ok', 1, '1'), part('Lid', 1, '1:60')), /Part 2 \(Lid\).*minutes/);
  for (const bad of [{ name: '' }, { name: '  ' }, { name: 'x'.repeat(121) }, { quantity: 0 }, { quantity: 1.5 }, { quantity: '2' }, { gramsInput: -1 }, { gramsInput: NaN },
    { wastePct: Infinity }, { postMinutes: null }, { batchInputMode: 'each' }, { printTimeInput: 5 }, { rates: { markupPct: 1 } }, { rates: { laborRate: -1 } },
    { rates: { laborRate: undefined } }, { rates: null }, { rates: [] }, { extra: 1 }]) assert.throws(run({ ...part('Lid', 1, '1'), ...bad }), /Part 1/, JSON.stringify(bad));
  assert.throws(run({ ...part('Huge', 1e9, '1e6', 100000), printTimeInput: '1000000', rates: { materialCostPerKg: 1e9, machineRatePerHr: 1e9 } }));
});
test('backup version 4 keeps parts on the workspace and on saved quotes', () => {
  const s = importBackup(fixture('backup-v4.json'));
  assert.equal(calculateOrder(s).customerPays, 160); assert.equal(calculateOrder(s.quotes[0]).customerPays, 160);
  assert.deepEqual(importBackup(exportBackup(s)), s);
  const own = cherubim(); own.components[0].rates = { materialCostPerKg: 60 };
  assert.deepEqual(importBackup(exportBackup(own)).components[0].rates, { materialCostPerKg: 60 });
});
test('older backups cannot carry parts, and version 4 cannot omit them', () => {
  for (const version of [1, 2, 3]) for (const where of ['state', 'quote']) {
    const b = JSON.parse(fixture(`backup-v${version}.json`));
    if (where === 'state') b.state.components = []; else b.state.quotes = [{ id: 'a', createdAt: '2026-12-01', job: b.state.job, settings: b.state.settings, components: [] }];
    assert.throws(() => importBackup(JSON.stringify(b)), /unsupported field components/);
  }
  for (const drop of [b => delete b.state.components, b => delete b.state.quotes[0].components]) {
    const b = JSON.parse(fixture('backup-v4.json')); drop(b); assert.throws(() => importBackup(JSON.stringify(b)), /components is required/);
  }
});
test('Job Packets: single jobs stay version 1; parts use version 2 and are never flattened', () => {
  const s = cherubim(), raw = exportPacket(s), packet = JSON.parse(raw), current = defaultState();
  assert.equal(packet.version, 2); assert.equal(packet.quote.customerPays, 160);
  assert.deepEqual(importPacket(raw, current).components, s.components); assert.equal(calculateOrder(importPacket(raw, current)).customerPays, 160);
  const single = JSON.parse(exportPacket(defaultState()));
  assert.equal(single.version, 1); assert.equal(Object.hasOwn(single, 'components'), false);
  assert.deepEqual(importPacket(fixture('calculator-packet-v1.json'), s).components, []);
  assert.deepEqual(JSON.parse(fixture('calculator-packet-v2.json')).components, s.components);
  assert.equal(calculateOrder(importPacket(fixture('calculator-packet-v2.json'), current)).customerPays, 160);
  for (const bad of [{ version: 1 }, { components: [] }, { components: undefined }, { version: 3 }]) {
    assert.throws(() => importPacket(JSON.stringify({ ...packet, ...bad }), current), JSON.stringify(bad));
  }
});
test('a workspace too large to read back is never written', () => {
  const s = cherubim(), big = Array.from({ length: MAX_COMPONENTS }, () => ({ ...part('\u0001'.repeat(120), 1, '1'),
    rates: { materialCostPerKg: 1, printerWatts: 1, kwhRate: 1, machineRatePerHr: 1, laborRate: 1 } }));
  s.quotes = Array.from({ length: 100 }, (_, i) => ({ id: `q${i}`, createdAt: '2026-12-29T00:00:00Z', job: { ...s.job }, settings: { ...s.settings }, components: big }));
  let written = null;
  assert.throws(() => saveWorkspace({ setItem: (_, raw) => { written = raw; } }, s), /5 MB/); assert.equal(written, null);
  assert.ok(MAX_JSON_CHARS === 5e6);
});
