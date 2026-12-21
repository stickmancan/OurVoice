/**
 * OurVoice's private, on-device data model.
 * This module never sends personal views to a server.
 */

import { normaliseTrimarc } from './trimarc.js';

export const STORAGE_KEY = 'ourvoice.personal.v1';

export const POSITIONS = Object.freeze([
  Object.freeze({ value: -1, label: 'Object', description: 'I disagree with this idea and would challenge it.' }),
  Object.freeze({ value: 0, label: 'Tolerate', description: 'I can live alongside this idea without supporting it.' }),
  Object.freeze({ value: 1, label: 'Accept', description: 'I recognise this as a reasonable position.' }),
  Object.freeze({ value: 2, label: 'Endorse', description: 'I support this idea and its direction.' }),
  Object.freeze({ value: 3, label: 'Celebrate', description: 'I strongly support this idea and want to see it flourish.' }),
]);

const MAX_ITEMS = 1000;
const MAX_TEXT = 5000;
const MAX_IMPORT_BYTES = 2_000_000;
const MAX_HISTORY = 30;
const RESERVED_KEYS = new Set(['__proto__', 'prototype', 'constructor']);
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/;

export function createEmptyState() {
  return { version: 1, positions: {}, beliefs: {}, bookmarks: [], ideas: [], reflections: {}, profile: { name: '', region: '' } };
}

function fail(message, errors) {
  const error = new Error(message);
  if (errors) error.errors = errors;
  throw error;
}

function isRecord(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function validId(id) {
  return typeof id === 'string' && ID_PATTERN.test(id) && !RESERVED_KEYS.has(id);
}

function requireId(id) {
  if (!validId(id)) fail('This item has an invalid identifier.');
  return id;
}

function requirePosition(value) {
  if (!Number.isInteger(value) || value < -1 || value > 3) fail('Choose one of the five OurVoice positions.');
  return value;
}

function text(value, max, name, optional = false) {
  if (value === undefined && optional) return '';
  if (typeof value !== 'string') fail(`${name} must be text.`);
  const result = value.trim();
  if (result.length > max) fail(`${name} is too long.`);
  return result;
}

function date(value, name) {
  if (typeof value !== 'string' || value.length > 40 || !/^\d{4}-\d{2}-\d{2}T/.test(value) || !Number.isFinite(Date.parse(value))) {
    fail(`${name} must be a valid date.`);
  }
  return new Date(value).toISOString();
}

function checkObjectKeys(value, depth = 0) {
  if (depth > 20) fail('This backup contains too many nested levels.');
  if (!value || typeof value !== 'object') return;
  if (!Array.isArray(value) && !isRecord(value)) fail('This backup contains an unsupported object.');
  for (const key of Object.keys(value)) {
    if (RESERVED_KEYS.has(key)) fail('This backup contains an unsafe field.');
    checkObjectKeys(value[key], depth + 1);
  }
}

/** External source links must be ordinary HTTP(S) addresses, never script URLs. */
export function safeExternalUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return '';
  const candidate = value.trim();
  if (!candidate || /[\u0000-\u001F\u007F]/.test(candidate)) return '';
  try {
    const url = new URL(candidate);
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password) return '';
    return url.href;
  } catch {
    return '';
  }
}

export function validateIdea(input) {
  const errors = {};
  if (!isRecord(input)) return { valid: false, errors: { form: 'Please enter a statement and its reasoning.' } };
  for (const [field, label, min, max] of [
    ['title', 'Your statement', 12, 180],
    ['rationale', 'Your reasoning', 40, MAX_TEXT],
    ['topic', 'Topic', 1, 64],
    ['sourceTitle', 'Source title', 0, 180],
    ['counterpoint', 'A different perspective', 0, MAX_TEXT],
  ]) {
    const value = input[field] ?? '';
    if (typeof value !== 'string') errors[field] = `${label} must be text.`;
    else if (value.trim().length < min) errors[field] = `${label} needs at least ${min} characters.`;
    else if (value.trim().length > max) errors[field] = `${label} can contain at most ${max.toLocaleString('en-GB')} characters.`;
  }
  const sourceUrl = input.sourceUrl ?? '';
  if (typeof sourceUrl !== 'string' || (sourceUrl.trim() && !safeExternalUrl(sourceUrl))) {
    errors.sourceUrl = 'Enter a complete http:// or https:// source address.';
  }
  if (input.trimarc !== undefined && input.trimarc !== null) {
    try { cleanBeliefSettings(input.trimarc); }
    catch (error) { errors.trimarc = error.message; }
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

function cleanIdeaInput(input) {
  const validation = validateIdea(input);
  if (!validation.valid) fail('Please check the highlighted fields.', validation.errors);
  return {
    title: input.title.trim(),
    rationale: input.rationale.trim(),
    topic: input.topic.trim(),
    sourceUrl: safeExternalUrl(input.sourceUrl ?? ''),
    sourceTitle: (input.sourceTitle ?? '').trim(),
    counterpoint: (input.counterpoint ?? '').trim(),
    trimarc: input.trimarc == null ? null : cleanBeliefSettings(input.trimarc),
  };
}

function newId() {
  if (globalThis.crypto?.randomUUID) return `own-${globalThis.crypto.randomUUID()}`;
  // An identifier for a private draft, not an authentication or security token.
  return `own-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export function setPosition(state, ideaId, value, reason = '') {
  requireId(ideaId);
  requirePosition(value);
  const cleanedReason = text(reason, MAX_TEXT, 'Your reasoning');
  const previous = state.positions[ideaId];
  if (previous?.value === value && previous.reason === cleanedReason) return state;
  if (!previous && Object.keys(state.positions).length >= MAX_ITEMS) fail('You have reached the limit of 1,000 saved positions. Export a backup before clearing space.');
  const history = previous
    ? [...previous.history, { value: previous.value, reason: previous.reason, updatedAt: previous.updatedAt }].slice(-MAX_HISTORY)
    : [];
  return {
    ...state,
    positions: { ...state.positions, [ideaId]: { value, reason: cleanedReason, updatedAt: new Date().toISOString(), history } },
  };
}

export function removePosition(state, ideaId) {
  requireId(ideaId);
  if (!Object.hasOwn(state.positions, ideaId)) return state;
  const positions = { ...state.positions };
  delete positions[ideaId];
  return { ...state, positions };
}

function cleanBeliefSettings(input) {
  if (!isRecord(input)) fail('Choose each of the three TriMarc markers.');
  return normaliseTrimarc(input);
}

/** TriMarc describes one's own belief; reception of other ideas is separate. */
export function setBelief(state, ideaId, input) {
  requireId(ideaId);
  const settings = cleanBeliefSettings(input);
  const beliefs = state.beliefs ?? {};
  const previous = beliefs[ideaId];
  if (previous && ['force', 'scale', 'enforcement', 'consent'].every(key => previous[key] === settings[key])) return state;
  if (!previous && Object.keys(beliefs).length >= MAX_ITEMS) fail('You have reached the limit of 1,000 saved beliefs.');
  return { ...state, beliefs: { ...beliefs, [ideaId]: { ...settings, updatedAt: new Date().toISOString() } } };
}

export function removeBelief(state, ideaId) {
  requireId(ideaId);
  if (!Object.hasOwn(state.beliefs ?? {}, ideaId)) return state;
  const beliefs = { ...state.beliefs };
  delete beliefs[ideaId];
  return { ...state, beliefs };
}

export function toggleBookmark(state, ideaId) {
  requireId(ideaId);
  if (state.bookmarks.includes(ideaId)) return { ...state, bookmarks: state.bookmarks.filter(id => id !== ideaId) };
  if (state.bookmarks.length >= MAX_ITEMS) fail('You have reached the limit of 1,000 saved reading items.');
  return { ...state, bookmarks: [...state.bookmarks, ideaId] };
}

export function addIdea(state, input) {
  if (state.ideas.length >= MAX_ITEMS) fail('You have reached the limit of 1,000 personal ideas. Export a backup before clearing space.');
  const cleaned = cleanIdeaInput(input);
  const now = new Date().toISOString();
  return { ...state, ideas: [{ id: newId(), ...cleaned, createdAt: now, updatedAt: now }, ...state.ideas] };
}

export function updateIdea(state, ideaId, input) {
  requireId(ideaId);
  const existing = state.ideas.find(idea => idea.id === ideaId);
  if (!existing) fail('This personal idea could not be found.');
  if (!isRecord(input)) fail('Please enter the changes to your idea.');
  const cleaned = cleanIdeaInput({ ...existing, ...input });
  const updated = { ...existing, ...cleaned, updatedAt: new Date().toISOString() };
  return { ...state, ideas: state.ideas.map(idea => idea.id === ideaId ? updated : idea) };
}

export function deleteIdea(state, ideaId) {
  requireId(ideaId);
  const next = removeBelief(removePosition(state, ideaId), ideaId);
  const reflections = { ...next.reflections };
  delete reflections[ideaId];
  return { ...next, ideas: next.ideas.filter(idea => idea.id !== ideaId), bookmarks: next.bookmarks.filter(id => id !== ideaId), reflections };
}

function cleanPosition(input, withHistory = true) {
  if (!isRecord(input)) fail('A saved position is malformed.');
  const position = {
    value: requirePosition(input.value),
    reason: text(input.reason, MAX_TEXT, 'Saved reasoning'),
    updatedAt: date(input.updatedAt, 'Position date'),
  };
  if (withHistory) {
    if (!Array.isArray(input.history) || input.history.length > MAX_HISTORY) fail('A saved position history is malformed or too long.');
    position.history = input.history.map(entry => cleanPosition(entry, false));
  }
  return position;
}

function cleanState(input) {
  if (!isRecord(input) || input.version !== 1) fail('This is not a supported OurVoice backup (version 1).');
  checkObjectKeys(input);
  if (!isRecord(input.positions) || Object.keys(input.positions).length > MAX_ITEMS) fail('The saved positions are malformed or too numerous.');
  if (input.beliefs !== undefined && (!isRecord(input.beliefs) || Object.keys(input.beliefs).length > MAX_ITEMS)) fail('The saved beliefs are malformed or too numerous.');
  if (!Array.isArray(input.bookmarks) || input.bookmarks.length > MAX_ITEMS) fail('The saved reading list is malformed or too long.');
  if (!Array.isArray(input.ideas) || input.ideas.length > MAX_ITEMS) fail('The saved ideas are malformed or too numerous.');
  if (!isRecord(input.reflections) || Object.keys(input.reflections).length > MAX_ITEMS) fail('The saved reflections are malformed or too numerous.');
  if (!isRecord(input.profile)) fail('The saved profile is malformed.');
  const state = createEmptyState();
  for (const [id, position] of Object.entries(input.positions)) {
    state.positions[requireId(id)] = cleanPosition(position);
  }
  for (const [id, belief] of Object.entries(input.beliefs ?? {})) {
    state.beliefs[requireId(id)] = { ...cleanBeliefSettings(belief), updatedAt: date(belief.updatedAt, 'Belief date') };
  }
  state.bookmarks = [...new Set(input.bookmarks.map(requireId))];
  const seenIds = new Set();
  state.ideas = input.ideas.map(idea => {
    if (!isRecord(idea)) fail('A saved idea is malformed.');
    const id = requireId(idea.id);
    if (!id.startsWith('own-')) fail('Personal ideas must have an OurVoice personal identifier.');
    if (seenIds.has(id)) fail('This backup contains duplicate idea identifiers.');
    seenIds.add(id);
    return { id, ...cleanIdeaInput(idea), createdAt: date(idea.createdAt, 'Idea creation date'), updatedAt: date(idea.updatedAt, 'Idea update date') };
  });
  for (const [id, value] of Object.entries(input.reflections)) state.reflections[requireId(id)] = text(value, MAX_TEXT, 'Saved reflection');
  state.profile = {
    name: text(input.profile.name, 100, 'Name'),
    region: text(input.profile.region, 100, 'Region'),
  };
  return state;
}

export function importState(json) {
  if (typeof json !== 'string') fail('Choose a JSON backup file.');
  if (new TextEncoder().encode(json).byteLength > MAX_IMPORT_BYTES) fail('This backup is too large. The maximum size is 2 MB.');
  let input;
  try { input = JSON.parse(json); }
  catch { fail('This file is not valid JSON. Choose an OurVoice backup.'); }
  return cleanState(input);
}

export function exportState(state) {
  const json = JSON.stringify({ ...cleanState(state), exportedAt: new Date().toISOString() }, null, 2);
  if (new TextEncoder().encode(json).byteLength > MAX_IMPORT_BYTES) fail('Your saved data exceeds the 2 MB backup limit. Please remove some older items.');
  return json;
}

function defaultStorage() {
  try { return globalThis.localStorage; }
  catch { return undefined; }
}

export function loadState(storage = defaultStorage()) {
  try {
    const json = storage?.getItem(STORAGE_KEY);
    return json ? importState(json) : createEmptyState();
  } catch {
    // Keep the unreadable copy in storage so it can be recovered; never erase it here.
    return createEmptyState();
  }
}

export function saveState(state, storage = defaultStorage()) {
  try {
    if (!storage || typeof storage.setItem !== 'function') return false;
    storage.setItem(STORAGE_KEY, exportState(state));
    return true;
  } catch {
    return false;
  }
}
