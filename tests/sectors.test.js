import test from 'node:test';
import assert from 'node:assert/strict';
import { PILLARS } from '../pillars.js';
import { MARKET_PILLARS,renderSectorExplorer } from '../sectors.js';
import { SUBMARKETS,COMPANY_HISTORY } from '../sector-extra.js';

test('ten pillars retain their canonical order and Health & Wealth at eight',()=>{
 assert.equal(PILLARS.length,10);
 assert.equal(PILLARS[7].title,'Health & Wealth');
 assert.deepEqual(MARKET_PILLARS.map(s=>s.id),PILLARS.map(p=>p.id));
});
test('sector navigator identifies every pillar with its icon and number',()=>{
 const html=renderSectorExplorer('food','groceries');
 assert.match(html,/ov-pillar-icon/);
 assert.match(html,/ov-pillar-number/);
 assert.match(html,/sector-market/);
 assert.match(html,/Sainsbury/);
 assert.match(html,/Financial history/);
});
test('food grocery selection shows only market-share over five percent',()=>{
 const grocers=SUBMARKETS.food.find(x=>x.id==='groceries');
 assert.equal(grocers.operators.length,7);
 assert.ok(grocers.operators.every(o=>parseFloat(o[6])>5));
});
test('communications separates retail broadband from physical networks',()=>{
 const names=SUBMARKETS.communication.map(x=>x.id);
 assert.deepEqual(names,['broadband','mobile','infrastructure']);
});
test('historical account series have distinct periods and finite values',()=>{
 for(const history of Object.values(COMPANY_HISTORY)){
  assert.ok(history.rows.length>=2);
  assert.equal(new Set(history.rows.map(r=>r.year)).size,history.rows.length);
  assert.ok(history.rows.every(r=>Number.isFinite(r.revenue)&&Number.isFinite(r.profit)));
 }
});
