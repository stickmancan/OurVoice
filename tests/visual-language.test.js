import test from 'node:test';
import assert from 'node:assert/strict';
import { PILLARS } from '../pillars.js';
import { pillarBadge, typeBadge, ownershipBadge, metricLabel, visualLegend, playerType, VISUAL_TYPES, VISUAL_METRICS } from '../visual-language.js';
import { renderSectorExplorer } from '../sectors.js';

test('pillar badges preserve all ten fixed numbers and symbols', () => {
 assert.equal(PILLARS.length, 10);
 const html=PILLARS.map(p=>pillarBadge(p,{linked:true})).join('');
 for(let i=1;i<=10;i++) assert.match(html,new RegExp('ov-pillar-number[^>]*>'+String(i).padStart(2,'0')+'<'));
 assert.match(pillarBadge('health-wealth'),/Health &amp; Wealth/);
 assert.match(pillarBadge('health-wealth'),/08/);
});
test('role labels and ownership evidence are independent', () => {
 assert.match(typeBadge('retailer'),/Retail brand/);
 assert.match(ownershipBadge(),/Ownership unverified/);
 assert.doesNotMatch(ownershipBadge(),/Privately owned/);
 assert.match(ownershipBadge('public'),/Publicly owned/);
 assert.equal(playerType('communication','broadband'),'retailer');
 assert.equal(playerType('communication','mobile'),'infrastructure');
 assert.equal(Object.keys(VISUAL_TYPES).length,6);
});
test('metrics are explicitly labelled and include evidence',()=>{
 for(const key of ['share','revenue','profit','period','geography','source','ownership','monopoly']) assert.match(metricLabel(key),/<svg/);
 assert.equal(Object.keys(VISUAL_METRICS).length,8);
});
test('visual legend and provider explorer render readable labels',()=>{
 const legend=visualLegend();
 assert.match(legend,/Reading the system/);
 assert.match(legend,/Market share is not turnover/);
 assert.match(legend,/Information &amp; Education/);
 const html=renderSectorExplorer('food','groceries');
 assert.match(html,/ov-attribute-row/);
 assert.match(html,/Ownership unverified/);
 assert.match(html,/ov-metric-label/);
});
