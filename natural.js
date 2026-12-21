import { icon } from './icons.js';

/** Primary-source civic guide. Facts and questions are deliberately separate. */
const REVIEWED = '21 December 2026';
const sources = {
  networks: { publisher: 'Ofgem', title: 'Why energy networks need regulation', url: 'https://www.ofgem.gov.uk/publications/case-study-uk-price-controls-net-zero-energy-networks' },
  prices: { publisher: 'Ofgem', title: 'Energy network price controls', url: 'https://www.ofgem.gov.uk/energy-regulation/how-we-regulate/energy-network-price-controls' },
  energyRoles: { publisher: 'Ofgem', title: 'The regulator’s role and duties', url: 'https://www.ofgem.gov.uk/about-us' },
  energyRemedies: { publisher: 'Ofgem', title: 'Fines and redress payments', url: 'https://www.ofgem.gov.uk/energy-regulation/how-we-regulate/compliance-and-enforcement/fines-and-redress-payments' },
  neso: { publisher: 'National Grid', title: 'Who does what in the electricity system?', url: 'https://www.nationalgrid.com/stories/energy-explained/who-does-what-great-britains-electricity-system' },
  nesoOwnership: { publisher: 'NESO', title: 'Ownership, independence and funding', url: 'https://www.neso.energy/about/operational-information/regulatory-finance' },
  gasSafety: { publisher: 'Health and Safety Executive', title: 'Gas network safety responsibilities', url: 'https://www.hse.gov.uk/gas/supply/legislation.htm' },
  water: { publisher: 'Ofwat', title: 'The water sector and its history', url: 'https://www.ofwat.gov.uk/regulated-companies/ofwat-industry-overview/' },
  waterPrices: { publisher: 'Ofwat', title: 'How water price reviews work', url: 'https://www.ofwat.gov.uk/regulated-companies/price-review/' },
  waterRegulation: { publisher: 'Drinking Water Inspectorate', title: 'Which body regulates which water issue?', url: 'https://www.dwi.gov.uk/what-we-do/contact-us/' },
  welshWater: { publisher: 'Dŵr Cymru Welsh Water', title: 'Glas Cymru’s ownership model', url: 'https://corporate.dwrcymru.com/en/about-us/company-structure/glas-cymru' },
  scottishWater: { publisher: 'Scottish Government', title: 'How water services in Scotland work', url: 'https://www.gov.scot/publications/water-services-investing-paying-2027/pages/2/' },
  niWater: { publisher: 'Northern Ireland Water', title: 'Government ownership and governance', url: 'https://www.niwater.com/about-us/about/who-we-are' },
  niWaterGovernment: { publisher: 'Department for Infrastructure', title: 'Water policy and shareholder responsibilities', url: 'https://www.infrastructure-ni.gov.uk/articles/about-water-policy-and-shareholder-division' },
  rail: { publisher: 'Office of Rail and Road', title: 'Monitoring the rail network', url: 'https://www.orr.gov.uk/rail/rail-monitoring' },
  railFunding: { publisher: 'Network Rail', title: 'How Network Rail works and is funded', url: 'https://www.networkrail.co.uk/who-we-are/how-we-work/' },
  railSafety: { publisher: 'Office of Rail and Road', title: 'Economic and safety regulation', url: 'https://www.orr.gov.uk/about/what-we-do/our-functions' },
  railHistory: { publisher: 'UK Parliament', title: 'Network Rail’s 2014 public-sector classification', url: 'https://publications.parliament.uk/pa/cm201415/cmhansrd/cm140901/wmstext/140901m0001.htm' },
  railReform: { publisher: 'Department for Transport', title: 'Railways Bill: proposed GBR funding arrangements', url: 'https://www.gov.uk/government/publications/railways-bill/railways-bill-how-the-government-plans-to-fund-gbr' },
  fibre: { publisher: 'Ofcom', title: 'Rules for fibre networks, April 2026–March 2031', url: 'https://www.ofcom.org.uk/phones-and-broadband/telecoms-infrastructure/new-ofcoms-final-push-towards-full-fibre-finish-line-to-help-bolster-uk-productivity' },
  openreach: { publisher: 'Openreach', title: 'Ownership and company structure', url: 'https://www.openreach.com/about/our-company' },
  separation: { publisher: 'Ofcom', title: 'Monitoring Openreach’s independence', url: 'https://www.ofcom.org.uk/phones-and-broadband/telecoms-infrastructure/monitoring-openreachs-independence?language=en' },
  ofcom: { publisher: 'Ofcom', title: 'Independence and accountability', url: 'https://www.ofcom.org.uk/about-ofcom/structure-and-leadership/how-is-ofcom-funded?language=en' },
  broadbandRemedies: { publisher: 'Ofcom', title: 'Complaints and independent dispute resolution', url: 'https://www.ofcom.org.uk/phones-and-broadband/service-quality/adr-schemes?language=en' },
};

export const SECTORS = [
  {
    id: 'electricity', title: 'Electricity networks', shortTitle: 'Electricity', icon: 'energy', topic: 'energy',
    scope: 'Great Britain · transmission and distribution', model: 'Regulated private networks',
    summary: 'The wires and substations that connect us. Changing your electricity supplier does not change the local network serving your home.',
    boundary: 'The focus is the physical network. Generation, retail supply and the operation of the whole electricity system have different roles.',
    operator: 'Transmission owners maintain the high-voltage network; distribution network operators maintain local networks. These regulated networks are privately owned. NESO balances the wider system and plans across it, but does not own the wires.',
    operatorSources: [sources.networks, sources.neso],
    regulator: 'Ofgem sets network revenue controls and performance expectations and enforces licence obligations. It regulates how network companies recover costs and invest.',
    regulatorSources: [sources.prices, sources.energyRoles],
    funding: 'Network costs reach consumers through energy bills. Ofgem’s price controls govern allowed revenue and the investment and outputs expected in return. A network allowance is different from a retailer’s price cap.',
    fundingSources: [sources.prices],
    accountability: 'Ask the network operator about maintenance and delivery; Ofgem about the allowance, standards and enforcement; and government about policy choices. For whole-system balancing and planning, identify NESO’s separate responsibilities.',
    consequences: 'Where a licence or regulatory breach is established, Ofgem can impose penalties or require redress. Identify the actual decision, who pays and what changes for affected people.',
    consequenceSources: [sources.energyRemedies],
    history: 'A useful recent distinction: the former National Grid electricity system operator became publicly owned NESO in October 2024. That transfer did not turn the transmission and distribution networks into publicly owned assets.',
    historySources: [sources.nesoOwnership, sources.neso],
    question: 'What public benefit should a network be required to demonstrate before consumers fund its next investment plan?',
    prompts: ['Which service standard should matter most: reliability, affordability, connection speed or future capacity?', 'How should today’s users and future users share the cost of long-lived infrastructure?', 'What should follow when a funded improvement is not delivered?'],
    ideaId: 'energy-public-benefit', ideaLabel: 'Consider the public-benefit statement',
  },
  {
    id: 'gas', title: 'Gas networks', shortTitle: 'Gas', icon: 'energy', topic: 'energy',
    scope: 'Great Britain · transmission and distribution', model: 'Regulated private networks',
    summary: 'A shared system of transmission and local pipes. Your gas supplier and the company responsible for those pipes do different jobs.',
    boundary: 'The network transports gas. Producing, trading and selling gas are separate activities; the physical pipes are the monopoly focus here.',
    operator: 'Licensed transmission and distribution companies run the gas networks. Ofgem describes these networks as privately owned monopolies: households do not choose their local network by switching supplier.',
    operatorSources: [sources.networks],
    regulator: 'Ofgem regulates network revenues and licence duties. HSE enforces the health and safety rules for gas supply management, transport and storage, including network safety arrangements and pipeline integrity.',
    regulatorSources: [sources.prices, sources.gasSafety],
    funding: 'Network costs are recovered through the energy system and consumer bills. The gas transmission and distribution price-control period runs from April 2026 to March 2031.',
    fundingSources: [sources.prices],
    accountability: 'Separate the operator’s service and safety decisions from Ofgem’s economic decisions and HSE’s safety oversight. Then ask government to explain the policy framework for the network’s future.',
    consequences: 'Ofgem can require penalties or redress for breaches within its remit. Safety duties and their enforcement sit within a separate legal framework; an economic performance judgement does not answer every safety question.',
    consequenceSources: [sources.energyRemedies, sources.gasSafety],
    history: 'The network model developed following the privatisation of the gas industry. Today’s regulated network companies operate separately from competing energy suppliers. This guide follows those responsibilities rather than presenting one company as the entire gas industry.',
    historySources: [sources.networks, sources.energyRoles],
    question: 'If fewer people use gas in future, how should the remaining network costs and obligations be shared?',
    prompts: ['Which investments are needed for present safety, and which depend on an uncertain future?', 'Who should bear the risk if a long-term investment is no longer needed?', 'How can people who have fewer heating alternatives be represented in decisions?'],
    ideaId: 'energy-public-benefit', ideaLabel: 'Consider the public-benefit statement',
  },
  {
    id: 'water', title: 'Water and wastewater', shortTitle: 'Water', icon: 'water', topic: 'water',
    scope: 'UK · ownership and regulation differ by nation', model: 'Several ownership models',
    summary: 'Local pipes and treatment systems, with limited household choice. Ownership, financing and oversight differ across the UK.',
    boundary: 'A national label can hide important differences. Start with the water and wastewater company serving the place concerned and the nation’s regulatory arrangements.',
    operator: 'England and Wales use appointed regional companies. Dŵr Cymru Welsh Water is owned by Glas Cymru, a private company without shareholders. Scottish Water is a public corporation. Northern Ireland Water is government-owned, with the Department for Infrastructure as shareholder.',
    operatorSources: [sources.water, sources.welshWater, sources.scottishWater, sources.niWater],
    regulator: 'In England and Wales, Ofwat handles economic regulation, the Drinking Water Inspectorate handles drinking-water quality, and the Environment Agency or Natural Resources Wales handles environmental regulation. Scotland and Northern Ireland have their own arrangements.',
    regulatorSources: [sources.waterRegulation, sources.scottishWater, sources.niWaterGovernment],
    funding: 'In England and Wales, price reviews set limits on customer revenue alongside investment and service requirements. Ownership affects financing: Welsh Water uses bonds and retained surpluses; Scottish Water uses customer charges and Scottish Government borrowing.',
    fundingSources: [sources.waterPrices, sources.welshWater, sources.scottishWater],
    accountability: 'First identify the issue: service, drinking-water quality, environmental damage or financing. Match it to the operator and the regulator with the relevant responsibility. Public ownership adds a shareholder relationship with government; it does not remove the need to examine delivery.',
    consequences: 'For a particular failure, look for the regulator’s findings and the remedy ordered, and check whether affected customers or the environment benefit. Different regulators have different remits: a bill decision and a pollution investigation answer different questions.',
    consequenceSources: [sources.waterRegulation, sources.waterPrices],
    history: 'The ten public regional water and sewerage authorities in England and Wales were privatised in 1989. Welsh Water moved into the Glas Cymru model in 2001. These are specific histories, not a description of every UK water provider.',
    historySources: [sources.water, sources.welshWater],
    question: 'What should customers be able to see about investment, debt, service and environmental performance before bills rise?',
    prompts: ['How should spending on infrastructure, financing and distributions be made comparable?', 'What say should customers have in investment priorities?', 'How should responsibility be shared when an operator, regulator and government made different parts of a decision?'],
    ideaId: 'water-reinvestment', ideaLabel: 'Consider the reinvestment statement',
  },
  {
    id: 'rail', title: 'Rail infrastructure', shortTitle: 'Rail', icon: 'transport', topic: 'transport',
    scope: 'Great Britain · principally the Network Rail network', model: 'Public network, regulated duties',
    summary: 'Track, signals, bridges and stations form a shared system. Infrastructure responsibilities are distinct from running a passenger service.',
    boundary: 'This page focuses on the Network Rail infrastructure network. Other networks and train services have their own arrangements; the whole transport sector is not one monopoly.',
    operator: 'Network Rail owns and operates the main GB rail infrastructure network and is a public-sector arm’s-length body. Train operators use the network; they are distinct from its infrastructure owner.',
    operatorSources: [sources.rail, sources.railFunding],
    regulator: 'The Office of Rail and Road monitors Network Rail’s licence obligations, delivery and efficiency. It also regulates health and safety across the rail industry and has economic functions for other rail networks.',
    regulatorSources: [sources.rail, sources.railSafety],
    funding: 'Network Rail receives government grants, charges from train operators using its track and commercial income. Government funding decisions and ORR’s regulatory settlement shape what the network is expected to deliver.',
    fundingSources: [sources.railFunding],
    accountability: 'Identify whether a problem concerns infrastructure, train operation or the wider service specification. Network Rail, train operators, ORR and government have different responsibilities. Public money makes the funding decision part of the accountability trail.',
    consequences: 'ORR can investigate licence compliance and take enforcement action. Its safety work also includes inspections, notices and prosecutions. A specific disruption still needs evidence about its cause and the responsible duty holder.',
    consequenceSources: [sources.railSafety, sources.rail],
    history: 'Network Rail was classified as a central-government body in September 2014. A Department for Transport factsheet updated in October 2026 describes planned Great British Railways funding arrangements. This page keeps those proposals separate from the current Network Rail model.',
    historySources: [sources.railHistory, sources.railReform],
    question: 'How should the public compare the cost of a rail investment with the benefits and opportunities it creates?',
    prompts: ['Who chose the service outcome, and who was funded to deliver it?', 'How should passengers, taxpayers and places share the cost?', 'Which decisions could be made closer to the communities affected, and which need network-wide coordination?'],
    ideaId: 'democracy-closest-level', ideaLabel: 'Consider where decisions should sit',
  },
  {
    id: 'broadband', title: 'Broadband infrastructure', shortTitle: 'Broadband', icon: 'globe', topic: 'democracy',
    scope: 'UK · fixed networks and local bottlenecks', model: 'Competition varies by place',
    summary: 'Ducts, poles and access networks can create bottlenecks. Alternative fibre networks mean the degree of competition depends on location.',
    boundary: 'Broadband is not a blanket natural monopoly. Some places have competing physical networks; elsewhere a shared access network limits the practical alternatives.',
    operator: 'Openreach is a legally separate business within BT Group, while other companies also build and operate fixed networks. Retail internet providers may use the same underlying network, so a choice of brand is not always a choice of infrastructure.',
    operatorSources: [sources.openreach, sources.fibre],
    regulator: 'Ofcom’s 2026–2031 framework supports competing networks through access to Openreach ducts and poles. Regulation differs with local competitive conditions; it includes specific protections where network competition is unlikely.',
    regulatorSources: [sources.fibre],
    funding: 'Wholesale network charges form part of what retail providers pay to serve customers. Ofcom controls some Openreach wholesale prices and leaves others unregulated to support investment. Ask which network receives the money and what access competitors receive.',
    fundingSources: [sources.fibre],
    accountability: 'Start with the retail provider for a customer-service problem and identify the underlying network when infrastructure is involved. Ofcom oversees the rules and is accountable to Parliament while operating independently of government and industry.',
    consequences: 'Unresolved qualifying complaints can go to an independent dispute-resolution scheme. For wider market conduct, look to Ofcom’s regulatory and enforcement role. Those routes should not be confused with one another.',
    consequenceSources: [sources.broadbandRemedies, sources.ofcom],
    history: 'Openreach was created in 2006. Legal separation commitments were agreed in 2017 and implemented in 2018; Openreach remains within BT Group. The current regulatory framework aims to support the move from copper to competing full-fibre networks.',
    historySources: [sources.openreach, sources.separation, sources.fibre],
    question: 'Where physical network competition is weak, what service and access obligations should protect the public?',
    prompts: ['Is there a choice of infrastructure, or only of companies selling access to it?', 'When should shared access be preferred to building parallel networks?', 'How should people in costly-to-serve areas influence coverage and reliability decisions?'],
    ideaId: 'democracy-closest-level', ideaLabel: 'Consider where decisions should sit',
  },
];

const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sourceLinks = (items) => `<div class="publisher-list" aria-label="Sources">${items.map((s) => `<a class="publisher-link" href="${escape(s.url)}" target="_blank" rel="noopener noreferrer"><strong>${escape(s.publisher)}</strong><span>${escape(s.title)}</span>${icon('arrowUp')}</a>`).join('')}</div>`;
const navigation = (selected) => `<nav class="filter-row" aria-label="Choose a network"><a class="filter-chip ${selected === 'overview' ? 'active' : ''}" href="#/focus" ${selected === 'overview' ? 'aria-current="page"' : ''}>Overview</a>${SECTORS.map((s) => `<a class="filter-chip ${selected === s.id ? 'active' : ''}" href="#/focus/${s.id}" ${selected === s.id ? 'aria-current="page"' : ''}>${icon(s.icon)}${escape(s.shortTitle)}</a>`).join('')}</nav>`;

function renderOverview() {
  return `<div class="page-heading"><div><p class="eyebrow">OUR FOCUS · NATURAL MONOPOLIES</p><h1>Essential services.<br>Accountable power.</h1><p class="page-intro">Follow the networks we depend on. Understand who runs them, where the money goes and who answers when things go wrong.</p></div></div>
    ${navigation('overview')}
    <section class="feature-grid" aria-labelledby="network-focus-title"><div class="panel panel-muted"><p class="eyebrow">START WITH THE SHARED INFRASTRUCTURE</p><h2 id="network-focus-title">When there is no simple alternative.</h2><p>A natural monopoly can arise when one shared network serves people at lower total cost than competing copies. Pipes, wires and track often have these characteristics. The boundary matters: the network and the service sold over it can have different kinds of competition.</p>${sourceLinks([sources.networks, sources.fibre])}</div><div class="panel"><p class="eyebrow">THREE QUESTIONS TO KEEP ASKING</p><h2>Who has the responsibility?</h2><div class="step"><span class="step-number">01</span><div class="step-body"><strong>Who runs it?</strong><p>Find the asset owner, operator and service provider.</p></div></div><div class="step"><span class="step-number">02</span><div class="step-body"><strong>Who regulates it?</strong><p>Trace the standards, funding settlement and enforcement.</p></div></div><div class="step"><span class="step-number">03</span><div class="step-body"><strong>Who answers publicly?</strong><p>Ask for an explanation, a remedy and evidence of change.</p></div></div></div></section>
    <section aria-labelledby="sector-title"><div class="section-head"><div><p class="eyebrow">LOOK BENEATH THE SERVICE</p><h2 class="section-heading" id="sector-title">Five systems. Different arrangements.</h2><p class="section-subtitle">Choose a network to follow its ownership, funding and accountability.</p></div></div><div class="cards-grid">${SECTORS.map((s) => `<article class="idea-card"><div class="card-top"><span class="topic-badge ${escape(s.topic)}">${icon(s.icon)}${escape(s.shortTitle)}</span></div><p class="card-label">${escape(s.model)}</p><h3 class="idea-title"><a href="#/focus/${s.id}">${escape(s.title)}</a></h3><p class="idea-summary">${escape(s.summary)}</p><div class="card-footer"><span class="card-label">${escape(s.scope.split(' · ')[0])}</span><a class="read-link" href="#/focus/${s.id}" aria-label="Explore ${escape(s.title)}">Follow the responsibility ${icon('arrow')}</a></div></article>`).join('')}</div></section>
    <section class="feature-grid"><div class="panel"><p class="eyebrow">FOLLOW THE MONEY</p><h2>What are we paying for?</h2><p>Bills, taxes, borrowing and investment all shape a service. Start by identifying who receives money, what they commit to deliver and who carries the risk.</p><a class="text-link" href="#/money">Explore money and resources ${icon('arrow')}</a></div><div class="panel"><p class="eyebrow">MOVE FROM A QUESTION TO A POSITION</p><h2>What should accountability look like?</h2><p>Read the evidence, make a clear proposition and consider the strongest counterpoint. TriMarc helps you describe the scope and limits of your own belief.</p><a class="text-link" href="#/idea/energy-public-benefit">Consider a public-benefit statement ${icon('arrow')}</a></div></section>
    <p class="legal-note">Primary sources reviewed ${REVIEWED}. This is a civic guide to systems and responsibilities. It contains no live incident feed, company performance ranking or public voting results.</p>`;
}

function factSection(title, text, refs) {
  return `<section class="panel"><h2>${escape(title)}</h2><p>${escape(text)}</p>${sourceLinks(refs)}</section>`;
}

/** Render only known sector data; unknown paths return the overview. */
export function renderFocusPage(selectedId = 'overview') {
  const sector = SECTORS.find((entry) => entry.id === selectedId);
  if (!sector) return renderOverview();
  return `<a class="back-link" href="#/focus">${icon('back')} All essential networks</a><div class="page-heading"><div><p class="eyebrow">NATURAL MONOPOLIES · ${escape(sector.scope)}</p><h1>${escape(sector.title)}</h1><p class="page-intro">${escape(sector.summary)}</p></div></div>${navigation(sector.id)}
    <div class="section-head"><p class="note">${icon('info')}<span>${escape(sector.boundary)}</span></p></div>
    <div class="detail-layout"><article class="detail-main stack">
      ${factSection('Who runs it?', sector.operator, sector.operatorSources)}
      ${factSection('Who regulates it?', sector.regulator, sector.regulatorSources)}
      ${factSection('Where does the money come from?', sector.funding, sector.fundingSources)}
      <section class="panel"><p class="eyebrow">ACCOUNTABILITY QUESTIONS</p><h2>Who answers publicly?</h2><p>${escape(sector.accountability)}</p><hr class="separator"><h3>When something goes wrong</h3><p>${escape(sector.consequences)}</p>${sourceLinks(sector.consequenceSources)}</section>
      ${factSection('How did this arrangement develop?', sector.history, sector.historySources)}
    </article><aside class="detail-aside"><section class="panel panel-muted"><p class="eyebrow">A QUESTION TO DEVELOP</p><h2>${escape(sector.question)}</h2><p>These are discussion prompts, separate from the factual guide.</p><ul class="question-list">${sector.prompts.map((p) => `<li>${escape(p)}</li>`).join('')}</ul><a class="btn btn-primary" href="#/idea/${sector.ideaId}">${escape(sector.ideaLabel)}${icon('arrow')}</a></section><section class="panel"><p class="eyebrow">KEEP FOLLOWING THE THREAD</p><h2>Power, money and your voice.</h2><p>A useful explanation connects the operational decision to its funding, oversight and consequences.</p><div class="stack"><a class="text-link" href="#/money">Money and resources ${icon('arrow')}</a><a class="text-link" href="#/power">Who holds power? ${icon('arrow')}</a><a class="text-link" href="#/trimarc">Make your own position clear ${icon('arrow')}</a></div></section><p class="legal-note">Sources reviewed ${REVIEWED}. Corporate structures and legislation can change; follow the linked source for its latest statement.</p></aside></div>`;
}
