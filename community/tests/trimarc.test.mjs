import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TRIMARC_AXES,
  CONSENT_OPTIONS,
  normaliseTrimarc,
  encodeTrimarc,
  decodeTrimarc,
  describeTrimarc,
} from '../lib/trimarc/model.mjs';

test('preserves the supplied framework examples and order', () => {
  assert.deepEqual(decodeTrimarc('DAB'), { force: 'D', scale: 'A', enforcement: 'B', consent: null });
  assert.deepEqual(decodeTrimarc('EEE0'), { force: 'E', scale: 'E', enforcement: 'E', consent: 0 });
  assert.equal(encodeTrimarc({ force: 'D', scale: 'E', enforcement: 'B' }), 'DEB');
  assert.match(describeTrimarc(decodeTrimarc('DAB')), /I’m convinced.*applies to me.*persuasion/);
  assert.match(describeTrimarc(decodeTrimarc('EED5')), /certain.*political community.*institutional mandate.*more than 95%/);
});

test('round trips every valid combination, including consent zero', () => {
  let cases = 0;
  for (const force of 'ABCDE') {
    for (const scale of 'ABCDE') {
      for (const enforcement of 'ABCDE') {
        const digits = 'DE'.includes(enforcement) ? [0, 1, 2, 3, 4, 5] : [null];
        for (const consent of digits) {
          const settings = { force, scale, enforcement, consent };
          const code = encodeTrimarc(settings);
          assert.equal(code.length, consent === null ? 3 : 4);
          assert.deepEqual(decodeTrimarc(code), settings);
          cases++;
        }
      }
    }
  }
  assert.equal(cases, 375);
});

test('social pressure crosses the coercion line but still has three letters', () => {
  assert.equal(encodeTrimarc({ force: 'E', scale: 'E', enforcement: 'C', consent: 5 }), 'EEC');
  assert.equal(normaliseTrimarc({ force: 'D', scale: 'B', enforcement: 'B', consent: 0 }).consent, null);
  assert.throws(() => decodeTrimarc('EEC5'));
  assert.match(TRIMARC_AXES.enforcement.find((x) => x.value === 'C').description, /crosses.*coercion line/);
});

test('D/E require an explicit valid consent choice', () => {
  for (const enforcement of ['D', 'E']) {
    for (const consent of [undefined, null, '', '0', -1, 6, 1.5, NaN, true]) {
      assert.throws(() => normaliseTrimarc({ force: 'A', scale: 'B', enforcement, consent }));
    }
    assert.equal(encodeTrimarc({ force: 'A', scale: 'B', enforcement, consent: 0 }), `AB${enforcement}0`);
  }
});

test('code parsing allows casing and outer whitespace but rejects incomplete or extraneous notation', () => {
  assert.equal(encodeTrimarc(decodeTrimarc('  eed5  ')), 'EED5');
  for (const code of ['', 'AB', 'ABCD', 'ABCDE', 'EED', 'EEE', 'AAB0', 'EED6', 'EED-1', 'EED2.0', 'EE D5', 'EED55', 'XYZ', 'AAB\n0', '<script>', 123, null, {}]) {
    assert.throws(() => decodeTrimarc(code), `Must reject ${JSON.stringify(code)}`);
  }
});

test('settings are validated, whitelisted and detached from the caller', () => {
  for (const input of [null, [], 'DAB', 1, {}, { force: 'F', scale: 'A', enforcement: 'B' }, { force: 'D', scale: 'a', enforcement: 'B' }]) {
    assert.throws(() => normaliseTrimarc(input));
  }
  const inherited = Object.create({ force: 'D', scale: 'A', enforcement: 'B' });
  assert.throws(() => normaliseTrimarc(inherited));
  const source = { force: 'E', scale: 'E', enforcement: 'D', consent: 2, reception: 'Celebrate', arbitrary: '<script>' };
  const result = normaliseTrimarc(source);
  assert.deepEqual(result, { force: 'E', scale: 'E', enforcement: 'D', consent: 2 });
  assert.notEqual(result, source);
  assert.equal(encodeTrimarc(source), 'EED2');
});

test('axis labels and strict consent thresholds remain faithful', () => {
  assert.equal(TRIMARC_AXES.force.length, 5);
  assert.equal(TRIMARC_AXES.scale.length, 5);
  assert.equal(TRIMARC_AXES.enforcement.length, 5);
  assert.deepEqual(CONSENT_OPTIONS.map((option) => option.value), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(CONSENT_OPTIONS.slice(2).map((option) => option.label), ['More than 50%', 'More than 66%', 'More than 75%', 'More than 95%']);
  assert.match(describeTrimarc(decodeTrimarc('EED0')), /any support at all/);
  assert.match(describeTrimarc(decodeTrimarc('EED1')), /largest single block/);
  assert.ok(Object.isFrozen(TRIMARC_AXES));
  assert.ok(Object.isFrozen(CONSENT_OPTIONS[0]));
});

import { emptyTrimarcDraft, updateTrimarcDraft, completeTrimarcCode } from '../lib/trimarc/draft.mjs';

test('the guided draft starts unset and never creates a default position', () => {
  const start = emptyTrimarcDraft();
  assert.deepEqual(start, { force:null, scale:null, enforcement:null, consent:null });
  assert.equal(completeTrimarcCode(start), null);
  const first = updateTrimarcDraft(start, 'force', 'D');
  assert.equal(completeTrimarcCode(first), null);
  assert.equal(start.force, null);
  const second = updateTrimarcDraft(first, 'scale', 'A');
  assert.equal(completeTrimarcCode(second), null);
  const complete = updateTrimarcDraft(second, 'enforcement', 'B');
  assert.equal(completeTrimarcCode(complete), 'DAB');
});

test('guided consent is explicit, preserves zero and clears after a downgrade', () => {
  let draft = { force:'E', scale:'E', enforcement:'D', consent:null };
  assert.equal(completeTrimarcCode(draft), null);
  draft = updateTrimarcDraft(draft, 'consent', 0);
  assert.equal(completeTrimarcCode(draft), 'EED0');
  draft = updateTrimarcDraft(draft, 'enforcement', 'C');
  assert.deepEqual(draft, { force:'E', scale:'E', enforcement:'C', consent:null });
  assert.equal(completeTrimarcCode(draft), 'EEC');
  draft = updateTrimarcDraft(draft, 'enforcement', 'E');
  assert.equal(draft.consent, null);
  assert.equal(completeTrimarcCode(draft), null);
  assert.throws(() => updateTrimarcDraft(draft, 'consent', '0'));
  assert.throws(() => updateTrimarcDraft(draft, 'reception', 3));
  assert.throws(() => updateTrimarcDraft({ ...draft, enforcement:'B' }, 'consent', 0));
});
