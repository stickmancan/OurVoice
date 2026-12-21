import test from 'node:test';
import assert from 'node:assert/strict';
import { MONEY_NODES, MONEY_LINKS, MONEY_MODEL_TOTAL, validateMoneyModel, renderMoneyPage } from '../money.js';

test('the illustrative public money model conserves every pound across four stages', () => {
  const result = validateMoneyModel();
  assert.equal(result.valid, true, result.errors.join('\n'));
  assert.deepEqual(result.stageTotals, [100, 100, 100, 100]);
  assert.equal(MONEY_MODEL_TOTAL, 100);
  assert.equal(MONEY_NODES.find(node => node.id === 'administration').value, 7);
  assert.equal(MONEY_NODES.find(node => node.id === 'programmes').value, 93);
});

test('an unbalanced data change is rejected instead of becoming an authoritative-looking diagram', () => {
  const links = MONEY_LINKS.map((link, index) => index === 0 ? { ...link, value: link.value + 1 } : link);
  const result = validateMoneyModel({ links });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.includes('balance')));
});

test('a direct tax-to-spending route is rejected by the model boundary', () => {
  const links = MONEY_LINKS.map((link, index) => index === 0 ? { ...link, target: 'health' } : link);
  const result = validateMoneyModel({ links });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.includes('skips or reverses')));
});

test('unknown route text cannot inject markup into the money view', () => {
  const malicious = '<img src=x onerror=alert(1)>';
  const markup = renderMoneyPage(malicious);
  assert.equal(markup.includes(malicious), false);
  assert.ok(markup.includes('Illustrative model, not official accounts.'));
  assert.ok(markup.includes('Read every amount in a table'));
});

test('spending label plates stay separate even for the smallest neighbouring flows', () => {
  const markup = renderMoneyPage();
  const plates = [...markup.matchAll(/<rect class="money-label-backing" x="[^"]+" y="([^"]+)" width="[^"]+" height="([^"]+)"/g)]
    .map(match => ({ top: Number(match[1]), bottom: Number(match[1]) + Number(match[2]) }));
  assert.equal(plates.length, 7);
  for (let index = 1; index < plates.length; index += 1) {
    assert.ok(plates[index - 1].bottom + 3 <= plates[index].top, 'Spending labels must have visible separation.');
  }
  assert.ok(plates[0].top > 50, 'Labels must stay beneath the column headings.');
  assert.ok(plates.at(-1).bottom < 600, 'Labels must fit within the existing SVG height.');
});
