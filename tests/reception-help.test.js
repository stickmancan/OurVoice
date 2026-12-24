import test from 'node:test';
import assert from 'node:assert/strict';
import { renderTrustPage } from '../trust.js';
import { POSITIONS } from '../model.js';
import { GUIDES, renderGuidePage, buildGuidePDF } from '../explainers.js';

test('Keeping it real uses the shared Reception term rather than a one-off disclosure',()=>{
 const html=renderTrustPage();
 assert.match(html,/Opt-in aggregate Reception, separate from your private notebook/);
 assert.doesNotMatch(html,/ov-reception-help/);
 assert.ok(GUIDES.reception.short.includes('Tolerate'));
 assert.ok(renderGuidePage('reception').includes('Download full Reception explanation'));
});
test('Reception full guide preserves every canonical value and private consent',()=>{
 const content=GUIDES.reception.sections.flatMap(s=>s.text).join(' ');
 for(const position of POSITIONS){
  const code=position.value===-1?'-1':String(position.value);
  assert.ok(content.includes(code+' '+position.label),code);
 }
 assert.match(content,/unanswered/i);
 assert.match(content,/explicitly opts in/);
 assert.match(content,/TriMarc/);
 const pdf=buildGuidePDF('reception');
 assert.ok(pdf.startsWith('%PDF-1.4'));
 assert.ok(pdf.endsWith('%%EOF\n'));
});
