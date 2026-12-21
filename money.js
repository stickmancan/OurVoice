/**
 * An explicitly hypothetical, conserved £100 funding model.
 * Values are editorial teaching assumptions, NOT UK account or forecast data.
 * The shared node is conceptual; it is not the Consolidated Fund.
 * Every ribbon uses the same pixels-per-pound scale at every stage.
 */
export const MONEY_UNIT_HEIGHT = 4;
export const MONEY_MODEL_TOTAL = 100;

const sources = [
  { id: 'income-tax', title: 'Income tax', value: 26, colour: '#35685e', type: 'receipt', explanation: 'An illustrative £26 of the model comes from income tax. This is a chosen teaching value, not a current tax-receipts estimate.' },
  { id: 'national-insurance', title: 'National Insurance', value: 15, colour: '#4a7c70', type: 'receipt', explanation: 'An illustrative £15 comes from National Insurance. Real National Insurance receipts have separate arrangements, including the National Insurance Fund; this diagram deliberately combines funding conceptually.' },
  { id: 'vat', title: 'VAT', value: 16, colour: '#6b9281', type: 'receipt', explanation: 'An illustrative £16 comes from VAT. The ribbon joins shared funding; it does not trace VAT to any particular service.' },
  { id: 'corporation-tax', title: 'Corporation tax', value: 9, colour: '#879d79', type: 'receipt', explanation: 'An illustrative £9 comes from corporation tax. All source amounts are assumptions selected to make this £100 scenario add up.' },
  { id: 'other-receipts', title: 'Other receipts', value: 22, colour: '#9c9b8d', type: 'receipt', explanation: 'An illustrative £22 groups other taxes and receipts. It is intentionally broad. Real local revenues, such as council tax, do not all travel through a single central government fund.' },
  { id: 'borrowing', title: 'Borrowing', value: 12, colour: '#b17b4a', type: 'financing', explanation: 'An illustrative £12 is financed by borrowing. Borrowing is a financing source, not tax income, and creates obligations that this one-period diagram does not fully model.' },
];

const priorities = [
  { id: 'health', title: 'Health', value: 22, administration: 1.5, colour: '#356f66', explanation: 'This scenario assigns £22 to health: £20.5 to programmes and payments and £1.5 to administration. Both the total and the split are invented model assumptions.' },
  { id: 'social-protection', title: 'Social protection & pensions', value: 28, administration: 0.8, colour: '#537e70', explanation: 'This scenario assigns £28 to social protection and pensions, including an illustrative £0.8 for administration. Benefit and pension payments belong in the programmes-and-payments branch.' },
  { id: 'education', title: 'Education', value: 11, administration: 0.7, colour: '#789774', explanation: 'This scenario assigns £11 to education, with £0.7 labelled administration. Teaching and other service delivery costs remain within programmes; staff costs are not automatically administration.' },
  { id: 'debt-interest', title: 'Debt interest', value: 8, administration: 0, colour: '#9b6c61', explanation: 'This scenario includes £8 of debt interest as a financing cost. It is a payment, not a frontline service. Principal repayments and the full stock of debt are outside this simplified model.' },
  { id: 'defence', title: 'Defence', value: 5, administration: 0.5, colour: '#928862', explanation: 'This scenario assigns £5 to defence: £4.5 to programmes and payments and £0.5 to administration. No official departmental budget is being represented.' },
  { id: 'transport', title: 'Transport', value: 4, administration: 0.3, colour: '#77838b', explanation: 'This scenario assigns £4 to transport, including an illustrative £0.3 for administration. Actual responsibilities and funding vary across services and places.' },
  { id: 'local-other', title: 'Local / other spending', value: 22, administration: 3.2, colour: '#9a9b86', explanation: 'This scenario groups £22 of other spending, with £3.2 assigned to administration. It is a residual model category, not an official government function or a complete local-government budget.' },
];

const round = value => Math.round(value * 1e9) / 1e9;
const administrationTotal = round(priorities.reduce((sum, node) => sum + node.administration, 0));

export const MONEY_NODES = [
  ...sources.map(node => ({ ...node, stage: 0 })),
  { id: 'shared-funding', title: 'Shared public funding', value: 100, colour: '#2e4540', stage: 1, type: 'pool', explanation: 'This is a conceptual £100 pool combining the sources in this example. It is not a bank account, the Consolidated Fund, or a diagram of actual legal transfers. Real national, devolved and local funding routes differ.' },
  ...priorities.map(node => ({ ...node, stage: 2, type: 'priority' })),
  { id: 'programmes', title: 'Programmes & payments', value: round(100 - administrationTotal), colour: '#46776b', stage: 3, type: 'purpose', explanation: 'An illustrative £93 covers service delivery, other programmes and payments, including debt interest. It does not mean that £93 is spent exclusively on frontline services. These categories are defined only for this model.' },
  { id: 'administration', title: 'Administration', value: administrationTotal, colour: '#96938a', stage: 3, type: 'purpose', explanation: 'An illustrative £7 is allocated to administration across the spending areas. The figure and each split are invented, not an estimate of government overheads or waste. Administration can support necessary service delivery.' },
];

export const MONEY_LINKS = [
  ...sources.map(node => ({ source: node.id, target: 'shared-funding', value: node.value })),
  ...priorities.map(node => ({ source: 'shared-funding', target: node.id, value: node.value })),
  ...priorities.flatMap(node => [
    { source: node.id, target: 'programmes', value: round(node.value - node.administration) },
    ...(node.administration > 0 ? [{ source: node.id, target: 'administration', value: node.administration }] : []),
  ]),
];

export const MONEY_SOURCES = [
  { title: 'Consolidated Fund account 2025–26', publisher: 'HM Treasury', url: 'https://www.gov.uk/government/publications/consolidated-fund-account-2025-to-2026--2/consolidated-fund-account-2025-to-2026', description: 'Explains the actual fund, its receipts and its relationship with the National Loans Fund.' },
  { title: 'National Insurance contributions: an introduction', publisher: 'House of Commons Library', url: 'https://commonslibrary.parliament.uk/research-briefings/sn04517/', description: 'Explains why most National Insurance receipts use a separate fund.' },
  { title: 'What is local government?', publisher: 'Local Government Association', url: 'https://www.local.gov.uk/about/what-local-government', description: 'Sets out local responsibilities and sources of council funding.' },
];

/** Accounting and graph checks, also usable when replacing the teaching dataset. */
export function validateMoneyModel({ nodes = MONEY_NODES, links = MONEY_LINKS, total = MONEY_MODEL_TOTAL } = {}) {
  const errors = [];
  const byId = new Map(nodes.map(node => [node.id, node]));
  const close = (a, b) => Math.abs(a - b) < 1e-8;
  if (byId.size !== nodes.length) errors.push('Node IDs must be unique.');
  for (const node of nodes) {
    if (!Number.isFinite(node.value) || node.value <= 0) errors.push(`Invalid amount for ${node.id}.`);
    if (![0, 1, 2, 3].includes(node.stage)) errors.push(`Invalid stage for ${node.id}.`);
  }
  for (const link of links) {
    const start = byId.get(link.source);
    const end = byId.get(link.target);
    if (!start || !end) errors.push(`Unknown node in ${link.source} → ${link.target}.`);
    if (start && end && end.stage !== start.stage + 1) errors.push(`Link skips or reverses a stage: ${link.source} → ${link.target}.`);
    if (!Number.isFinite(link.value) || link.value <= 0) errors.push(`Invalid link amount: ${link.source} → ${link.target}.`);
  }
  const stageTotals = [0, 1, 2, 3].map(stage => round(nodes.filter(node => node.stage === stage).reduce((sum, node) => sum + node.value, 0)));
  stageTotals.forEach((value, stage) => { if (!close(value, total)) errors.push(`Stage ${stage + 1} totals ${value}, expected ${total}.`); });
  for (const node of nodes) {
    const incoming = round(links.filter(link => link.target === node.id).reduce((sum, link) => sum + link.value, 0));
    const outgoing = round(links.filter(link => link.source === node.id).reduce((sum, link) => sum + link.value, 0));
    if (node.stage > 0 && !close(incoming, node.value)) errors.push(`Incoming links do not balance for ${node.id}.`);
    if (node.stage < 3 && !close(outgoing, node.value)) errors.push(`Outgoing links do not balance for ${node.id}.`);
  }
  return { valid: errors.length === 0, errors, stageTotals, total };
}

const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const amount = value => `£${Number.isInteger(value) ? value : value.toFixed(1)}`;
const percent = value => `${Number.isInteger(value) ? value : value.toFixed(1)}%`;
const nodeHref = id => `#/money/${encodeURIComponent(id)}`;

function layout() {
  const positions = new Map();
  const x = [160, 350, 650, 920];
  // Spending labels have two lines. A 20px gap keeps even the £5/£4
  // neighbours apart without changing any ribbon's £-to-pixel scale.
  const gaps = [12, 0, 20, 36];
  for (const stage of [0, 1, 2, 3]) {
    const group = MONEY_NODES.filter(node => node.stage === stage);
    const height = group.reduce((sum, node) => sum + node.value * MONEY_UNIT_HEIGHT, 0) + gaps[stage] * (group.length - 1);
    let y = 90 + (460 - height) / 2;
    for (const node of group) {
      positions.set(node.id, { ...node, x: x[stage], y, height: node.value * MONEY_UNIT_HEIGHT, width: 12 });
      y += node.value * MONEY_UNIT_HEIGHT + gaps[stage];
    }
  }
  const outgoing = new Map();
  const incoming = new Map();
  const ribbons = MONEY_LINKS.map(link => {
    const source = positions.get(link.source);
    const target = positions.get(link.target);
    const height = link.value * MONEY_UNIT_HEIGHT;
    const sourceY = source.y + (outgoing.get(link.source) || 0);
    const targetY = target.y + (incoming.get(link.target) || 0);
    outgoing.set(link.source, round((outgoing.get(link.source) || 0) + height));
    incoming.set(link.target, round((incoming.get(link.target) || 0) + height));
    const sx = source.x + source.width;
    const tx = target.x;
    const curve = (tx - sx) * 0.46;
    const path = `M ${sx},${sourceY} C ${sx + curve},${sourceY} ${tx - curve},${targetY} ${tx},${targetY} L ${tx},${targetY + height} C ${tx - curve},${targetY + height} ${sx + curve},${sourceY + height} ${sx},${sourceY + height} Z`;
    return { ...link, sourceNode: source, targetNode: target, path, colour: source.stage === 1 ? target.colour : source.colour };
  });
  return { positions, ribbons };
}

function svgDiagram(selectedId) {
  const { positions, ribbons } = layout();
  const connected = new Set(selectedId ? [selectedId] : MONEY_NODES.map(node => node.id));
  for (const ribbon of ribbons) {
    if (ribbon.source === selectedId || ribbon.target === selectedId) {
      connected.add(ribbon.source);
      connected.add(ribbon.target);
    }
  }
  const headings = [
    [12, '01 · SOURCES', 'Taxes, receipts + borrowing'],
    [287, '02 · FUNDING', 'One conceptual pool'],
    [540, '03 · SPENDING', 'Broad areas of priority'],
    [887, '04 · PURPOSE', 'An illustrative split'],
  ].map(([x, title, subtitle]) => `<text class="money-svg-stage" x="${x}" y="28">${escape(title)}</text><text class="money-svg-subtitle" x="${x}" y="47">${escape(subtitle)}</text>`).join('');
  const paths = ribbons.map(ribbon => {
    const active = !selectedId || ribbon.source === selectedId || ribbon.target === selectedId;
    return `<path class="money-ribbon ${active ? 'money-ribbon-active' : 'money-ribbon-muted'}" fill="${ribbon.colour}" d="${ribbon.path}"><title>${escape(ribbon.sourceNode.title)} → ${escape(ribbon.targetNode.title)}: ${amount(ribbon.value)} of the illustrative £100</title></path>`;
  }).join('');
  const nodes = [...positions.values()].map(node => {
    const centre = node.y + node.height / 2;
    let label;
    if (node.stage === 1) {
      label = `<text class="money-svg-pool-title" x="356" y="575" text-anchor="middle">Shared public funding</text><text class="money-svg-amount" x="356" y="593" text-anchor="middle">£100 · conceptual, not a bank account</text>`;
    } else {
      const labelX = node.stage === 0 ? 145 : node.stage === 2 ? 636 : 943;
      const anchor = node.stage === 3 ? 'start' : 'end';
      const bg = node.stage === 2 ? `<rect class="money-label-backing" x="438" y="${centre - 17}" width="204" height="34" rx="5"/>` : '';
      label = `${bg}<text class="money-svg-label" x="${labelX}" y="${centre - 3}" text-anchor="${anchor}">${escape(node.title)}</text><text class="money-svg-amount" x="${labelX}" y="${centre + 13}" text-anchor="${anchor}">${amount(node.value)} · ${percent(node.value)}</text>`;
    }
    return `<a class="money-svg-node ${connected.has(node.id) ? '' : 'money-node-muted'} ${selectedId === node.id ? 'money-node-selected' : ''}" href="${nodeHref(node.id)}" data-action="money-node" data-id="${node.id}" aria-label="Explore ${escape(node.title)}: ${amount(node.value)} in the illustrative £100 model" ${selectedId === node.id ? 'aria-current="true"' : ''}><title>${escape(node.title)}: ${amount(node.value)}. Select to explore.</title><rect class="money-node-focus" x="${node.x - 4}" y="${node.y - 4}" width="20" height="${node.height + 8}" rx="4"/><rect class="money-node-bar" x="${node.x}" y="${node.y}" width="${node.width}" height="${node.height}" fill="${node.colour}" rx="1.5"/>${label}</a>`;
  }).join('');
  return `<svg class="money-svg" viewBox="0 0 1100 620" role="group" aria-labelledby="money-chart-title money-chart-description" xmlns="http://www.w3.org/2000/svg"><title id="money-chart-title">An illustrative £100 public money flow</title><desc id="money-chart-description">Six sources combine as £100 of conceptual shared funding, then split into seven spending areas and two illustrative purposes. Every column totals £100 and every ribbon uses the same scale. Figures are invented teaching assumptions, not official UK accounts. Select a labelled node to inspect its direct connections. The full numerical table follows the diagram.</desc>${headings}<g aria-hidden="true">${paths}</g><g>${nodes}</g></svg>`;
}

function selectionPanel(selected) {
  if (!selected) return `<div class="money-selection money-selection-empty"><span class="money-selection-symbol" aria-hidden="true">↗</span><div><p class="money-kicker">START ANYWHERE</p><h2>Choose a flow to look closer.</h2><p>Select a label in the diagram or choose an area below. Its direct connections stay in colour while the rest recedes.</p></div></div>`;
  const links = MONEY_LINKS.filter(link => link.source === selected.id || link.target === selected.id);
  const byId = new Map(MONEY_NODES.map(node => [node.id, node]));
  const incoming = links.filter(link => link.target === selected.id);
  const outgoing = links.filter(link => link.source === selected.id);
  const list = (list, direction) => list.length ? `<div class="money-connections"><h3>${direction === 'in' ? 'Comes from' : 'Goes to'}</h3><ul>${list.map(link => {
    const node = byId.get(direction === 'in' ? link.source : link.target);
    return `<li><a href="${nodeHref(node.id)}" data-action="money-node" data-id="${node.id}">${escape(node.title)}</a><strong>${amount(link.value)}</strong></li>`;
  }).join('')}</ul></div>` : '';
  return `<div class="money-selection" aria-live="polite"><div class="money-selection-heading"><div><p class="money-kicker">SELECTED FLOW</p><h2>${escape(selected.title)}</h2></div><span class="money-selected-amount">${amount(selected.value)}<small>of the model’s £100</small></span></div><p>${escape(selected.explanation)}</p><div class="money-connections-grid">${list(incoming, 'in')}${list(outgoing, 'out')}</div>${selected.stage === 0 ? '<p class="money-selection-note">This source stops at the shared pool. Highlighting it does not mean that a particular tax is earmarked for a particular service.</p>' : ''}</div>`;
}

function exactTable() {
  const stageTitles = ['Sources: receipts and financing', 'Conceptual shared funding', 'Areas of spending', 'Illustrative purposes'];
  return `<details class="money-table-details"><summary><span>Read every amount in a table</span><span class="money-summary-caption">Accessible numerical alternative</span></summary><div class="money-table-scroll" tabindex="0" role="region" aria-label="Illustrative money flow data"><table class="money-table"><caption>All amounts are pounds within an invented £100 scenario. Each stage totals £100; do not add the four stages together.</caption><thead><tr><th scope="col">Stage and category</th><th scope="col">Amount</th><th scope="col">Share</th><th scope="col">Programmes / payments</th><th scope="col">Administration</th></tr></thead>${stageTitles.map((title, stage) => `<tbody><tr class="money-table-stage"><th scope="rowgroup" colspan="5">${escape(title)}</th></tr>${MONEY_NODES.filter(node => node.stage === stage).map(node => `<tr><th scope="row"><a href="${nodeHref(node.id)}" data-action="money-node" data-id="${node.id}">${escape(node.title)}</a>${node.type === 'financing' ? '<small>Financing, not tax income</small>' : ''}</th><td>${amount(node.value)}</td><td>${percent(node.value)}</td><td>${stage === 2 ? amount(round(node.value - node.administration)) : '—'}</td><td>${stage === 2 ? amount(node.administration) : '—'}</td></tr>`).join('')}<tr class="money-table-total"><th scope="row">Stage total</th><td>£100</td><td>100%</td><td>${stage === 2 ? '£93' : '—'}</td><td>${stage === 2 ? '£7' : '—'}</td></tr></tbody>`).join('')}</table></div></details>`;
}

export function renderMoneyPage(selectedId = '') {
  const selected = MONEY_NODES.find(node => node.id === selectedId) || null;
  const chosenId = selected?.id || '';
  const check = validateMoneyModel();
  if (!check.valid) return '<section class="money-page"><h1>The money model needs attention.</h1><p>The data does not balance, so the diagram has been withheld.</p></section>';
  return `<section class="money-page">
    <a class="money-back" href="#/power">← Who holds the power?</a>
    <header class="money-heading"><div><p class="eyebrow">FOLLOW THE FUNDING</p><h1>See where the<br>money flows.</h1><p class="money-intro">A shared picture of how money comes in, how priorities are chosen and what spending supports.</p></div><span class="money-model-badge">Illustrative £100 model</span></header>
    <div class="money-model-note"><span aria-hidden="true">ⓘ</span><p><strong>Illustrative model, not official accounts.</strong> Every amount here is a chosen example. The diagram shows a simplified UK-wide public spending scenario, not current spending, a forecast or a recommended budget.</p></div>
    <div class="money-totals" aria-label="Model totals"><div><span>Taxes & other receipts</span><strong>£88</strong><small>Revenue in this example</small></div><div class="money-borrowing-total"><span>Borrowing</span><strong>£12</strong><small>Additional financing</small></div><div><span>Spending</span><strong>£100</strong><small>Every stage balances</small></div></div>
    <div class="money-chart-card"><div class="money-chart-toolbar"><div><h2>The public money flow</h2><p>Wider ribbons mean larger amounts. Select a label to follow a connection.</p></div><a class="money-reset" href="#/money" data-action="money-node" data-id="">Show all flows <span aria-hidden="true">↗</span></a></div><p class="money-mobile-hint">Swipe across the diagram, or use the labelled choices and table below.</p><div class="money-chart-scroll" role="region" aria-label="Interactive money flow diagram; horizontally scrollable on small screens" tabindex="0">${svgDiagram(chosenId)}</div><div class="money-chart-caption"><span class="money-scale-key"><i aria-hidden="true"></i>One scale throughout: no magnified costs.</span><span>Each column totals £100.</span></div></div>
    <div class="money-under-chart"><div class="money-explore"><h2>Choose a part of the picture</h2><p>You can explore the same connections using these labelled controls.</p>${[[0, 'Where it comes from'], [2, 'Areas of spending'], [3, 'How it is used']].map(([stage, label]) => `<div class="money-picker-group"><h3>${label}</h3><div class="money-picker">${MONEY_NODES.filter(node => node.stage === stage).map(node => `<button type="button" class="money-choice ${chosenId === node.id ? 'is-selected' : ''}" data-action="money-node" data-id="${node.id}" aria-pressed="${chosenId === node.id}"><span class="money-dot money-dot-${node.id}" aria-hidden="true"></span>${escape(node.title)}<span>${amount(node.value)}</span></button>`).join('')}</div></div>`).join('')}</div>${selectionPanel(selected)}</div>
    ${exactTable()}
    <section class="money-boundaries" aria-labelledby="money-boundaries-title"><p class="money-kicker">READ THE PICTURE FAIRLY</p><h2 id="money-boundaries-title">What this model can tell us.</h2><div class="money-boundary-grid"><div><h3>A shared picture, not a bank account</h3><p>“Shared public funding” is a conceptual pool. Real national, devolved and local funds have different routes and rules. National Insurance has separate arrangements; council tax does not all pass through the central Consolidated Fund.</p></div><div><h3>A connection is not an earmark</h3><p>The source ribbons end at the pool. They do not claim that your income tax pays for a particular service. Choosing spending priorities and raising funds are related decisions, but the diagram does not assign one tax to one purpose.</p></div><div><h3>Administration is not a measure of waste</h3><p>The £7 administration split is invented for this example. Necessary administration can support delivery. Service staff belong within programmes; “programmes and payments” also includes debt interest, which is not a frontline service.</p></div><div><h3>One period, with clear limits</h3><p>Borrowing finances the gap in this model. Asset sales, debt principal repayments, transfers between public bodies and differences between cash and accrual accounts are outside it. A real dataset needs consistent boundaries before it can replace these values.</p></div></div></section>
    <section class="money-evidence" aria-labelledby="money-evidence-title"><p class="money-kicker">GO TO THE SOURCE</p><h2 id="money-evidence-title">How the real system is organised.</h2><p>These sources explain actual funding arrangements. They are <strong>not the source of the illustrative figures</strong> above.</p><div class="money-source-grid">${MONEY_SOURCES.map(source => `<a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer"><span>${escape(source.publisher)}</span><strong>${escape(source.title)} <span aria-hidden="true">↗</span></strong><p>${escape(source.description)}</p></a>`).join('')}</div><p class="money-checked">Conceptual sources reviewed 21 December 2026. Model values are editorial assumptions.</p></section>
  </section>`;
}
