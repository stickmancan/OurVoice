import test from 'node:test';
import assert from 'node:assert/strict';
import {
  POSITIONS, STORAGE_KEY, createEmptyState, loadState, saveState, setPosition,
  removePosition, toggleBookmark, addIdea, updateIdea, deleteIdea, exportState,
  importState, safeExternalUrl, validateIdea, setBelief, removeBelief,
} from '../model.js';

const idea = {
  title: 'Water services should answer to their communities',
  rationale: 'Communities should have a meaningful role in decisions about essential services because everyone depends on them.',
  topic: 'Water', sourceUrl: 'https://www.ofwat.gov.uk/', sourceTitle: 'Ofwat',
  counterpoint: 'Investment and service quality also need consistent national standards.',
};

function memoryStorage() {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), values };
}

test('uses the exact five positions including a legitimate zero value', () => {
  assert.deepEqual(POSITIONS.map(p => [p.label, p.value]), [['Object', -1], ['Tolerate', 0], ['Accept', 1], ['Endorse', 2], ['Celebrate', 3]]);
  const state = setPosition(createEmptyState(), 'water', 0, ' I can live with this. ');
  assert.equal(state.positions.water.value, 0);
  assert.equal(state.positions.water.reason, 'I can live with this.');
  assert.equal(importState(exportState(state)).positions.water.value, 0);
  for (const invalid of [-2, 4, 0.5, '0', null, undefined]) {
    assert.throws(() => setPosition(state, 'water', invalid));
  }
});

test('position changes are immutable, keep old reasoning and bound history', () => {
  const original = createEmptyState();
  let state = setPosition(original, 'water', 1, 'First thought');
  assert.deepEqual(original.positions, {});
  const first = state.positions.water;
  assert.equal(setPosition(state, 'water', 1, 'First thought'), state);
  state = setPosition(state, 'water', 2, 'A source changed my view');
  assert.deepEqual(state.positions.water.history[0], { value: 1, reason: 'First thought', updatedAt: first.updatedAt });
  assert.deepEqual(first.history, []);
  for (let i = 0; i < 45; i++) state = setPosition(state, 'water', i % 4, `Revision ${i}`);
  assert.equal(state.positions.water.history.length, 30);
  assert.equal(state.positions.water.history.at(-1).reason, 'Revision 43');
  assert.equal(state.positions.water.reason, 'Revision 44');
  assert.equal(Object.hasOwn(removePosition(state, 'water').positions, 'water'), false);
});

test('bookmarks toggle without mutating previous state', () => {
  const original = createEmptyState();
  const marked = toggleBookmark(original, 'water');
  assert.deepEqual(marked.bookmarks, ['water']);
  assert.deepEqual(original.bookmarks, []);
  assert.deepEqual(toggleBookmark(marked, 'water').bookmarks, []);
});

test('TriMarc beliefs are separate from reception and require explicit valid markers', () => {
  const reception = setPosition(createEmptyState(), 'water', 0);
  const state = setBelief(reception, 'water', { force: 'C', scale: 'E', enforcement: 'B', consent: 4 });
  assert.deepEqual(reception.beliefs, {});
  assert.equal(state.positions.water.value, 0);
  assert.equal(state.beliefs.water.force, 'C');
  assert.equal(state.beliefs.water.consent, null);
  assert.equal(setBelief(state, 'water', { force: 'C', scale: 'E', enforcement: 'B' }), state);
  for (const consent of [0, 1, 2, 3, 4, 5]) {
    const changed = setBelief(state, 'water', { force: 'A', scale: 'C', enforcement: 'D', consent });
    assert.equal(importState(exportState(changed)).beliefs.water.consent, consent);
  }
  for (const consent of [undefined, null, -1, 6, '2', 2.5]) {
    assert.throws(() => setBelief(state, 'water', { force: 'A', scale: 'A', enforcement: 'E', consent }), /consent/);
  }
  assert.throws(() => setBelief(state, 'water', { force: 'F', scale: 'A', enforcement: 'A' }), /setting/);
  assert.deepEqual(removeBelief(state, 'water').beliefs, {});
  assert.equal(removeBelief(state, 'water').positions.water.value, 0);
});

test('own ideas can carry TriMarc and old backups may omit beliefs', () => {
  const state = addIdea(createEmptyState(), { ...idea, trimarc: { force: 'B', scale: 'E', enforcement: 'D', consent: 2 } });
  assert.equal(state.ideas[0].trimarc.consent, 2);
  assert.deepEqual(importState(exportState(state)), state);
  assert.equal(validateIdea({ ...idea, trimarc: { force: 'A' } }).valid, false);
  delete state.beliefs;
  assert.deepEqual(importState(JSON.stringify(state)).beliefs, {});
});

test('personal ideas validate, update safely, and delete associated personal data', () => {
  const state = addIdea(createEmptyState(), idea);
  const id = state.ideas[0].id;
  assert.ok(id.startsWith('own-'));
  const updated = updateIdea(state, id, { title: 'Communities need a voice in water services', id: 'changed' });
  assert.equal(updated.ideas[0].id, id);
  assert.equal(updated.ideas[0].rationale, idea.rationale);
  assert.equal(state.ideas[0].title, idea.title);
  let enriched = toggleBookmark(setPosition(updated, id, 3), id);
  enriched = setBelief(enriched, id, { force: 'C', scale: 'A', enforcement: 'A' });
  enriched.reflections[id] = 'Something to revisit.';
  const deleted = deleteIdea(enriched, id);
  assert.deepEqual(deleted.ideas, []);
  assert.deepEqual(deleted.positions, {});
  assert.deepEqual(deleted.bookmarks, []);
  assert.deepEqual(deleted.reflections, {});
  assert.deepEqual(deleted.beliefs, {});
  assert.throws(() => updateIdea(deleted, id, idea), /could not be found/);
  assert.equal(validateIdea({ ...idea, title: 'Short' }).errors.title.includes('12'), true);
  assert.equal(validateIdea({ ...idea, rationale: 'Too short' }).valid, false);
  assert.equal(validateIdea({ ...idea, title: 'x'.repeat(181) }).valid, false);
  assert.equal(validateIdea({ ...idea, rationale: 'x'.repeat(5001) }).valid, false);
  assert.equal(validateIdea(null).valid, false);
});

test('only ordinary HTTP(S) links are accepted, including on import', () => {
  assert.equal(safeExternalUrl(' https://example.org/source '), 'https://example.org/source');
  for (const invalid of ['javascript:alert(1)', 'data:text/html,test', '//example.org', 'file:///etc/passwd', 'ftp://example.org', 'https://user:pass@example.org', 'https://example.org/\nattack']) {
    assert.equal(safeExternalUrl(invalid), '');
    assert.equal(validateIdea({ ...idea, sourceUrl: invalid }).valid, false);
  }
  const state = addIdea(createEmptyState(), idea);
  state.ideas[0].sourceUrl = 'javascript:alert(1)';
  assert.throws(() => importState(JSON.stringify(state)));
});

test('round trips state and strips unknown data without losing zero positions', () => {
  let state = addIdea(createEmptyState(), idea);
  state = setPosition(state, 'water', 0, '<script>This remains text</script>');
  state = toggleBookmark(state, 'water');
  state.profile = { name: 'Alex', region: 'Example region' };
  state.reflections.water = 'What evidence would change my view?';
  const json = exportState(state);
  assert.match(JSON.parse(json).exportedAt, /^\d{4}-/);
  const copy = importState(json);
  assert.deepEqual(copy, state);
  const extra = JSON.parse(json);
  extra.unrecognised = 'not part of the model';
  extra.profile.email = 'ignored@example.org';
  extra.ideas[0].admin = true;
  assert.deepEqual(importState(JSON.stringify(extra)), state);
});

test('rejects pollution keys, unsupported schemas, oversized files and malformed histories', () => {
  for (const key of ['__proto__', 'constructor', 'prototype']) {
    const json = JSON.stringify(createEmptyState()).replace('"positions":{}', `"positions":{"${key}":{}}`);
    assert.throws(() => importState(json), /unsafe/);
    assert.throws(() => setPosition(createEmptyState(), key, 0));
  }
  assert.equal({}.polluted, undefined);
  assert.throws(() => importState('{bad'), /valid JSON/);
  assert.throws(() => importState(JSON.stringify({ ...createEmptyState(), version: 2 })), /supported/);
  assert.throws(() => importState(' '.repeat(2_000_001)), /too large/);
  const state = setPosition(createEmptyState(), 'water', 1);
  state.positions.water.history = Array(31).fill({ value: 1, reason: '', updatedAt: new Date().toISOString() });
  assert.throws(() => importState(JSON.stringify(state)), /history/);
  state.positions.water.history = [];
  state.positions.water.updatedAt = 'not a date';
  assert.throws(() => importState(JSON.stringify(state)), /valid date/);
});

test('rejects duplicate personal IDs and cleans duplicate bookmarks', () => {
  const state = addIdea(createEmptyState(), idea);
  state.ideas.push({ ...state.ideas[0] });
  assert.throws(() => importState(JSON.stringify(state)), /duplicate idea/);
  state.ideas.pop();
  state.bookmarks = ['water', 'water'];
  assert.deepEqual(importState(JSON.stringify(state)).bookmarks, ['water']);
});

test('persistence survives reload and handles corrupt or blocked storage without destroying it', () => {
  const storage = memoryStorage();
  const state = setPosition(createEmptyState(), 'water', 0);
  assert.equal(saveState(state, storage), true);
  assert.deepEqual(loadState(storage), state);
  storage.setItem(STORAGE_KEY, '{broken');
  assert.deepEqual(loadState(storage), createEmptyState());
  assert.equal(storage.getItem(STORAGE_KEY), '{broken');
  const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('quota'); } };
  assert.deepEqual(loadState(blocked), createEmptyState());
  assert.equal(saveState(state, blocked), false);
  assert.equal(saveState(state, null), false);
  assert.equal(saveState({ version: 9 }, storage), false);
});
