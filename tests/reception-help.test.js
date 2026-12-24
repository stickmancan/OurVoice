import test from 'node:test';
import assert from 'node:assert/strict';
import { renderTrustPage } from '../trust.js';
import { POSITIONS } from '../model.js';

test('Reception is a prominent native, keyboard-accessible disclosure in Keeping it real', () => {
  const html=renderTrustPage();
  assert.match(html,/Opt-in aggregate <details class="ov-reception-help">/);
  assert.match(html,/<summary>Reception/);
  assert.match(html,/ov-reception-popup/);
  assert.match(html,/What is Reception\?/);
  assert.match(html,/TriMarc/);
});

test('Reception help matches all five canonical reception values and explains private consent', () => {
  const html=renderTrustPage();
  for (const p of POSITIONS) {
    const number=p.value === -1 ? '−1' : String(p.value);
    assert.ok(html.includes('<b>'+number+'</b> '+p.label),p.label);
  }
  assert.match(html,/Unanswered is different from 0/);
  assert.match(html,/explicitly opts in/);
  assert.match(html,/private notebook does not upload or share/);
});
