// OurVoice | UK public finance flows, financial year 2025–26.
// Source: OBR October 2026 EFO Tables A.5/A.7/A.9 (receipts and borrowing),
// HM Treasury Public Spending Statistics November 2026 (functional spending and TME),
// HM Treasury PESA 2026 Table 1.14 (sector of spending, earlier release vintage).
// £ billion nominal, rounded. Each view is a separate accounting lens.
// Income is pooled: ribbons do NOT trace specific taxes to specific services.

export const FISCAL_SOURCES = Object.freeze({
 receipts: 'https://www.gov.uk/government/publications/october-2026-economic-and-fiscal-outlook/economic-and-fiscal-outlook-october-2026',
 functions: 'https://www.gov.uk/government/statistics/public-spending-statistics-release-november-2026/public-spending-statistics-november-2026',
 sectors: 'https://www.gov.uk/government/statistics/public-expenditure-statistical-analyses-2026',
 sectorTable: 'https://assets.publishing.service.gov.uk/media/6a608addf869f6a53d0c89ef/PESA_2026_Accessible.pdf#page=34'
});
const obj=(id,label,value,description,pillars=[],source='functions') => ({id,label,value,description,pillars,source});
export const FISCAL_TOTAL = 1365.6;
export const CURRENT_RECEIPTS = 1231.3; // Derived to 0.1 from published rounded receipts and TME less net borrowing.
export const BORROWING = 134.3; // OBR Table A.9: public-sector net borrowing, 2025–26 outturn.
export const FISCAL_RECEIPTS = Object.freeze([
 obj('income-tax','Income tax',329.3,'Personal Income Tax on earnings and other taxable income.',[],'receipts'),
 obj('national-insurance','National Insurance',204.4,'Employee, employer and self-employed contributions.',[],'receipts'),
 obj('vat','VAT',180.3,'Value Added Tax on taxable goods and services.',[],'receipts'),
 obj('corporation-tax','Corporation tax',98.3,'Tax on company profits; National Accounts measure.',[],'receipts'),
 obj('council-tax','Council tax',50.4,'Local taxation on domestic properties.', ['housing','community'],'receipts'),
 obj('business-rates','Business rates',33.6,'Non-domestic property taxation.', ['housing','community'],'receipts'),
 obj('other-taxes','Other taxes and levies',208.7,'Balancing aggregation of other National Accounts taxes; includes duties and other tax streams. Not a single tax.',[],'receipts'),
 obj('non-tax','Non-tax public receipts',126.3,'Rounded remainder including interest and dividends, public-sector operating surplus and other receipts. £126.3bn is derived, not a separately published line.',[],'receipts'),
 obj('borrowing','Net borrowing',134.3,'Public-sector net borrowing (deficit) for 2025–26: borrowing finances spending beyond current receipts.',[],'receipts')
]);
export const FISCAL_FUNCTIONS = Object.freeze([
 obj('social-protection','Social protection',410.5,'Social security, pensions, benefits and other protection. Includes the State Pension.', ['health-wealth']),
 obj('health','Health',257.6,'Public health services and related spending across the UK.', ['health-wealth']),
 obj('general-public','General public services',162.6,'Includes debt interest, executive/legislative functions, administration and other general services. NOT equivalent to civil-service pay.', ['justice','community']),
 obj('education','Education',129.3,'Schools, higher and further education and related functions.', ['education']),
 obj('economic','Economic affairs',93.7,'Includes transport, energy, agriculture, enterprise and economic development.', ['energy','food','transport','communication']),
 obj('defence','Defence',65.4,'Defence activities measured using functional classifications.', ['justice']),
 obj('public-safety','Public order & safety',55.8,'Police, fire, courts and other safety and justice functions.', ['justice']),
 obj('housing','Housing & community amenities',22.3,'Public spending on housing and community amenities.', ['housing','community']),
 obj('environment','Environmental protection',19.1,'Waste, pollution, biodiversity and environmental functions.', ['water','community']),
 obj('culture','Culture & recreation',15.2,'Recreation, culture, religion and related public services.', ['community']),
 obj('reconciliation','Other TME reconciliation',134.1,'Arithmetic remainder between the rounded positive functional categories and total managed expenditure. Includes accounting and National Accounts differences; not a standalone government programme.',[])
]);
export const FISCAL_SECTORS = Object.freeze([
 obj('central','Central government own spending',1058.051,'Includes government departments, agencies, arm’s-length bodies, NHS trusts, academies and devolved administrations. It is NOT a measure of civil service cost.','', 'sectors'),
 obj('local','Local government own spending',252.191,'Consolidated contribution of local councils to total public spending, including locally delivered services. Central grants are not counted again here.','', 'sectors'),
 obj('corporations','Public corporations',36.106,'Contribution of public corporations, including relevant capital expenditure and external payments.','', 'sectors'),
 obj('boe','Bank of England',13.775,'National Accounts contribution of Bank of England operations included in the 2025–26 PESA spending-sector breakdown.','', 'sectors')
]);
export const FISCAL_CAPITAL = Object.freeze([
 obj('current','Public-sector current spending',1206.4,'Day-to-day spending and current transfers, including pay, procurement, welfare and debt interest.','', 'receipts'),
 obj('investment','Public-sector gross investment',159.2,'Gross capital spending, including public investment.','', 'receipts')
]);
export const FISCAL_VIEWS = Object.freeze([
 {id:'purpose',label:'By purpose',eyebrow:'WHERE THE MONEY GOES',title:'By public purpose',total:FISCAL_TOTAL,source:'functions',receipts:FISCAL_RECEIPTS,out:FISCAL_FUNCTIONS,note:'The 10 functional figures are rounded 2025–26 values from HM Treasury’s November 2026 release. The reconciliation is calculated: £1,365.6bn TME less £1,231.5bn sum of the displayed positive function categories.'},
 {id:'delivery',label:'By spending sector',eyebrow:'WHO SPENDS IT',title:'By spending organisation',total:1360.123,source:'sectors',receipts:[obj('pool','Consolidated public spending',1360.123,'Aggregate across central government, councils, public corporations and Bank of England in the July 2026 PESA table.','', 'sectors')],out:FISCAL_SECTORS,note:'This earlier July 2026 PESA table reports £1,360.122bn (displayed component figures sum to £1,360.123bn, a £0.001bn rounding difference). November 2026 revisions increased TME to £1,365.6bn. Do not compare these two release vintages as though they were simultaneous.'},
 {id:'type',label:'Current vs capital',eyebrow:'WHAT KIND OF SPENDING',title:'Current spending and investment',total:FISCAL_TOTAL,source:'receipts',receipts:FISCAL_RECEIPTS,out:FISCAL_CAPITAL,note:'This split comes from the October 2026 OBR fiscal outlook: £1,206.4bn current expenditure and £159.2bn gross public investment. It is a different classification from programme spending.'}
]);
export function validateFiscalModel(){
 const close=(x,y,tol=.101)=>Math.abs(x-y)<=tol;
 const sum=items=>items.reduce((v,i)=>v+i.value,0);
 return {
  valid:close(sum(FISCAL_RECEIPTS),FISCAL_TOTAL,.001)
   &&close(sum(FISCAL_FUNCTIONS),FISCAL_TOTAL,.001)
   &&close(sum(FISCAL_CAPITAL),FISCAL_TOTAL,.001)
   &&close(sum(FISCAL_SECTORS),1360.123,.001)
   &&FISCAL_VIEWS.every(view=>close(sum(view.receipts),view.total,.001)&&close(sum(view.out),view.total,.001)),
  intake:sum(FISCAL_RECEIPTS),
  outlay:sum(FISCAL_FUNCTIONS),
  sector:sum(FISCAL_SECTORS)
 };
}
const escapeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bn=v=>v>=1000?'£'+(v/1000).toFixed(3).replace(/0+$/,'').replace(/\.$/,'')+'tn':'£'+v.toLocaleString('en-GB',{maximumFractionDigits:1})+'bn';
const precise=v=>'£'+v.toLocaleString('en-GB',{minimumFractionDigits:1,maximumFractionDigits:3})+'bn';
const labelClip=(s,n=33)=>s.length>n?s.slice(0,n-1)+'…':s;
const COLORS = ['#557b68','#7da18b','#a1b7a8','#bfad8a','#8e9d83','#718da5','#ad9171','#b3c0a1','#829798','#d2b794','#9ea69b'];
function pathRibbon(x1,x2,y1,y2,h){
 const c=(x2-x1)*.52;
 return 'M'+x1+' '+y1+' C'+(x1+c)+' '+y1+' '+(x2-c)+' '+y2+' '+x2+' '+y2
  +' L'+x2+' '+(y2+h)+' C'+(x2-c)+' '+(y2+h)+' '+(x1+c)+' '+(y1+h)+' '+x1+' '+(y1+h)+' Z';
}
export function fiscalNode(view,id) {
 return [...view.receipts,...view.out].find(node=>node.id===id)||null;
}
function renderFiscalSvg(view,chosenId=''){
 const height=775,top=84,scale=424/view.total,gap=19,lx=249,cx=584,rx=857,nw=10,centralY=96;
 const layout=(items,y0)=>{let y=y0;return items.map((item,i)=>{const h=item.value*scale;const p={...item,y,h,cy:0};y+=h+gap;return p;});};
 const sources=layout(view.receipts,top);
 const targets=layout(view.out,top);
 let yi=centralY,yo=centralY;
 const sourceParts=sources.map((s,i)=>{
  const target=yi;yi+=s.h;
  const highlight=!chosenId||chosenId===s.id;
  const cls=highlight?'':' ov-fiscal-muted';
  const fill=s.id==='borrowing'?'#c39b58':i%2===0?'#6e9a83':'#99b7a2';
  const y=s.y+s.h/2;
  const title=escapeText(s.label+' — '+precise(s.value));
  return '<g class="ov-fiscal-graphic-item'+cls+'" data-action="fiscal-node" data-id="'+escapeText(s.id)+'" tabindex="0" role="button" aria-label="'+title+'"><title>'+title+'</title>'
  +'<path d="'+pathRibbon(lx+nw,cx,target,s.y,s.h)+'" fill="'+fill+'" fill-opacity=".39"/>'
  +'<rect x="'+lx+'" y="'+s.y+'" width="'+nw+'" height="'+Math.max(2,s.h)+'" rx="2" fill="'+fill+'"/>'
  +'<text x="'+(lx-12)+'" y="'+(y-3)+'" text-anchor="end" class="ov-fiscal-svg-name">'+escapeText(labelClip(s.label,29))+'</text>'
  +'<text x="'+(lx-12)+'" y="'+(y+12)+'" text-anchor="end" class="ov-fiscal-svg-value">'+escapeText(bn(s.value))+'</text></g>';
 });
 const targetParts=targets.map((t,i)=>{
  const source=yo;yo+=t.h;
  const highlight=!chosenId||chosenId===t.id;
  const cls=highlight?'':' ov-fiscal-muted';
  const fill=COLORS[i%COLORS.length];
  const y=t.y+t.h/2;
  const title=escapeText(t.label+' — '+precise(t.value));
  return '<g class="ov-fiscal-graphic-item'+cls+'" data-action="fiscal-node" data-id="'+escapeText(t.id)+'" tabindex="0" role="button" aria-label="'+title+'"><title>'+title+'</title>'
  +'<path d="'+pathRibbon(cx+nw,rx,source,t.y,t.h)+'" fill="'+fill+'" fill-opacity=".42"/>'
  +'<rect x="'+rx+'" y="'+t.y+'" width="'+nw+'" height="'+Math.max(2,t.h)+'" rx="2" fill="'+fill+'"/>'
  +'<text x="'+(rx+16)+'" y="'+(y-3)+'" class="ov-fiscal-svg-name">'+escapeText(labelClip(t.label,31))+'</text>'
  +'<text x="'+(rx+16)+'" y="'+(y+12)+'" class="ov-fiscal-svg-value">'+escapeText(bn(t.value))+'</text></g>';
 });
 const central='<rect x="'+cx+'" y="'+centralY+'" width="'+nw+'" height="'+(view.total*scale)+'" rx="3" fill="#294d3d"/>'
    +'<text class="ov-fiscal-pool-label" x="'+(cx+nw/2)+'" y="'+(centralY-14)+'" text-anchor="middle">PUBLIC FINANCES</text>';
 return '<svg class="ov-fiscal-svg" role="img" viewBox="0 0 1170 '+height+'" aria-label="Sankey diagram of UK '+escapeText(view.title.toLowerCase())+' in financial year 2025 to 2026; data and accessible selection are also given in the tables below.">'
  +'<text x="248" y="38" class="ov-fiscal-stage" text-anchor="end">'+(view.id==='delivery'?'PUBLIC SPENDING POOL':'RECEIPTS & FINANCING')+'</text>'
  +'<text x="584" y="38" class="ov-fiscal-stage" text-anchor="middle">CONSOLIDATED</text>'
  +'<text x="875" y="38" class="ov-fiscal-stage">SPENDING</text>'
  +sourceParts.join('')+targetParts.join('')+central+'</svg>';
}
export function renderFiscalSankey(mode='purpose',chosenId=''){
 const view=FISCAL_VIEWS.find(v=>v.id===mode)||FISCAL_VIEWS[0];
 const check=validateFiscalModel();
 if(!check.valid)return '<section class="ov-fiscal-explorer"><h2>Public finance diagram unavailable</h2><p>The model does not reconcile and has been withheld.</p></section>';
 const chosen=fiscalNode(view,chosenId);
 const list=(items,title)=>'<div class="ov-fiscal-column"><h3>'+title+'</h3><div class="ov-fiscal-items">'+items.map(n=>{
  const selected=chosen?.id===n.id;
  return '<button type="button" data-action="fiscal-node" data-id="'+escapeText(n.id)+'" class="ov-fiscal-row'+(selected?' selected':'')+'" aria-pressed="'+selected+'"><span>'+escapeText(n.label)+'</span><strong>'+bn(n.value)+'</strong></button>';
 }).join('')+'</div></div>';
 const detail=chosen?'<div class="ov-fiscal-detail"><div><p class="eyebrow">SELECTED FLOW</p><h3>'+escapeText(chosen.label)+'</h3><p>'+escapeText(chosen.description)+'</p></div><div class="ov-fiscal-detail-metric"><strong>'+bn(chosen.value)+'</strong><span>'+((chosen.value/view.total)*100).toFixed(1)+'% of this view’s total</span><a href="'+FISCAL_SOURCES[chosen.source]+'" target="_blank" rel="noopener noreferrer">Official source ↗</a></div></div>'
 :'<div class="ov-fiscal-hint">Select a ribbon, a node or a figure below to see its definition, its source and its percentage of the total.</div>';
 return '<section class="ov-fiscal-explorer" id="public-money-flow" aria-labelledby="ov-fiscal-title">'
 +'<header class="ov-fiscal-heading"><div><p class="eyebrow">UK PUBLIC FINANCES · 2025–26 OUTTURN</p><h2 id="ov-fiscal-title">Where public money comes from. <em>Where it goes.</em></h2><p>Follow taxes and other receipts into the public finances, then explore spending by purpose, delivery organisation or cost type.</p></div><div class="ov-fiscal-total"><small>'+escapeText(view.id==='delivery'?'PESA 2026 (JULY VINTAGE)':'TOTAL MANAGED EXPENDITURE')+'</small><strong>'+bn(view.total)+'</strong><span>United Kingdom · financial year 2025–26</span></div></header>'
 +'<div class="ov-fiscal-tabs" role="group" aria-label="Choose a view of public finances">'+FISCAL_VIEWS.map(v=>'<button type="button" data-action="fiscal-view" data-id="'+v.id+'" aria-pressed="'+(v.id===view.id)+'" class="'+(view.id===v.id?'active':'')+'">'+escapeText(v.label)+'</button>').join('')+'</div>'
 +'<div class="ov-fiscal-legend"><span><i class="ov-fiscal-legend-swatch income"></i> Receipts</span><span><i class="ov-fiscal-legend-swatch borrowing"></i> Borrowing</span><span><i class="ov-fiscal-legend-swatch spending"></i> Expenditure</span><span><b>£bn</b> Values at current prices</span></div>'
 +'<div class="ov-fiscal-canvas" aria-label="Proportional money flow diagram; scroll horizontally if needed">'+renderFiscalSvg(view,chosenId)+'</div>'
 +detail
 +'<div class="ov-fiscal-columns">'+list(view.receipts,'Money in')+list(view.out,'Money out · '+view.title)+'</div>'
 +'<p class="ov-fiscal-interpretation"><strong>How to read this:</strong> '+escapeText(view.note)+'</p>'
 +'<p class="ov-fiscal-caution"><strong>Important:</strong> Tax receipts are pooled; the ribbon shapes do not imply that a specific tax funds a particular service. Central government spending is <strong>not</strong> identical to civil-service pay. Functional categories are not the same as OurVoice’s ten pillars. Figures are historical, sourced and rounded.</p>'
 +'<div class="ov-fiscal-references"><a href="'+FISCAL_SOURCES.receipts+'" target="_blank" rel="noopener noreferrer">OBR · receipts & borrowing</a><a href="'+FISCAL_SOURCES.functions+'" target="_blank" rel="noopener noreferrer">HM Treasury · spending by function</a><a href="'+FISCAL_SOURCES.sectors+'" target="_blank" rel="noopener noreferrer">HM Treasury · spending by sector</a><a href="#/money">Existing illustrative £100 money model →</a></div>'
 +'</section>';
}
