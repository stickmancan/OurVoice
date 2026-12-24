import { PILLARS } from './pillars.js';
// OurVoice Visual Language v1. Semantics are data-driven; a missing fact is never a negative fact.
export const VISUAL_TYPES = Object.freeze({
 provider:{label:'Service provider',description:'Delivers the service to end users.',path:'<rect x="4" y="7" width="16" height="14" rx="2"/><path d="M8 7V4h8v3M8 12h8M8 16h8"/>'},
 retailer:{label:'Retail brand',description:'Sells goods or services to customers; may not own the network.',path:'<path d="M4 9h16l-1 12H5L4 9Zm3 0 1-6h8l1 6M9 14h6"/>'},
 infrastructure:{label:'Network owner',description:'Owns or operates physical infrastructure.',path:'<path d="m3 20 9-17 9 17M7 13h10M5 17h14M12 3v18"/>'},
 regulator:{label:'Regulator',description:'Applies or monitors rules within statutory powers.',path:'<path d="M12 3v18M5 7h14M4 10l-3 5h6l-3-5Zm16 0-3 5h6l-3-5ZM5 21h14"/>'},
 public:{label:'Public institution',description:'Acts under public or statutory authority; not necessarily an operator.',path:'<path d="m3 9 9-6 9 6H3Zm3 3v7m4-7v7m4-7v7m4-7v7M3 21h18"/>'},
 community:{label:'Community organisation',description:'A group organised around shared participation or mutual support.',path:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2"/><path d="M3 20v-3a6 6 0 0 1 12 0v3M16 15a4 4 0 0 1 5 4v1"/>'}
});
export const VISUAL_METRICS = Object.freeze({
 share:{label:'Market share',description:'Requires a named market, unit and date.',path:'<path d="M12 3v9l8 5A10 10 0 1 1 12 3Z"/><path d="M13 3a9 9 0 0 1 8 11l-8-3z"/>'},
 revenue:{label:'Turnover',description:'Revenue from the named accounting entity and period.',path:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 10h8M8 14h8M8 18h4"/>'},
 profit:{label:'Profit / loss',description:'Reported pre-tax result unless explicitly specified otherwise.',path:'<path d="M3 18 9 12l4 3 8-9M15 6h6v6"/>'},
 period:{label:'Accounting period',description:'The financial period, not the date the market share was measured.',path:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>'},
 geography:{label:'Geographic scope',description:'The geographical boundary of an observation.',path:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-5 5-5 13 0 18m0-18c5 5 5 13 0 18"/>'},
 source:{label:'Evidence link',description:'See the primary source or statutory accounts.',path:'<path d="M10 13a4 4 0 0 0 6 0l3-3a4 4 0 1 0-6-6l-2 2M14 11a4 4 0 0 0-6 0l-3 3a4 4 0 1 0 6 6l2-2"/>'},
 ownership:{label:'Ownership',description:'Verify legal or beneficial ownership separately from brand or operating role.',path:'<path d="M4 21V5l8-3 8 3v16M4 9h16M8 13h2m4 0h2m-4 8v-4"/>'},
 monopoly:{label:'Network bottleneck',description:'Potential natural-monopoly feature; not a claim about all activity.',path:'<path d="M12 3v18M3 8h18M6 8l-3 9h6l-3-9Zm12 0-3 9h6l-3-9Z"/>'}
});
const escape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
export const visualIcon=(item,extra='')=>`<svg class="ov-symbol ${extra}" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${item?.path||''}</svg>`;
export function pillarBadge(pillarOrId,{linked=false,compact=false}={}){
 const p=typeof pillarOrId==='string'?PILLARS.find(x=>x.id===pillarOrId):pillarOrId;
 if(!p)return '';
 const n=String(PILLARS.indexOf(p)+1).padStart(2,'0');
 const content=`<span class="ov-pillar-icon" aria-hidden="true">${p.icon}</span><span class="ov-pillar-number">${n}</span><span class="ov-pillar-name">${escape(p.title)}</span>`;
 return linked?`<a class="ov-pillar-badge ${compact?'compact':''}" href="#/pillars/${escape(p.id)}" aria-label="Pillar ${n}: ${escape(p.title)}">${content}</a>`:`<span class="ov-pillar-badge ${compact?'compact':''}" aria-label="Pillar ${n}: ${escape(p.title)}">${content}</span>`;
}
export function typeBadge(type){
 const info=VISUAL_TYPES[type]||VISUAL_TYPES.provider;
 return `<span class="ov-type-badge" title="${escape(info.description)}">${visualIcon(info)}${escape(info.label)}</span>`;
}
export function ownershipBadge(ownership=null){
 const descriptions={public:'Publicly owned',private:'Privately owned',cooperative:'Cooperative or mutual',nonprofit:'Not for profit',mixed:'Mixed ownership'};
 const label=ownership&&descriptions[ownership]?descriptions[ownership]:'Ownership unverified';
 return `<span class="ov-ownership-badge ${ownership&&descriptions[ownership]?'verified':''}" title="Ownership is a separate attribute from operator type">${visualIcon(VISUAL_METRICS.ownership)}${label}</span>`;
}
export function metricLabel(kind){const m=VISUAL_METRICS[kind];return m?`<span class="ov-metric-label" title="${escape(m.description)}">${visualIcon(m)}${escape(m.label)}</span>`:'';}
export function attributeBadges({type='provider',ownership=null,network=false}={}){
 return `<div class="ov-attribute-row">${typeBadge(type)}${ownershipBadge(ownership)}${network?`<span class="ov-feature-badge" title="${escape(VISUAL_METRICS.monopoly.description)}">${visualIcon(VISUAL_METRICS.monopoly)}Network infrastructure</span>`:''}</div>`;
}
export function playerType(pillarId,marketId=''){
 if(pillarId==='water')return 'infrastructure';
 if(pillarId==='energy')return 'retailer';
 if(pillarId==='food')return marketId==='groceries'?'retailer':'provider';
 if(pillarId==='communication')return marketId==='infrastructure'||marketId==='mobile'?'infrastructure':'retailer';
 return 'provider';
}
export function visualLegend(){
 const types=Object.entries(VISUAL_TYPES).map(([k,v])=>`<div class="ov-legend-entry">${typeBadge(k)}<p>${escape(v.description)}</p></div>`).join('');
 const metrics=Object.entries(VISUAL_METRICS).map(([k,v])=>`<div class="ov-legend-entry">${metricLabel(k)}<p>${escape(v.description)}</p></div>`).join('');
 return `<section class="ov-legend-page" aria-labelledby="ov-legend-title"><p class="eyebrow">OURVOICE DESIGN SYSTEM · V1</p><h1 id="ov-legend-title">Reading the system.</h1><p class="page-intro">One visual language across the ten pillars. Symbols identify roles; figures explain scale; evidence and uncertainty stay visible.</p><h2>Ten fixed pillar identities</h2><div class="ov-legend-pillars">${PILLARS.map(p=>pillarBadge(p,{linked:true})).join('')}</div><h2>Who is this player?</h2><div class="ov-legend-grid">${types}</div><h2>How to read its attributes</h2><div class="ov-legend-grid">${metrics}</div><div class="ov-legend-policy"><h2>Rules of interpretation</h2><p>Role is not ownership. Market share is not turnover. A group’s financial results are not the profits of a single consumer brand. Missing or unverified information is not zero. A network bottleneck is not proof that an entire pillar is a natural monopoly.</p><p>For each provider, we identify the market, geography, accounting entity, period and primary source wherever verified.</p><a href="#/power" class="btn btn-primary">Explore players and data</a></div></section>`;
}
