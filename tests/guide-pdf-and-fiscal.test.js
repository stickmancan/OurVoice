import test from 'node:test';
import assert from 'node:assert/strict';
import { GUIDES, guideMeta, renderGuidePage, buildGuidePDF } from '../explainers.js';
import { validateFiscalModel, FISCAL_VIEWS, FISCAL_TOTAL, FISCAL_FUNCTIONS, FISCAL_RECEIPTS, renderFiscalSankey } from '../uk-fiscal.js';

test('unified short glossary and two sequenced, cross-linked guide pages',()=>{
 assert.deepEqual(Object.keys(GUIDES),['reception','trimarc']);
 assert.equal(guideMeta('reception').order,1);
 assert.equal(guideMeta('trimarc').order,2);
 for(const type of ['reception','trimarc']){
  const html=renderGuidePage(type);
  assert.match(html,/ov-guide-sequence/);
  assert.match(html,/Reception/);
  assert.match(html,/TriMarc/);
  assert.match(html,/data-action="guide-pdf"/);
  assert.match(html,/data-no-glossary/);
  assert.match(html,/#\/explain\/reception/);
  assert.match(html,/#\/explain\/trimarc/);
 }
 assert.match(GUIDES.trimarc.sections.flatMap(s=>s.text).join(' '),/coercion line/);
 assert.match(GUIDES.trimarc.sections.flatMap(s=>s.text).join(' '),/consent qualifier/);
});

test('two PDF guide exports are complete and have valid ASCII PDF cross reference offsets',()=>{
 for(const type of ['reception','trimarc']){
  const bytes=buildGuidePDF(type);
  assert.match(bytes,/^%PDF-1\.4/);
  assert.match(bytes,/%%EOF\n$/);
  assert.match(bytes,/\/Type \/Catalog/);
  const match=bytes.match(/startxref\n(\d+)\n%%EOF\n$/);
  assert.ok(match);
  const xref=Number(match[1]);
  assert.equal(bytes.slice(xref,xref+5),'xref\n');
  assert.match(bytes,new RegExp(type==='reception'?'Reception':'TriMarc'));
 }
});

test('taxes plus net borrowing reconcile with public expenditure; separate spending lenses reconcile',()=>{
 const sum=items=>items.reduce((a,b)=>a+b.value,0);
 const model=validateFiscalModel();
 assert.ok(model.valid,JSON.stringify(model));
 assert.ok(Math.abs(sum(FISCAL_RECEIPTS)-FISCAL_TOTAL)<0.01);
 assert.ok(Math.abs(sum(FISCAL_FUNCTIONS)-FISCAL_TOTAL)<0.01);
 for(const view of FISCAL_VIEWS){
  assert.ok(Math.abs(sum(view.receipts)-view.total)<.01,view.id);
  assert.ok(Math.abs(sum(view.out)-view.total)<.01,view.id);
  const html=renderFiscalSankey(view.id);
  assert.match(html,/ov-fiscal-svg/);
  assert.match(html,/data-action="fiscal-view"/);
  assert.match(html,/aria-label="Choose a view of public finances"/);
  assert.match(html,/different classification|different|not a single|source|National Accounts/i);
 }
});
