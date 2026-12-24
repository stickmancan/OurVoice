import test from 'node:test';
import assert from 'node:assert/strict';
import { PILLARS, renderPillarsPage, QUESTION_LETTERS, questionReference } from '../pillars.js';
import { SYSTEMS, SYSTEM_LINKS, ACCOUNTABILITY, BANKING_ACCOUNTABILITY, resolveSystem, renderSystemPage, renderAccountability } from '../systems.js';

test('ten stable pillars all expose system hierarchies and accountability maps',()=>{
 assert.equal(PILLARS.length,10);
 assert.deepEqual(Object.keys(SYSTEMS),PILLARS.map(p=>p.id));
 assert.deepEqual(Object.keys(ACCOUNTABILITY),PILLARS.map(p=>p.id));
 assert.ok(PILLARS.every(p=>SYSTEMS[p.id].length));
});
test('banking is nested in the wealth strand of pillar eight',()=>{
 const p=resolveSystem('health-wealth/wealth/banking');
 assert.equal(p.node[1],'Banking & Finance');
 assert.deepEqual(p.ancestors.map(a=>a.label),['Wealth','Banking & Finance']);
 assert.equal(p.children.length,5);
 assert.equal(PILLARS.indexOf(PILLARS.find(p=>p.id==='health-wealth')),7);
});
test('nested route renders canonical breadcrumb, banking map and connected pillar links',()=>{
 const html=renderSystemPage('health-wealth/wealth/banking',PILLARS);
 assert.match(html,/08 · Health &amp; Wealth/);
 assert.match(html,/Banking &amp; Finance/);
 assert.match(html,/Bank of England/);
 assert.match(html,/Mortgages finance housing/);
 assert.match(html,/aria-label="Breadcrumb"/);
});
test('authority money and accountability modes filter edges without changing nodes',()=>{
 for(const type of ['authority','money','accountability']){
  const page=renderAccountability('health-wealth/wealth/banking',type);
  assert.match(page,new RegExp('ov-edge-'+type));
  for(const other of ['authority','money','accountability'].filter(x=>x!==type))assert.doesNotMatch(page,new RegExp('class="ov-flow-edge ov-edge-'+other));
 }
 assert.ok(BANKING_ACCOUNTABILITY.links.some(l=>l[2]==='accountability'));
});
test('pillar views also respect selected relationship modes',()=>{
 const html=renderPillarsPage('energy','money');
 assert.match(html,/ov-edge-money/);
 assert.doesNotMatch(html,/class="ov-flow-edge ov-edge-authority/);
});
test('cross pillar links resolve without duplicates',()=>{
 for(const link of SYSTEM_LINKS){assert.ok(resolveSystem(link.from),link.from);assert.ok(resolveSystem(link.to),link.to);assert.notEqual(link.from,link.to);}
 assert.equal(resolveSystem('health-wealth/wealth/unknown'),null);
});

test('six questions use lowercase a–f while pillar identifiers remain 01–10',()=>{
 assert.deepEqual(QUESTION_LETTERS,['a','b','c','d','e','f']);
 const overview=renderPillarsPage();
 for(const letter of QUESTION_LETTERS) assert.match(overview,new RegExp('<b>'+letter+'</b>'));
 assert.doesNotMatch(overview,/<b>0[1-6]<\/b>/);
 for(const [index,pillar] of PILLARS.entries()){
  const html=renderPillarsPage(pillar.id);
  for(const [questionIndex,letter] of QUESTION_LETTERS.entries()){
   const reference=String(index+1).padStart(2,'0')+'.'+letter;
   assert.equal(questionReference(pillar.id,questionIndex),reference);
   assert.ok(html.includes('>'+reference+'</span>'),reference);
   assert.ok(html.includes('>'+letter+'</span>'),letter);
  }
 }
 assert.equal(questionReference('missing',0),null);
 assert.equal(questionReference('water',6),null);
});
