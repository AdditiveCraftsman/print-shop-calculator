import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultState, calculate } from '../src/core.js';
import { exportBackup, importBackup, exportPacket, importPacket, importLegacy, loadWorkspace,
  saveWorkspace, applyImport, STORAGE_KEY, LEGACY_KEY } from '../src/data.js';

function memory(initial = {}) {
  const map = new Map(Object.entries(initial));
  return { map, getItem: k => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) };
}
function state() {
  const s = defaultState(); s.job.batchEnabled = true; s.job.quantity = 3;
  s.job.batchInputMode = 'wholeBatch'; s.job.acquisitionCost = 12.34; s.job.acquisitionNotes = 'License notes';
  s.job.jobName = '<img src=x onerror=alert(1)>'; s.mode = 'operator';
  s.quotes = [{ id: 'test-id', createdAt: '2026-10-23T12:00:00Z', job: { ...s.job }, settings: { ...s.settings }, components: [] }];
  return s;
}
const legacy = () => ({ uiMode: 'normal', gramsUsed: '100', printTime: '2', batchEnabled: '1',
  batchQuantity: '3', batchInputMode: 'perPart', designMinutes: '5', postMinutes: '10', quotes: [] });

test('versioned backup round trip preserves all settings, jobs, notes and saved snapshots', () => {
  const s = state(), restored = importBackup(exportBackup(s));
  assert.deepEqual(restored, s); assert.deepEqual(calculate(restored.job, restored.settings), calculate(s.job, s.settings));
});
test('saved snapshots do not follow later current input edits', () => {
  const s = state(); s.job.gramsInput = 999;
  assert.equal(importBackup(exportBackup(s)).quotes[0].job.gramsInput, 100);
});
test('bad JSON, wrong type and future backup versions reject', () => {
  for (const raw of ['{', 'null', '[]', '{}']) assert.throws(() => importBackup(raw));
  const backup = JSON.parse(exportBackup(state())); backup.version = 999;
  assert.throws(() => importBackup(JSON.stringify(backup)), /version/);
});
test('deeply invalid backup data and duplicate quote IDs reject', () => {
  for (const mutate of [b => b.state.settings.laborRate = '25', b => b.state.job.quantity = -1,
    b => b.state.quotes[0].settings.paymentPctFee = 100, b => b.state.quotes.push(b.state.quotes[0]),
    b => b.state.quotes[0].createdAt = 'bad date', b => b.state.quotes = {}, b => b.state.job.extra = 1]) {
    const b = JSON.parse(exportBackup(state())); mutate(b); assert.throws(() => importBackup(JSON.stringify(b)));
  }
});
test('prototype pollution keys reject without changing global objects', () => {
  const backup = exportBackup(state()).replace('"jobName":', '"__proto__":{"polluted":true},"jobName":');
  assert.throws(() => importBackup(backup)); assert.equal({}.polluted, undefined);
});
test('Job Packet export/import round trip preserves quote and batch semantics', () => {
  const s = state(), next = importPacket(exportPacket(s), defaultState());
  assert.deepEqual(next.job, s.job); assert.deepEqual(next.settings, s.settings);
  assert.deepEqual(calculate(next.job, next.settings), calculate(s.job, s.settings));
});
test('Scheduler packet uses current workspace settings when absent and resets omitted job inputs', () => {
  const s = state(); s.settings.laborRate = 40;
  const raw = JSON.stringify({ version: 1, source: 'scheduler', job: { jobName: 'Scheduler test',
    gramsInput: 200, printTimeInput: '2h', batchEnabled: true, quantity: 4, batchInputMode: 'wholeBatch', designMinutes: 10, postMinutes: 5 } });
  const next = importPacket(raw, s);
  assert.equal(next.settings.laborRate, 40); assert.equal(next.job.acquisitionCost, 0);
  assert.equal(next.job.batchInputMode, 'wholeBatch'); assert.equal(next.job.quantity, 4);
  assert.deepEqual(next.quotes, s.quotes);
});
test('packet quoted price is informational and never overrides recalculation', () => {
  const s = state(), packet = JSON.parse(exportPacket(s)); packet.quote.customerPays = 999;
  const next = importPacket(JSON.stringify(packet), s);
  assert.notEqual(calculate(next.job, next.settings).customerPays, 999);
});
test('invalid packet versions, sources, settings and job fields reject', () => {
  for (const mutate of [p => p.version = 2, p => p.source = 'unknown', p => p.job.quantity = 0,
    p => p.settings.laborRate = '25', p => p.job.batchInputMode = 'perPlate', p => p.job = null]) {
    const packet = JSON.parse(exportPacket(state())); mutate(packet);
    assert.throws(() => importPacket(JSON.stringify(packet), state()));
  }
});
test('legacy raw data migrates explicitly without reusing old overhead behavior', () => {
  const old = legacy(); old.overheadFixed = '2';
  const migrated = importLegacy(JSON.stringify(old));
  assert.equal(migrated.job.quantity, 3); assert.equal(migrated.mode, 'seller');
  assert.equal(migrated.settings.overheadFixed, 2); assert.equal(calculate(migrated.job, migrated.settings).overhead, 2);
});
test('legacy summaries and text are preserved without pretending inputs can be restored', () => {
  const old = legacy(); old.quotes = [{ createdAt: '<b>old date</b>', customerPays: 15, netTarget: 14,
    unitCustomerPays: 5, qty: 3, batchMode: 'perPart', jobName: '<img src=x>' }];
  const migrated = importLegacy(JSON.stringify(old));
  assert.equal(migrated.quotes.length, 0); assert.equal(migrated.legacyQuotes.length, 1);
  assert.equal(migrated.legacyQuotes[0].jobName, '<img src=x>');
  assert.deepEqual(importBackup(exportBackup(migrated)), migrated);
});
test('legacy unknown formats, empty numeric values and per-unit policies reject', () => {
  assert.throws(() => importLegacy('{}'));
  for (const mutate of [s => s.laborRate = '', s => s.paymentFeeEnabled = 'false', s => s.batchUnitRoundingMode = 'perUnit', s => s.version = 2]) {
    const old = legacy(); mutate(old); assert.throws(() => importLegacy(JSON.stringify(old)));
  }
});
test('valid persisted workspace reloads without a write', () => {
  const store = memory({ [STORAGE_KEY]: exportBackup(state()) }), before = [...store.map];
  const result = loadWorkspace(store);
  assert.equal(result.blocked, false); assert.deepEqual(result.state, state()); assert.deepEqual([...store.map], before);
});
test('corrupt and future persisted data are preserved and autosave is blocked', () => {
  for (const raw of ['{broken', JSON.stringify({ type: 'print-shop-calculator.backup', version: 500 })]) {
    const store = memory({ [STORAGE_KEY]: raw }), result = loadWorkspace(store);
    assert.equal(result.blocked, true); assert.equal(result.raw, raw); assert.equal(store.map.get(STORAGE_KEY), raw);
  }
});
test('automatic legacy recovery reads without overwriting old storage', () => {
  const raw = JSON.stringify(legacy()), store = memory({ [LEGACY_KEY]: raw });
  const result = loadWorkspace(store); assert.equal(result.blocked, false); assert.equal(result.state.job.quantity, 3);
  saveWorkspace(store, result.state); assert.equal(store.map.get(LEGACY_KEY), raw); assert.ok(store.map.has(STORAGE_KEY));
});
test('rejected imports leave memory and persisted valid backup unchanged', () => {
  const s = state(), raw = exportBackup(s), store = memory({ [STORAGE_KEY]: raw });
  const snapshot = structuredClone(s);
  for (const kind of ['backup', 'packet', 'legacy']) assert.throws(() => applyImport(store, '{}', kind, s));
  assert.deepEqual(s, snapshot); assert.equal(store.map.get(STORAGE_KEY), raw);
});
test('failed persistence prevents import from committing in memory', () => {
  const current = state(), snapshot = structuredClone(current);
  const store = { getItem: () => null, setItem: () => { throw new Error('quota exceeded'); } };
  assert.throws(() => applyImport(store, exportBackup(defaultState()), 'backup', current), /quota/);
  assert.deepEqual(current, snapshot);
});
test('unavailable browser storage returns usable defaults with explicit paused status', () => {
  const result = loadWorkspace({ getItem: () => { throw new Error('storage disabled'); } });
  assert.equal(result.blocked, true); assert.match(result.message, /storage disabled/);
  assert.equal(calculate(result.state.job, result.state.settings).customerPays, 17);
});
test('largest supported text/history payload remains within the import size limit', () => {
  const s = state(); s.job.jobNotes = '\u0001'.repeat(2000); s.job.acquisitionNotes = '\u0001'.repeat(2000);
  s.job.printerId = '\u0001'.repeat(200); s.job.materialId = '\u0001'.repeat(200);
  s.quotes = Array.from({ length: 100 }, (_, i) => ({ id: `quote-${i}`, createdAt: '2026-10-23T12:00:00Z',
    job: { ...s.job }, settings: { ...s.settings }, components: [] }));
  const raw = exportBackup(s); assert.ok(raw.length < 5e6); assert.equal(importBackup(raw).quotes.length, 100);
});
test('100 saved orders of 20 parts each, all with own rates, stay within the import size limit', () => {
  const s = state(), parts = Array.from({ length: 20 }, (_, i) => ({ name: `Panel ${i} · left upper section`, quantity: 12, gramsInput: 1234.56,
    printTimeInput: '12h45m', batchInputMode: 'wholeBatch', wastePct: 12.5, postMinutes: 15,
    rates: { materialCostPerKg: 25.99, printerWatts: 350, kwhRate: 0.3412, machineRatePerHr: 2.25, laborRate: 30 } }));
  s.quotes = Array.from({ length: 100 }, (_, i) => ({ ...s.quotes[0], id: `q-${i}`, components: parts }));
  const raw = exportBackup(s); assert.ok(raw.length < 5e6); assert.deepEqual(importBackup(raw), s);
});
test('oversized histories, notes and unrecognized legacy fields reject', () => {
  const s = state(); s.quotes = Array.from({ length: 101 }, (_, i) => ({ ...s.quotes[0], id: `q-${i}` }));
  assert.throws(() => exportBackup(s));
  const b = state(); b.job.jobNotes = 'x'.repeat(2001); assert.throws(() => exportBackup(b));
  assert.throws(() => importLegacy(JSON.stringify({ ...legacy(), unexpectedCost: 100 })));
});

// Backup version 2: workspace quote profile, with explicit version 1 migration.
import { readFileSync } from 'node:fs';
import { DEFAULT_PROFILE, splitDeposit } from '../src/core.js';
import { backupFileName, BACKUP_VERSION } from '../src/data.js';
const fixture = name => readFileSync(new URL(`../examples/${name}`, import.meta.url), 'utf8');

test('backups export as version 4 and round trip the quote profile', () => {
  const s = state(); s.profile = { businessName: 'Shop <b>', contactLine: '787-555-0100', quoteValidDays: 30, depositPct: 50,
    quoteTerms: 'Line one\nLine two', showJobNotes: true };
  const raw = exportBackup(s);
  assert.equal(JSON.parse(raw).version, 4); assert.equal(BACKUP_VERSION, 4);
  assert.deepEqual(importBackup(raw), s);
});
test('committed version 1 backup migrates with the default quote profile and unchanged pricing', () => {
  const raw = fixture('backup-v1.json'), old = JSON.parse(raw), migrated = importBackup(raw);
  assert.deepEqual(migrated.profile, { ...DEFAULT_PROFILE });
  assert.deepEqual(migrated.job, old.state.job); assert.deepEqual(migrated.settings, old.state.settings);
  assert.deepEqual(calculate(migrated.job, migrated.settings), calculate(old.state.job, old.state.settings));
});
test('committed version 2 fixture keeps every quote detail and gains a deposit that is off', () => {
  const old = JSON.parse(fixture('backup-v2.json')).state;
  assert.deepEqual(importBackup(fixture('backup-v2.json')), { ...old, profile: { ...old.profile, depositPct: 0 }, components: [] });
});
test('a browser holding version 2 data loads without pausing autosave and saves in the current version', () => {
  let stored = fixture('backup-v2.json');
  const storage = { getItem: () => stored, setItem: (_, value) => { stored = value; } };
  const loaded = loadWorkspace(storage);
  assert.equal(loaded.blocked, false); assert.equal(loaded.state.profile.businessName, 'Example Print Shop');
  saveWorkspace(storage, loaded.state);
  assert.equal(JSON.parse(stored).version, BACKUP_VERSION); assert.deepEqual(loadWorkspace(storage).state, loaded.state);
});
test('version 2 backups carrying a deposit, and current backups missing a deposit, reject', () => {
  const v2 = JSON.parse(fixture('backup-v2.json')); v2.state.profile.depositPct = 50;
  assert.throws(() => importBackup(JSON.stringify(v2)), /unsupported field depositPct/);
  const v3 = JSON.parse(exportBackup(state())); delete v3.state.profile.depositPct;
  assert.throws(() => importBackup(JSON.stringify(v3)), /depositPct is required/);
});
test('deposit and balance always add up to the exact order total', () => {
  assert.deepEqual(splitDeposit(80, 50), { deposit: 40, balance: 40 });
  assert.deepEqual(splitDeposit(32.51, 50), { deposit: 16.26, balance: 16.25 });
  assert.deepEqual(splitDeposit(41, 0), { deposit: 0, balance: 41 });
  assert.deepEqual(splitDeposit(41, 100), { deposit: 41, balance: 0 });
  for (let cents = 1; cents < 20000; cents += 7) for (const pct of [12.5, 30, 33.33, 50, 99]) {
    const { deposit, balance } = splitDeposit(cents / 100, pct);
    assert.equal(Math.round(deposit * 100) + Math.round(balance * 100), cents); assert.ok(deposit >= 0 && balance >= 0);
  }
});
test('committed version 3 fixture imports with no parts list and re-exports identically', () => {
  const restored = importBackup(fixture('backup-v3.json'));
  assert.equal(restored.profile.depositPct, 50);
  assert.equal(restored.profile.businessName, 'Example Print Shop');
  assert.deepEqual(importBackup(exportBackup(restored)), restored);
});
test('version 1 backups carrying a profile, and current backups missing one, reject', () => {
  const v1 = JSON.parse(fixture('backup-v1.json')); v1.state.profile = { ...DEFAULT_PROFILE };
  assert.throws(() => importBackup(JSON.stringify(v1)), /unsupported field profile/);
  for (const raw of [fixture('backup-v2.json'), exportBackup(state())]) {
    const b = JSON.parse(raw); delete b.state.profile;
    assert.throws(() => importBackup(JSON.stringify(b)), /profile is required/);
  }
});
test('invalid quote profile values reject atomically', () => {
  for (const mutate of [p => p.quoteValidDays = 0, p => p.quoteValidDays = 1.5, p => p.quoteValidDays = 366,
    p => p.depositPct = -1, p => p.depositPct = 101, p => p.depositPct = '50',
    p => p.businessName = 'x'.repeat(121), p => p.quoteTerms = 'x'.repeat(2001), p => p.showJobNotes = 'yes',
    p => p.contactLine = 5, p => p.extra = 1, p => delete p.quoteTerms]) {
    const b = JSON.parse(exportBackup(state())); mutate(b.state.profile);
    assert.throws(() => importBackup(JSON.stringify(b)));
  }
});
test('packet import keeps the workspace quote profile', () => {
  const s = state(); s.profile.businessName = 'Keep me';
  assert.equal(importPacket(exportPacket(state()), s).profile.businessName, 'Keep me');
});
test('backup file name uses the local calendar date', () => {
  assert.equal(backupFileName(new Date(2026, 11, 7, 23, 59)), 'print-shop-backup-2026-12-07.json');
});

// Export credit: present on exported files, optional on import, absent from browser storage.
test('exports carry the generator credit and app version, and import back unchanged', () => {
  const s = state(), pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  for (const raw of [exportBackup(s), exportPacket(s)]) {
    assert.equal(JSON.parse(raw).generator, 'Print Shop Calculator by AdditiveCraftsman');
    assert.equal(JSON.parse(raw).generatorVersion, pkg.version);
  }
  assert.deepEqual(importBackup(exportBackup(s)), s);
  assert.deepEqual(importPacket(exportPacket(s), s), s);
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes(`class="version">v${pkg.version}<`));
});
test('files without the credit still import, and a malformed credit rejects', () => {
  for (const name of ['backup-v1.json', 'backup-v2.json', 'backup-v3.json', 'backup-v4.json']) {
    assert.equal(Object.hasOwn(JSON.parse(fixture(name)), 'generator'), false); importBackup(fixture(name));
  }
  for (const name of ['calculator-packet-v1.json', 'scheduler-packet-v1.json']) importPacket(fixture(name), state());
  for (const [raw, load] of [[exportBackup(state()), importBackup], [exportPacket(state()), r => importPacket(r, state())]]) {
    for (const bad of [5, null, {}, 'x'.repeat(201)]) assert.throws(() => load(JSON.stringify({ ...JSON.parse(raw), generator: bad })), /generator/);
  }
});
test('browser storage keeps the previous envelope without the credit', () => {
  const storage = memory(); saveWorkspace(storage, state());
  assert.deepEqual(Object.keys(JSON.parse(storage.getItem(STORAGE_KEY))), ['type', 'version', 'exportedAt', 'state']);
});
