// A stable ten-pillar hierarchy. Systems can be expanded without renumbering pillars.
// The role maps are conceptual teaching diagrams, not substitutes for current legal powers.
export const SYSTEMS = Object.freeze({
 water:[['supply','Water supply'],['sewerage','Wastewater & sewerage'],['catchments','Catchments & environment']],
 energy:[['electricity','Electricity', [['generation','Generation'],['networks','Transmission & distribution'],['retail','Retail supply']]],['gas','Gas'],['heat','Heat networks']],
 food:[['production','Agriculture & production'],['processing','Food processing'],['retail','Grocery retail']],
 housing:[['construction','Construction & development'],['housing-finance','Housing finance'],['rental','Renting & social housing']],
 transport:[['roads','Roads & highways'],['rail','Rail infrastructure & services'],['buses','Buses & local transport'],['freight','Freight & logistics']],
 communication:[['broadband','Fixed broadband', [['access','Network infrastructure'],['retail','Retail providers']]],['mobile','Mobile networks'],['digital','Digital platforms']],
 education:[['education','Education'],['research','Research & knowledge'],['information','Information & media']],
 'health-wealth':[
 ['health','Health',[['healthcare','Healthcare'],['prevention','Prevention & public health'],['social-care','Social care'],['mental-health','Mental wellbeing']]],
 ['wealth','Wealth',[
  ['banking','Banking & Finance',[
   ['banking-retail','Retail banking'],['payments','Payments & infrastructure'],['credit','Lending & credit'],['markets','Capital markets'],['pensions','Pensions & long-term saving']
  ]],
  ['income','Income & employment'],['savings','Savings & investment'],['security','Financial security']
 ]]
 ],
 justice:[['policing','Public safety'],['courts','Courts & legal system'],['rights','Rights & accountability']],
 community:[['organisations','Community organisations'],['participation','Civic participation'],['culture','Culture & belonging']]
});
export const SYSTEM_LINKS = Object.freeze([
 {from:'health-wealth/wealth/banking/credit',to:'housing/housing-finance',label:'Mortgages finance housing; borrowers face lending terms and housing risk.'},
 {from:'health-wealth/wealth/banking/payments',to:'communication/broadband',label:'Payments rely on connectivity and secure digital services.'},
 {from:'health-wealth/wealth/banking/markets',to:'energy/electricity/networks',label:'Investment and capital markets help finance energy networks.'},
 {from:'health-wealth/health/healthcare',to:'education/education',label:'Education and workforce training support healthcare.'},
 {from:'food/retail',to:'transport/freight',label:'Food distribution relies on freight and logistics.'},
 {from:'housing/construction',to:'water/supply',label:'Housing development depends on water capacity.'}
]);
// Traces are schematic and deliberately use distinct relationships.
export const ACCOUNTABILITY = Object.freeze({
 water:{scope:'England and Wales; regional appointments',nodes:[
 ['citizens','Customers & voters','Pay bills, complain and elect representatives'],
 ['policy','Parliament & governments','Set laws and policy; relevant powers vary'],
 ['regulator','Ofwat and environmental regulators','Economic and environmental oversight have distinct powers'],
 ['providers','Appointed water companies','Regional operation, investment and service delivery']
 ],links:[['policy','regulator','authority'],['regulator','providers','authority'],['citizens','providers','money'],['providers','citizens','accountability']]},
 energy:{scope:'Great Britain; electricity and gas (simplified)',nodes:[
 ['citizens','Customers & voters','Pay bills and seek redress'],
 ['policy','Parliament & government','Legislation and energy policy'],
 ['regulator','Ofgem','Regulates licensed energy activities'],
 ['providers','Generators, networks & retail suppliers','Different organisations and business models']
 ],links:[['policy','regulator','authority'],['regulator','providers','authority'],['citizens','providers','money'],['providers','citizens','accountability']]},
 food:{scope:'UK; rules and supply chains vary by nation',nodes:[
 ['citizens','Consumers & voters','Purchasing choices and democratic influence'],
 ['policy','Governments & legislators','Food, farming and trade policy'],
 ['regulator','Food standards & competition authorities','Safety and competition have different roles'],
 ['providers','Farmers, processors & retailers','Grow, transform and sell food']
 ],links:[['policy','regulator','authority'],['regulator','providers','authority'],['citizens','providers','money'],['providers','citizens','accountability']]},
 housing:{scope:'UK; planning and tenancy rules vary',nodes:[
 ['citizens','Residents & voters','Rent, mortgage payments and democratic participation'],
 ['policy','Government & local planning authorities','Legislation, local plans and permissions'],
 ['regulator','Housing, building & financial regulators','Distinct remits by tenure and activity'],
 ['providers','Developers, landlords & housing providers','Build, own, let and maintain homes']
 ],links:[['policy','regulator','authority'],['regulator','providers','authority'],['citizens','providers','money'],['providers','citizens','accountability']]},
 transport:{scope:'UK; modal and regional arrangements differ',nodes:[
 ['citizens','Passengers, businesses & voters','Fares, taxes and scrutiny'],
 ['policy','National & local transport authorities','Policy, funding and commissioning'],
 ['regulator','Safety and economic regulators','Powers differ for roads, rail and other modes'],
 ['providers','Operators & infrastructure bodies','Provide routes, vehicles and networks']
 ],links:[['policy','regulator','authority'],['regulator','providers','authority'],['citizens','providers','money'],['providers','citizens','accountability']]},
 communication:{scope:'UK; networks and platforms are distinct',nodes:[
 ['citizens','Users & voters','Subscriptions, complaints and public scrutiny'],
 ['policy','Parliament & government','Communications law and policy'],
 ['regulator','Ofcom and relevant authorities','Different communications, competition and safety functions'],
 ['providers','Network owners, retailers & platforms','Wholesale infrastructure differs from retail services']
 ],links:[['policy','regulator','authority'],['regulator','providers','authority'],['citizens','providers','money'],['providers','citizens','accountability']]},
 education:{scope:'UK; education responsibilities are devolved',nodes:[
 ['citizens','Learners, families & voters','Participation, representation and taxes'],
 ['policy','Education departments and elected bodies','Set statutory requirements and funding'],
 ['regulator','Inspection and qualification bodies','Oversight varies by nation and provider'],
 ['providers','Schools, colleges, universities & publishers','Different public and commercial roles']
 ],links:[['policy','regulator','authority'],['regulator','providers','authority'],['citizens','providers','money'],['providers','citizens','accountability']]},
 'health-wealth':{scope:'UK; health provision and financial regulation have separate branches',nodes:[
 ['citizens','Patients, customers & voters','Rights, payments, contributions and democratic scrutiny'],
 ['policy','Parliament, governments & HM Treasury','Health policy, financial policy and legislation'],
 ['regulator','Health oversight / PRA / FCA / PSR','Distinct statutory duties, not a single regulator'],
 ['providers','Health services, banks & financial providers','Separate provision and ownership structures']
 ],links:[['policy','regulator','authority'],['regulator','providers','authority'],['citizens','providers','money'],['providers','citizens','accountability']]},
 justice:{scope:'UK; justice systems and devolved jurisdictions vary',nodes:[
 ['citizens','People & communities','Rights, participation and access to redress'],
 ['policy','Legislatures and governments','Law, statutory authority and budgets'],
 ['regulator','Courts, oversight and watchdogs','Judicial independence is distinct from political control'],
 ['providers','Public safety and justice institutions','Exercise defined legal functions']
 ],links:[['policy','providers','authority'],['citizens','providers','money'],['providers','citizens','accountability']]},
 community:{scope:'UK; local, voluntary and civic provision',nodes:[
 ['citizens','Members, residents & voters','Volunteering, donations and civic participation'],
 ['policy','Councils & public authorities','Funding, regulation and local powers'],
 ['regulator','Charity regulators where applicable','Oversight depends on legal status'],
 ['providers','Associations, charities and local groups','Community action is often member-led']
 ],links:[['policy','regulator','authority'],['regulator','providers','authority'],['citizens','providers','money'],['providers','citizens','accountability']]}
});
export const BANKING_ACCOUNTABILITY=Object.freeze({
 scope:'United Kingdom · simplified financial-services oversight',
 nodes:[
 ['people','Customers, savers & borrowers','Deposits, transactions, borrowing and complaints'],
 ['policy','Parliament & HM Treasury','Legislation and financial-services policy'],
 ['central','Bank of England / PRA','Monetary stability and prudential regulation; PRA is part of the Bank'],
 ['conduct','FCA / Payment Systems Regulator','Conduct, consumer protection and payment-system remits'],
 ['firms','Banks, building societies & payment firms','Offer services and make operational decisions'],
 ['redress','Financial Ombudsman Service / FSCS','Different complaints and compensation routes, subject to eligibility']
 ],
 links:[
 ['policy','central','authority'],['policy','conduct','authority'],['central','firms','authority'],['conduct','firms','authority'],
 ['people','firms','money'],['firms','people','money'],
 ['people','redress','accountability'],['redress','firms','accountability']
 ]
});
export function resolveSystem(identifier='') {
 const parts=String(identifier).split('/').filter(Boolean);
 const pillar=parts.shift();
 if(!SYSTEMS[pillar])return null;
 let collection=SYSTEMS[pillar], ancestors=[], target=null;
 for(const segment of parts){
  target=collection.find(n=>n[0]===segment);
  if(!target)return null;
  ancestors.push({id:target[0],label:target[1]});
  collection=target[2]||[];
 }
 return {pillar,ancestors,node:target,children:collection,fullPath:[pillar,...parts].join('/')};
}
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const linkFor=path=>'#/systems/'+encodeURIComponent(path);
export function renderAccountability(id,filter='all'){
 const graph=id==='health-wealth/wealth/banking'?BANKING_ACCOUNTABILITY:ACCOUNTABILITY[id.split('/')[0]];
 if(!graph)return '';
 const modes=[['all','All relationships'],['authority','Authority'],['money','Money'],['accountability','Accountability']];
 const relationLabel={authority:'Sets rules / oversees',money:'Funding / payments',accountability:'Challenges / redress'};
 const selected=modes.some(x=>x[0]===filter)?filter:'all';
 const edges=graph.links.filter(l=>selected==='all'||l[2]===selected);
 const names=Object.fromEntries(graph.nodes.map(n=>[n[0],n[1]]));
 return `<section class="ov-accountability" aria-label="Line of power and accountability"><div class="ov-section-title"><div><p class="eyebrow">POWER · MONEY · ACCOUNTABILITY</p><h2>Who answers to whom?</h2><p>${safe(graph.scope)}. A simplified, selectable relationship map: not a single legal chain.</p></div></div>
 <div class="ov-flow-tabs" role="group" aria-label="Select relationship type">${modes.map(([key,label])=>`<button data-action="account-mode" data-id="${key}" aria-pressed="${selected===key}" class="${selected===key?'active':''}">${safe(label)}</button>`).join('')}</div>
 <div class="ov-flow-nodes">${graph.nodes.map(([key,label,description])=>`<div class="ov-flow-node"><strong>${safe(label)}</strong><span>${safe(description)}</span></div>`).join('')}</div>
 <div class="ov-flow-edges" aria-label="Directed relationships">${edges.map(([from,to,type])=>`<div class="ov-flow-edge ov-edge-${type}"><span class="ov-flow-line" aria-hidden="true"></span><strong>${safe(names[from])}</strong><span aria-hidden="true">→</span><strong>${safe(names[to])}</strong><small>${safe(relationLabel[type])}</small></div>`).join('')}</div>
 <p class="ov-flow-disclaimer">The direction of each arrow describes the labelled relationship, not universal institutional superiority. Some regulatory, ownership and redress relationships are more complex than shown.</p></section>`;
}
export function renderSystemPage(identifier,allPillars,filter='all'){
 const path=resolveSystem(identifier);if(!path)return '<section class="empty-state"><h1>System not found</h1><a href="#/pillars">Return to the ten pillars</a></section>';
 const p=allPillars.find(v=>v.id===path.pillar);if(!p)return '';
 const n=String(allPillars.indexOf(p)+1).padStart(2,'0');
 const bcrumb=[`<a href="#/pillars">Ten pillars</a>`,`<a href="#/pillars/${safe(p.id)}">${safe(n)} · ${safe(p.title)}</a>`,...path.ancestors.map((a,i)=>i===path.ancestors.length-1?`<span aria-current="page">${safe(a.label)}</span>`:`<a href="${linkFor([path.pillar,...path.ancestors.slice(0,i+1).map(q=>q.id)].join('/'))}">${safe(a.label)}</a>`)].join('<span class="ov-crumb-divider" aria-hidden="true">›</span>');
 const name=path.node?.[1]||p.title;
 const isBanking=identifier==='health-wealth/wealth/banking';
 const descendants=path.children.map(child=>`<a class="ov-system-card" href="${linkFor(path.fullPath+'/'+child[0])}"><h3>${safe(child[1])}</h3><span>Explore this system →</span></a>`).join('');
 const related=SYSTEM_LINKS.filter(l=>l.from===identifier||l.to===identifier||isBanking&&l.from.startsWith(identifier+'/'));
 const reference={ 'housing/housing-finance':'Housing finance','communication/broadband':'Broadband','energy/electricity/networks':'Electricity networks','transport/freight':'Freight' };
 const relatedHTML=related.map(l=>{const dest=l.from===identifier||isBanking&&l.from.startsWith(identifier+'/')?l.to:l.from;const resolved=resolveSystem(dest);return `<a class="ov-related-card" href="${linkFor(dest)}"><strong>${safe(reference[dest]||resolved?.node?.[1]||dest)}</strong><span>${safe(l.label)}</span><small>Explore connection →</small></a>`;}).join('');
 const intro=isBanking?'Banking, lending, payments, investment and pensions sit under Wealth. Their consequences extend across other pillars; they are not a separate eleventh pillar.':path.node?'Explore who provides the service, who holds power and how the system connects to other needs.':'Choose a system below to explore its providers, institutions and relationships.';
 return `<nav class="ov-breadcrumb" aria-label="Breadcrumb">${bcrumb}</nav><div class="ov-system-header"><span class="ov-system-icon" aria-hidden="true">${p.icon}</span><p class="eyebrow">PILLAR ${n} · ${safe(p.title)}</p><h1>${safe(name)}</h1><p class="page-intro">${safe(intro)}</p></div>
 ${path.children.length?`<section class="ov-system-children"><h2>${path.node?'Explore within '+safe(name):'Systems within this pillar'}</h2><div class="ov-system-grid">${descendants}</div></section>`:''}
 ${renderAccountability(isBanking?identifier:path.pillar,filter)}
 ${related.length?`<section class="ov-system-related"><h2>Connected across the pillars</h2><div class="ov-system-grid">${relatedHTML}</div><p>Each subject has a primary home; cross-links reveal connections without duplicating records.</p></section>`:''}
 <div class="ov-system-footer"><a class="btn btn-secondary" href="#/power">Explore provider accounts</a><a class="btn btn-quiet" href="#/visual-key">Learn the visual language</a></div>`;
}
