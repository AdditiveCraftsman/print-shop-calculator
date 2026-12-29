import { DEFAULT_JOB, DEFAULT_SETTINGS, DEFAULT_PROFILE, defaultState, validateJob, validateSettings,
  validateProfile, validateComponents, calculateOrder, object, allowed, number, text } from './core.js';

export const BACKUP_TYPE = 'print-shop-calculator.backup';
export const PACKET_TYPE = 'print-shop.job';
export const STORAGE_KEY = 'print-shop-calculator:v1';
export const LEGACY_KEY = 'print_cost_single_file_v3';
// Version 2 added the workspace quote profile; version 3 its deposit percentage; version 4 the parts
// list of multi-part orders, on the workspace and on each saved quote. Older versions still import.
export const BACKUP_VERSION = 4;
export const MAX_JSON_CHARS = 5e6;
// Credit on exported files only. Optional and informational on import; never written to browser storage.
export const APP_VERSION = '0.4.0';
const GENERATOR = { generator: 'Print Shop Calculator by AdditiveCraftsman', generatorVersion: APP_VERSION };
function checkGenerator(data) {
  for (const key of Object.keys(GENERATOR)) if (Object.hasOwn(data, key)) text(data[key], key, 200);
}

function list(value, name) {
  if (!Array.isArray(value) || value.length > 100) throw new Error(`${name} must be a list of at most 100 entries.`);
  return value;
}
export function validateState(input) {
  allowed(input, ['mode', 'job', 'settings', 'profile', 'components', 'quotes', 'legacyQuotes'], 'State');
  if (!['maker', 'seller', 'operator'].includes(input.mode)) throw new Error('Unsupported workspace mode.');
  for (const key of ['profile', 'components']) if (!Object.hasOwn(input, key)) throw new Error(`State.${key} is required.`);
  const components = validateComponents(input.components);
  const job = validateJob(input.job), settings = validateSettings(input.settings), profile = validateProfile(input.profile);
  calculateOrder({ job, settings, components });
  const quotes = list(input.quotes, 'Quotes').map(q => {
    allowed(q, ['id', 'createdAt', 'job', 'settings', 'components'], 'Quote');
    if (!Object.hasOwn(q, 'components')) throw new Error('Quote.components is required.');
    text(q.id, 'Quote ID', 200); text(q.createdAt, 'Quote date', 100);
    if (!Number.isFinite(Date.parse(q.createdAt))) throw new Error('Quote date is invalid.');
    const job = validateJob(q.job), settings = validateSettings(q.settings);
    const components = validateComponents(q.components);
    calculateOrder({ job, settings, components });
    return { id: q.id, createdAt: q.createdAt, job, settings, components };
  });
  if (new Set(quotes.map(q => q.id)).size !== quotes.length) throw new Error('Quote IDs must be unique.');
  const legacyQuotes = list(input.legacyQuotes, 'Legacy quotes').map(q => {
    allowed(q, ['createdAt', 'customerPays', 'netTarget', 'unitCustomerPays', 'qty', 'batchMode', 'jobName'], 'Legacy quote');
    text(q.createdAt, 'Legacy quote date', 200); text(q.jobName, 'Legacy job name', 200);
    text(q.batchMode, 'Legacy batch description', 100);
    for (const key of ['customerPays', 'netTarget', 'unitCustomerPays']) number(q[key], `Legacy ${key}`, 0, 1e12);
    number(q.qty, 'Legacy quantity', 1, 100000);
    if (!Number.isInteger(q.qty)) throw new Error('Legacy quantity must be a whole number.');
    return { ...q };
  });
  return { mode: input.mode, job, settings, profile, components, quotes, legacyQuotes };
}
export function backupObject(state) {
  return { type: BACKUP_TYPE, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), state: validateState(state) };
}
export function exportBackup(state) { return JSON.stringify({ ...GENERATOR, ...backupObject(state) }, null, 2); }
function parse(raw) {
  if (typeof raw !== 'string' || raw.length > MAX_JSON_CHARS) throw new Error('JSON must be text no larger than 5 MB.');
  try { return object(JSON.parse(raw), 'JSON'); }
  catch (error) { throw new Error(`Cannot read JSON: ${error.message}`); }
}
// Explicit v1–v3 migration: no multi-part orders existed, so every job and saved quote is a single design.
function withoutParts(state, version) {
  allowed(state, ['mode', 'job', 'settings', 'profile', 'quotes', 'legacyQuotes'], `Version ${version} state`);
  const quotes = list(state.quotes, 'Quotes').map(q => {
    allowed(q, ['id', 'createdAt', 'job', 'settings'], `Version ${version} quote`);
    return { ...q, components: [] };
  });
  return { ...state, components: [], quotes };
}
export function importBackup(raw) {
  const data = parse(raw);
  if (data.type !== BACKUP_TYPE) throw new Error('This is not a versioned Calculator backup. Use the legacy import for old raw backups.');
  allowed(data, ['type', 'version', 'exportedAt', 'state', ...Object.keys(GENERATOR)], 'Backup');
  checkGenerator(data);
  if (![1, 2, 3, BACKUP_VERSION].includes(data.version)) {
    throw new Error(`Unsupported backup version: ${String(data.version)}. Original data was not changed.`);
  }
  text(data.exportedAt, 'Export date', 100);
  if (!Number.isFinite(Date.parse(data.exportedAt))) throw new Error('Backup export date is invalid.');
  if (data.version === 1) {
    // Explicit v1 migration: v1 had no profile field; reject one rather than guess its meaning.
    allowed(data.state, ['mode', 'job', 'settings', 'quotes', 'legacyQuotes'], 'Version 1 state');
    return validateState(withoutParts({ ...data.state, profile: { ...DEFAULT_PROFILE } }, 1));
  }
  if (data.version === 2) {
    // Explicit v2 migration: same profile without a deposit. Off by default, so existing quotes print unchanged.
    object(data.state, 'Version 2 state');
    if (!Object.hasOwn(data.state, 'profile')) throw new Error('State.profile is required.');
    allowed(data.state.profile, Object.keys(DEFAULT_PROFILE).filter(key => key !== 'depositPct'), 'Version 2 quote profile');
    return validateState(withoutParts({ ...data.state, profile: { ...data.state.profile, depositPct: DEFAULT_PROFILE.depositPct } }, 2));
  }
  if (data.version === 3) return validateState(withoutParts(object(data.state, 'Version 3 state'), 3));
  return validateState(data.state);
}
export function backupFileName(date = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  return `print-shop-backup-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;
}
export function exportPacket(state) {
  const s = validateState(state);
  const { components: rows, ...quote } = calculateOrder(s);
  // Single-design packets stay version 1. Multi-part orders use version 2, so a reader that only
  // understands one part rejects the packet instead of quietly pricing or printing the wrong job.
  const parts = rows ? { version: 2, components: s.components } : { version: 1 };
  return JSON.stringify({ ...GENERATOR, type: PACKET_TYPE, ...parts, source: 'calculator',
    job: s.job, settings: s.settings, quote }, null, 2);
}
export function importPacket(raw, currentState) {
  const packet = parse(raw);
  allowed(packet, ['type', 'version', 'source', 'job', 'settings', 'quote', 'components', ...Object.keys(GENERATOR)], 'Job Packet');
  checkGenerator(packet);
  if (packet.type !== undefined && packet.type !== PACKET_TYPE) throw new Error('Unsupported Job Packet type.');
  if (![1, 2].includes(packet.version)) throw new Error('Unsupported Job Packet version.');
  if (packet.version === 1 && Object.hasOwn(packet, 'components')) throw new Error('A version 1 Job Packet cannot contain a parts list.');
  const components = packet.version === 1 ? [] : validateComponents(packet.components);
  if (packet.version === 2 && !components.length) throw new Error('A version 2 Job Packet needs at least one part.');
  if (!['scheduler', 'calculator'].includes(packet.source)) throw new Error('Job Packet source must be scheduler or calculator.');
  allowed(packet.job, Object.keys(DEFAULT_JOB), 'Packet job');
  const job = validateJob({ ...DEFAULT_JOB, ...packet.job });
  const settings = packet.settings === undefined ? validateSettings(currentState.settings) : validateSettings(packet.settings);
  if (packet.quote !== undefined) {
    object(packet.quote, 'Informational quote');
    for (const [key, value] of Object.entries(packet.quote)) number(value, `Informational quote ${key}`, 0, 1e12);
  }
  // Packet prices are informational only. Always recalculate from validated inputs.
  return validateState({ ...currentState, job, settings, components });
}
const legacyJobMap = { gramsUsed: 'gramsInput', printTime: 'printTimeInput', batchQuantity: 'quantity' };
export function importLegacy(raw) {
  const old = parse(raw);
  if (old.type || old.version !== undefined || old.schemaVersion !== undefined) throw new Error('Legacy import accepts only unversioned prototype state.');
  if (!Object.hasOwn(old, 'gramsUsed') || !Object.hasOwn(old, 'printTime')) throw new Error('Not a recognized prototype backup.');
  allowed(old, [...Object.keys(DEFAULT_SETTINGS), ...Object.keys(DEFAULT_JOB), ...Object.keys(legacyJobMap),
    'uiMode', 'quotes', 'batchUnitRoundingMode'], 'Legacy backup');
  const state = defaultState();
  const convert = (value, initial, name) => {
    if (typeof initial === 'boolean') {
      if (![true, false, 0, 1, '0', '1'].includes(value)) throw new Error(`Invalid legacy ${name}.`);
      return value === true || value === 1 || value === '1';
    }
    if (typeof initial === 'number') {
      if (!['number', 'string'].includes(typeof value) || String(value).trim() === '') throw new Error(`Invalid legacy ${name}.`);
      return number(Number(value), `Legacy ${name}`);
    }
    return text(value, `Legacy ${name}`);
  };
  for (const [key, initial] of Object.entries(DEFAULT_SETTINGS)) {
    if (Object.hasOwn(old, key)) state.settings[key] = convert(old[key], initial, key);
  }
  for (const [key, initial] of Object.entries(DEFAULT_JOB)) {
    const legacyKey = Object.keys(legacyJobMap).find(k => legacyJobMap[k] === key) || key;
    if (Object.hasOwn(old, legacyKey)) state.job[key] = convert(old[legacyKey], initial, legacyKey);
  }
  if (old.batchUnitRoundingMode && old.batchUnitRoundingMode !== 'recommended') {
    throw new Error('Legacy per-unit rounding is not supported. Preserve this backup and review its pricing policy before import.');
  }
  if (old.uiMode !== undefined) {
    const mode = { simple: 'maker', normal: 'seller', expert: 'operator' }[old.uiMode];
    if (!mode) throw new Error('Invalid legacy workspace mode.');
    state.mode = mode;
  }
  if (old.quotes !== undefined) {
    state.legacyQuotes = list(old.quotes, 'Legacy quotes').map(q => ({
      createdAt: q.createdAt, customerPays: q.customerPays, netTarget: q.netTarget,
      unitCustomerPays: q.unitCustomerPays, qty: q.qty, batchMode: q.batchMode || 'single', jobName: q.jobName || ''
    }));
  }
  return validateState(state);
}
// Storage is injected for deterministic tests and explicit failure behavior.
export function loadWorkspace(storage) {
  let raw = null;
  try {
    raw = storage.getItem(STORAGE_KEY);
    if (raw !== null) return { state: importBackup(raw), blocked: false, raw, message: '' };
    raw = storage.getItem(LEGACY_KEY);
    if (raw !== null) return { state: importLegacy(raw), blocked: false, raw,
      message: 'Legacy inputs recovered. Old storage is untouched. Overhead and rounding now follow the documented order policy; review the quote. Old history contains summaries only.' };
    return { state: defaultState(), blocked: false, raw: null, message: '' };
  } catch (error) {
    return { state: defaultState(), blocked: true, raw,
      message: `Stored data was not overwritten. Autosave is paused: ${error.message} Use Operator → Recover stored JSON to preserve the original.` };
  }
}
export function saveWorkspace(storage, state) {
  const raw = JSON.stringify(backupObject(state), null, 2);
  // Never write more than startup is willing to read back.
  if (raw.length > MAX_JSON_CHARS) throw new Error('Saved quotes exceed the 5 MB limit');
  storage.setItem(STORAGE_KEY, raw);
}
export function applyImport(storage, raw, kind, currentState) {
  const next = kind === 'packet' ? importPacket(raw, currentState)
    : kind === 'legacy' ? importLegacy(raw) : importBackup(raw);
  // A rejected write leaves the current in-memory state unchanged at the caller.
  saveWorkspace(storage, next);
  return next;
}
