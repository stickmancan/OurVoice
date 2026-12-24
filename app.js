import { POSITIONS, STORAGE_KEY, createEmptyState, loadState, saveState, setPosition, removePosition, toggleBookmark, addIdea, updateIdea, deleteIdea, exportState, importState, safeExternalUrl, validateIdea, setBelief, removeBelief } from './model.js';
import { TRIMARC_AXES, CONSENT_OPTIONS, normaliseTrimarc, encodeTrimarc, decodeTrimarc, describeTrimarc } from './trimarc.js';
import { TOPICS, IDEAS, READING_PACKS, POWER_ROLES, SOURCE_CHECKED, PUBLISHERS } from './data.js';
import { icon, forumGraphic } from './icons.js';
import { renderMoneyPage } from './money.js';
import { renderFocusPage } from './natural.js';
import { renderTrustPage } from './trust.js';
import { renderPillarsPage, PILLARS } from './pillars.js';
import { renderSectorExplorer } from './sectors.js';
import { pillarBadge, visualLegend, typeBadge, metricLabel } from './visual-language.js';
import { renderSystemPage, resolveSystem, SYSTEMS } from './systems.js';
import { renderFiscalSankey } from './uk-fiscal.js';
import { renderGuidePage, glossarize, openGlossary, downloadGuidePDF } from './explainers.js';

const COMMUNITY_URL = 'https://ourvoice-community.stickmancan.chatgpt.site';
const app = document.querySelector('#app');
const modal = document.querySelector('#modal');
let state = loadState();
let topic = 'all';
let query = '';
let journalTab = 'positions';
let powerRole = POWER_ROLES[0].id;
let sectorSelection = 'energy';
let sectorMarket = '';
let sectorHistory = true;
let fiscalMode = 'purpose';
let fiscalSelected = '';
let accountabilityMode = 'all';
let tri = { force: null, scale: null, enforcement: null, consent: null };
let triTarget = '';
let triExample = false;
let pendingImport = null;
let toastTimer;
let storageOK = true;
let lastRenderedPage = '';
const navItems = [
  ['pillars', 'Ten pillars', 'explore'],
  ['explore', 'Ideas', 'explore'],
  ['perspectives', 'Perspectives', 'perspectives'],
  ['trimarc', 'TriMarc', 'trimarc'],
  ['power', 'Power & money', 'power'],
  ['community', 'Community', 'voice'],
  ['voice', 'My voice', 'voice'],
];
const topicIcons = { all: 'all', energy: 'energy', water: 'water', transport: 'transport', ai: 'ai', democracy: 'democracy' };
const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const topicName = id => TOPICS.find(t => t.id === id)?.label || 'Your idea';
const dateLabel = value => new Date(value).toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric'});
const timeLabel = value => new Date(value).toLocaleTimeString('en-GB', {hour:'2-digit',minute:'2-digit'});
const positionLabel = value => POSITIONS.find(p => p.value === value)?.label || 'Not recorded';
const isOwn = id => state.ideas.some(i => i.id === id);
const allIdeas = () => [...state.ideas.map(i => ({...i, summary:i.rationale.slice(0,150) + (i.rationale.length>150?'…':''), kicker:'Your personal idea', sources:i.sourceUrl?[{title:i.sourceTitle||'Your source',publisher:new URL(i.sourceUrl).hostname,url:i.sourceUrl}]:[], question:'What evidence would help you develop this idea?'})), ...IDEAS];
const findIdea = id => allIdeas().find(i => i.id === id);
const route = () => {
  const raw = location.hash.replace(/^#\/?/, '').split('?')[0];
  let [page='explore',id=''] = raw.split('/');
  if (!page) page = 'explore';
  try { id = decodeURIComponent(id); } catch { id = ''; }
  return {page,id};
};
function extLink(url, text, classes='text-link') {
  const href = safeExternalUrl(url);
  return href ? `<a class="${e(classes)}" href="${e(href)}" target="_blank" rel="noopener noreferrer">${e(text)} ${icon('arrowUp')}</a>` : e(text);
}
function toast(text) {
  const element = document.querySelector('#toast');
  element.textContent = text;
  element.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove('show'), 4200);
}
function persist(next, message) {
  state = next;
  storageOK = saveState(state);
  if (message) toast(storageOK ? message : 'Your change is in this tab, but this browser could not save it. Export a backup before closing.');
  return storageOK;
}
function navigate(hash) {
  if (location.hash === hash) render(true);
  else location.hash = hash;
}
function header(page) {
  const active = page === 'idea' ? 'explore' : page === 'money' ? 'power' : page === 'focus' ? 'pillars' : page;
  const links = navItems.map(([id,label,ico]) => `<span class="ov-nav-item"><a href="#/${id}" class="nav-link ${active===id?'active':''}" ${active===id?'aria-current="page"':''}>${e(label)}</a>${id==='trimarc'?'<button type="button" class="ov-nav-help" data-action="glossary" data-id="trimarc" title="What is TriMarc?" aria-label="Explain TriMarc in a popup">?</button>':''}</span>`).join('');
  return `<header class="site-header"><div class="header-inner">
    <a class="brand" href="#/explore" aria-label="OurVoice home"><img src="./assets/mark.svg" alt="" width="38" height="38"><span class="brand-word">OurVoice<span>.</span></span></a>
    <nav class="desktop-nav" aria-label="Main navigation">${links}</nav>
    <div class="header-actions"><a class="btn btn-small btn-primary" href="#/voice" data-action="new-idea">${icon('plus')}<span>Add an idea</span></a><a class="avatar" href="#/voice" aria-label="My voice">${icon('voice')}</a></div>
  </div></header>
  <nav class="mobile-nav" aria-label="Mobile navigation">${navItems.filter(([id])=>['pillars','explore','trimarc','community','voice'].includes(id)).map(([id,label,ico])=>`<a class="mobile-nav-link ${active===id?'active':''}" href="#/${id}" ${active===id?'aria-current="page"':''}>${icon(ico)}<span>${e(label)}</span></a>`).join('')}</nav>`;
}
function footer() {
  return `<footer class="footer"><div class="footer-inner"><div><a class="brand" href="#/explore"><span class="brand-word">OurVoice<span>.</span></span></a><p>A little more understanding. A better way forward.</p></div><div class="footer-links"><a href="#/community">Community</a><a href="#/about">Our purpose</a><a href="#/real">Keeping it real</a><a href="#/pillars">Ten pillars</a><a href="#/visual-key">Visual key</a><a href="#/explain/reception">Reception explained</a><a href="#/explain/trimarc">TriMarc explained</a><a href="#/power">Who holds power?</a><a href="#/money">Follow the money</a><a href="#/perspectives">Reading room</a><a href="#/about/privacy">Privacy & your data</a><a href="./assets/TriMarc-of-Political-and-Social-Discourse.pdf" target="_blank" rel="noopener">Read the TriMarc</a><span class="privacy-chip">${icon('lock')} Private notebook</span></div></div></footer>`;
}
function previewBanner() {
  return `<div class="preview-banner"><span>${icon('shield')}<strong>Your private notebook.</strong> These entries stay on this device.</span><a href="#/community">About the community pilot ${icon('arrow')}</a></div>${!storageOK?'<div class="note note-warning" role="alert">This browser could not save your latest change. Keep this tab open and export your data from My voice.</div>':''}`;
}
function pageHeading(eyebrow,title,description,action='') {
  return `<div class="page-heading"><div><p class="eyebrow">${e(eyebrow)}</p><h1>${title}</h1><p class="page-intro">${description}</p></div>${action}</div>`;
}
function topicBadge(id) { return `<span class="topic-badge ${e(topicIcons[id]||'democracy')}">${icon(topicIcons[id]||'democracy')}${e(topicName(id))}</span>`; }
function ideaCard(idea) {
  const bookmarked = state.bookmarks.includes(idea.id);
  const reception = state.positions[idea.id];
  const belief = state.beliefs[idea.id];
  return `<article class="idea-card" data-idea-card="${e(idea.id)}"><div class="card-top">${topicBadge(idea.topic)}<button class="icon-btn bookmark-btn ${bookmarked?'saved':''}" data-action="bookmark" data-id="${e(idea.id)}" aria-label="${bookmarked?'Remove from':'Add to'} reading list: ${e(idea.title)}" aria-pressed="${bookmarked}">${icon('bookmark')}</button></div><p class="card-label">${isOwn(idea.id)?'Your idea · private':'Starter statement'}</p><h3 class="idea-title"><a href="#/idea/${encodeURIComponent(idea.id)}">${e(idea.title)}</a></h3><p class="idea-summary">${e(idea.summary)}</p>${reception?`<p class="saved-position" data-value="${reception.value}">${icon('check')} Your reception: ${e(positionLabel(reception.value))}</p>`:''}${belief?`<p class="belief-summary">Your TriMarc <strong>${e(encodeTrimarc(belief))}</strong></p>`:''}<div class="card-footer"><span class="card-label">${isOwn(idea.id)?'Develop your thinking':'Reasoning + counterpoint'}</span><a class="read-link" href="#/idea/${encodeURIComponent(idea.id)}" aria-label="Explore: ${e(idea.title)}">Explore ${icon('arrow')}</a></div></article>`;
}
function filteredIdeas() { return IDEAS.filter(i=>(topic==='all'||i.topic===topic) && `${i.title} ${i.summary} ${i.rationale} ${topicName(i.topic)}`.toLowerCase().includes(query.toLowerCase().trim())); }
function exploreResults() {
  const ideas = filteredIdeas();
  return ideas.length ? ideas.map(ideaCard).join('') : `<div class="empty-state"><div class="empty-icon">${icon('search')}</div><h3>No matching ideas yet</h3><p>Try another word or topic, or start a new idea of your own.</p><button class="btn btn-secondary" data-action="reset-search">Clear filters</button></div>`;
}
function explorePage() {
  return `${previewBanner()}<section class="hero"><div class="hero-copy"><p class="hero-kicker"><span class="status-dot"></span> CONSTRUCTIVE SOCIAL MEDIA</p><h1>Ten pillars.<br><em>One society.</em></h1><p>Explore the foundations of human prosperity. Ask the same six questions of every pillar, examine the evidence, and consider how society could work better.</p><div class="hero-actions"><a class="btn btn-primary" href="#/pillars">Explore the ten pillars ${icon('arrow')}</a><a class="btn btn-quiet" href="#/money">Follow the money</a></div><p class="hero-note">Boring. Considered. Useful. Every voice belongs to a person.</p></div><div class="hero-art">${forumGraphic()}<span class="art-caption">Your perspective is part of the picture.</span></div></section>
  <section class="pillar-home-section" aria-labelledby="pillar-home-title"><div class="section-head"><div><p class="eyebrow">OURVOICE · THE TEN PILLARS</p><h2 id="pillar-home-title" class="section-heading">The foundations of human prosperity.</h2><p class="section-subtitle">From water and energy to health, justice and community. The same six questions across every pillar.</p></div><a class="text-link" href="#/pillars">See the framework →</a></div><div class="pillar-home-grid">${PILLARS.map((p,i)=>`<a class="pillar-home-item" href="#/pillars/${p.id}"><span class="pillar-home-icon">${p.icon}</span><span class="pillar-home-number">${String(i+1).padStart(2,'0')}</span><strong>${e(p.title)}</strong></a>`).join('')}</div></section><div class="trust-strip"><span>Real people. Clear reasoning. Room to disagree.</span><a class="text-link" href="#/real">Keeping it real ${icon('arrow')}</a></div><section id="ideas" aria-labelledby="ideas-title"><div class="section-head"><div><p class="eyebrow">CONSIDER THE CASE. QUESTION THE SYSTEM.</p><h2 id="ideas-title" class="section-heading">Ideas worth thinking about.</h2><p class="section-subtitle">Explore considered propositions across the systems, choices and relationships we share.</p></div><span class="pill pill-muted" id="result-count">${filteredIdeas().length} ideas to explore</span></div><div class="explore-tools"><div class="filter-row" aria-label="Filter by topic">${TOPICS.map(t=>`<button class="filter-chip ${topic===t.id?'active':''}" data-action="topic" data-topic="${e(t.id)}" aria-pressed="${topic===t.id}">${icon(topicIcons[t.id])}${e(t.label)}</button>`).join('')}</div><div class="search-wrap">${icon('search','search-icon')}<input type="search" id="idea-search" aria-label="Search ideas" placeholder="Find an idea…" value="${e(query)}" autocomplete="off"></div></div><div id="idea-results" class="cards-grid" aria-live="polite">${exploreResults()}</div></section>
  <section class="feature-grid" aria-label="Get to know OurVoice"><div class="trimarc-teaser"><div class="teaser-copy"><p class="eyebrow">MEET THE TRIMARC</p><h2>Say what you mean.<br>Show how far you’d go.</h2><p>Three markers make a belief clearer: how firmly you hold it, who it applies to and what you would do for it.</p><a class="text-link" href="#/trimarc">Try the TriMarc ${icon('arrow')}</a></div><div><div class="code-display" aria-label="Example code D A B"><span class="code-letter">D<small>Certainty</small></span><span class="code-letter">A<small>Scale</small></span><span class="code-letter">B<small>Enforcement</small></span></div><p class="teaser-note">“I’m vegetarian.”<br><strong>Convinced · Self · Advocate</strong><br><span>An example from the framework.</span></p></div></div><div class="getting-started"><p class="eyebrow">A MORE CONSIDERED CONVERSATION</p><h2>Make room for another view.</h2>${[['01','Explore the reasoning','Read the case, its counterpoint and the sources.'],['02','Place your response','Object, tolerate, accept, endorse or celebrate.'],['03','Keep thinking','Record why. Return to it. Change your mind.']].map(([n,t,d])=>`<div class="step"><span class="step-number">${n}</span><div class="step-body"><h3>${t}</h3><p>${d}</p></div></div>`).join('')}</div></section>`;
}
function sourceList(sources) {
  return `<div class="source-list">${sources.map(s=>`<a class="source-item" href="${e(safeExternalUrl(s.url))}" target="_blank" rel="noopener noreferrer"><div><span class="source-publisher">${e(s.publisher)}</span><span class="source-title">${e(s.title)}</span>${s.description?`<p class="source-description">${e(s.description)}</p>`:''}</div>${icon('arrowUp')}</a>`).join('')}</div>`;
}
function receptionForm(idea) {
  const saved = state.positions[idea.id];
  return `<section class="panel" aria-labelledby="reception-heading"><p class="eyebrow">YOUR RECEPTION</p><h2 id="reception-heading">How do you receive this idea?</h2><p class="section-subtitle">This is your response to the statement. It stays separate from a TriMarc of your own belief.</p><form id="reception-form" data-id="${e(idea.id)}"><fieldset class="reception-fieldset"><legend class="sr-only">Choose your reception</legend><div class="reception-options">${POSITIONS.map(p=>`<label class="reception-option ${saved?.value===p.value?'selected':''}" data-value="${p.value}"><input type="radio" name="reception" value="${p.value}" ${saved?.value===p.value?'checked':''} required><span class="reception-value">${p.value}</span><span class="reception-label">${e(p.label)}</span></label>`).join('')}</div></fieldset><p id="reception-description" class="field-help" aria-live="polite">${saved?e(POSITIONS.find(p=>p.value===saved.value).description):'No position is assumed. Choose a response when you’re ready.'}</p><label class="field"><span class="field-label">What informs your response? <span class="text-muted">Optional</span></span><textarea name="reason" rows="4" maxlength="5000" placeholder="What matters most to you? What might change your mind?">${e(saved?.reason||'')}</textarea></label><div class="form-actions"><button class="btn btn-primary" type="submit">${icon('check')}${saved?'Update my reception':'Save my reception'}</button>${saved?`<button class="btn btn-quiet" type="button" data-action="remove-reception" data-id="${e(idea.id)}">Clear</button>`:''}</div></form>${saved?`<div class="legal-note">Saved ${dateLabel(saved.updatedAt)} <button class="inline-link" data-action="history" data-id="${e(idea.id)}">View my history ${icon('history')}</button></div>`:''}</section>`;
}
function detailPage(id) {
  const idea = findIdea(id);
  if (!idea) return missingPage();
  const own = isOwn(id);
  const belief = state.beliefs[id] || idea.trimarc;
  const bookmarked = state.bookmarks.includes(id);
  return `<a class="back-link" href="#/${own?'voice':'explore'}">${icon('back')} Back to ${own?'my voice':'ideas'}</a><div class="detail-layout"><article class="detail-main"><div class="detail-header">${topicBadge(idea.topic)}<p class="eyebrow">${own?'YOUR PERSONAL IDEA':'STARTER STATEMENT · AN INVITATION TO THINK'}</p><h1 class="detail-title">${e(idea.title)}</h1><p class="lede">${e(idea.summary)}</p><div class="action-group"><button class="btn btn-small btn-secondary" data-action="bookmark" data-id="${e(id)}" aria-pressed="${bookmarked}">${icon(bookmarked?'check':'bookmark')}${bookmarked?'In your reading list':'Save for later'}</button>${own?`<button class="btn btn-small btn-quiet" data-action="edit-idea" data-id="${e(id)}">${icon('edit')}Edit idea</button>`:''}</div></div><section class="prose"><h2>The reasoning</h2><p>${e(idea.rationale).replace(/\n/g,'<br>')}</p></section>${idea.counterpoint?`<section class="counterpoint"><p class="eyebrow">MAKE ROOM FOR ANOTHER VIEW</p><h2>A different perspective</h2><p>${e(idea.counterpoint).replace(/\n/g,'<br>')}</p></section>`:''}<section class="prose"><h2>A question to sit with</h2><p>${e(idea.question)}</p></section>${idea.sources.length?`<section><div class="section-head"><h2 class="section-heading">Read beyond the statement</h2></div>${sourceList(idea.sources)}<p class="legal-note">Sources provide context; they do not endorse this proposition. ${own?'You added this source.':`Links reviewed ${SOURCE_CHECKED}.`}</p></section>`:''}<div class="note">${icon('info')}<p>${own?'This is your private draft. It has not been published or shared.':'This is an original OurVoice starter statement, not a news report or a community submission. It is here to help you explore the app.'}</p></div></article><aside class="detail-aside">${receptionForm(idea)}<section class="panel panel-muted"><p class="eyebrow">YOUR OWN BELIEF</p><h2>Go a little deeper.</h2><p>Does this statement express a belief you hold? Use TriMarc to make your certainty, scope and limits clear.</p>${belief?`<div class="belief-summary"><strong class="code-large">${e(encodeTrimarc(belief))}</strong><p>${e(describeTrimarc(belief))}</p></div>`:''}<button class="btn btn-secondary" data-action="belief-builder" data-id="${e(id)}">${icon('trimarc')}${belief?'Edit my TriMarc':'Mark my own belief'}</button>${belief?`<button class="inline-link" data-action="remove-belief" data-id="${e(id)}">Remove this marker</button>`:''}<p class="legal-note">Reception and your own belief are separate. One is never inferred from the other.</p></section><p class="legal-note">${icon('lock')} Saved on this device. Your responses are not a public poll.</p></aside></div>`;
}
function perspectivesPage() {
  return `${pageHeading('LOOK A LITTLE WIDER','Understanding starts<br>with another perspective.','Follow the evidence, consider the trade-offs and ask what a different view might help you see.')}<div class="note">${icon('perspectives')}<p><strong>A reading room, ready to explore.</strong> These curated source packs are the starting point. A live news feed is not connected in this version.</p></div><div class="reading-grid">${READING_PACKS.map((pack,index)=>`<article class="reading-card"><div class="card-top">${topicBadge(pack.topic)}<span class="reading-number">0${index+1}</span></div><h2>${e(pack.title)}</h2><p>${e(pack.summary)}</p><h3>Questions worth asking</h3><ul class="question-list">${pack.questions.map(q=>`<li>${e(q)}</li>`).join('')}</ul>${sourceList(pack.sources)}<button class="text-link" data-action="explore-topic" data-topic="${e(pack.topic)}">Explore related ideas ${icon('arrow')}</button></article>`).join('')}</div><section class="panel"><div class="section-head"><div><p class="eyebrow">LOOK ACROSS THE NEWS</p><h2 class="section-heading">Open a different window.</h2><p class="section-subtitle">A small publisher directory. These links are unranked and do not imply endorsement.</p></div></div><div class="publisher-list">${PUBLISHERS.map(p=>`<a class="publisher-link" href="${e(p.url)}" target="_blank" rel="noopener noreferrer"><strong>${e(p.name)}</strong><span>${e(p.description)}</span>${icon('arrowUp')}</a>`).join('')}</div><p class="legal-note">Publisher websites may require a subscription. OurVoice does not reproduce their articles or assign them ideological labels.</p></section><div class="principle-grid">${[['Separate claim from evidence','What is being asserted, and what actually supports it?'],['Understand the strongest counterpoint','Would someone who holds that view recognise your description of it?'],['Keep a question open','Which uncertainty could change your position?']].map(([t,d])=>`<div class="principle"><span>${icon('perspectives')}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>`;
}
const ROLE_PILLAR_MAP = {
  parliament: ['water','energy','food','housing','transport','communication','education','health-wealth','justice','community'],
  government: ['water','energy','food','housing','transport','communication','education','health-wealth','justice','community'],
  devolved: ['water','energy','food','housing','transport','communication','education','health-wealth','justice','community'],
  councils: ['water','food','housing','transport','education','health-wealth','justice','community'],
  regulators: ['water','energy','food','housing','transport','communication','education','health-wealth','justice'],
  providers: ['water','energy','food','housing','transport','communication','education','health-wealth','justice','community'],
  scrutiny: ['water','energy','food','housing','transport','communication','education','health-wealth','justice','community'],
};
function rolePillarLinks(roleId) {
 const ids=ROLE_PILLAR_MAP[roleId]||[];
 return `<section class="role-pillars" aria-label="Relevant pillars"><h3>The pillars this role can affect</h3><div class="role-pillar-links">${PILLARS.filter(p=>ids.includes(p.id)).map(p=>`${pillarBadge(p,{linked:true,compact:true})}`).join('')}</div><p>Links show areas of influence, not identical legal powers in every UK nation. Specific responsibilities and sources remain below.</p></section>`;
}
function powerPage() {
  const role = POWER_ROLES.find(r=>r.id===powerRole)||POWER_ROLES[0];
  return `<div class="tab-row"><a class="tab active" href="#/power" aria-current="page">Responsibilities</a><a class="tab" href="#/money">Money flows</a></div>${pageHeading('FOLLOW THE RESPONSIBILITY','Who holds the power?','Understand who decides, who pays and who can be held to account. Start with a role, then follow the source.')}<div class="ov-inline-guide"><span>${metricLabel('geography')} UK institutions and provider markets</span><a href="#/visual-key">Learn the icons and attributes →</a></div><div class="note">${icon('globe')}<p><strong>A guide to UK institutions.</strong> Responsibilities vary across the four nations and between local areas. Each role below states its scope.</p></div><div class="power-layout"><div class="power-grid" role="group" aria-label="Choose an institution">${POWER_ROLES.map((r,i)=>`<button class="power-role ${powerRole===r.id?'active':''}" data-action="power-role" data-id="${e(r.id)}" aria-pressed="${powerRole===r.id}"><span class="power-number">0${i+1}</span><span><strong>${e(r.title)}</strong><small>${e(r.scope)}</small></span>${icon('chevron')}</button>`).join('')}</div><section class="power-detail panel" aria-live="polite"><p class="eyebrow">${e(role.scope)}</p><h2>${e(role.title)}</h2><p class="lede">${e(role.summary)}</p>${rolePillarLinks(role.id)}<div class="power-fields">${[['decides','Decisions & responsibilities','power'],['funding','Where the funding comes from','energy'],['accountability','Who holds it to account','voice']].map(([key,label,ico])=>`<div class="power-field"><h3>${icon(ico)}${label}</h3><p>${e(role[key])}</p></div>`).join('')}</div>${sourceList(role.sources)}</section></div>${renderFiscalSankey(fiscalMode,fiscalSelected)}${renderSectorExplorer(sectorSelection,sectorMarket,sectorHistory)}<section class="panel panel-muted"><p class="eyebrow">A PRINCIPLE TO EXPLORE</p><h2>As close as possible. As wide as necessary.</h2><p>Subsidiarity asks whether a decision can be handled well at a smaller level, and when a wider level is needed. Local knowledge, shared resources, rights and effects on neighbours all belong in that conversation.</p><a class="text-link" href="#/idea/democracy-closest-level">Explore this statement ${icon('arrow')}</a></section><p class="legal-note">This is a simplified civic guide with primary sources, not a live directory of officeholders. Source review: ${SOURCE_CHECKED}.</p>`;
}
function trimarcPage() {
  let code = '';
  try { code = encodeTrimarc(tri); } catch {}
  const needsConsent = ['D','E'].includes(tri.enforcement);
  const target = triTarget ? findIdea(triTarget) : null;
  const axes = [['force','01','Force','How firmly do you hold this belief?','Force here means certainty, not physical force.'],['scale','02','Scale','Who does the claim apply to?','Choose the unit your claim addresses.'],['enforcement','03','Enforcement','How far would you go for it?','Certainty and willingness to enforce can differ.']];
  return `${pageHeading('THE TRIMARC','Say what you mean.<br>Show how far you’d go.','A shared language for your own beliefs. Mark your certainty, the scope of your claim and what you would do in its service.',`<a class="btn btn-secondary" href="./assets/TriMarc-of-Political-and-Social-Discourse.pdf" target="_blank" rel="noopener">${icon('perspectives')}Read the framework</a>`)}${target?`<div class="note"><span>${icon('voice')}</span><p><strong>Your own belief:</strong> ${e(target.title)}<br>Use this only if the statement expresses a belief you hold. Your reception remains separate.</p></div>`:''}<section class="trimarc-builder" aria-label="Build a TriMarc code"><div class="axis-grid">${axes.map(([key,n,label,q,hint])=>`<fieldset class="axis"><legend><span class="eyebrow">${n} · ${label.toUpperCase()}</span><span class="axis-title">${q}</span></legend><p class="axis-help">${hint}</p><div class="axis-options">${TRIMARC_AXES[key].map(option=>`${key==='enforcement'&&option.value==='C'?'<div class="coercion-line">The framework’s coercion line</div>':''}<label class="axis-option ${tri[key]===option.value?'selected':''}"><input type="radio" name="axis-${key}" data-axis="${key}" value="${option.value}" ${tri[key]===option.value?'checked':''}><span class="axis-letter">${option.value}</span><span><strong class="axis-label">${e(option.label)}</strong><small>${e(option.description)}</small></span></label>`).join('')}</div></fieldset>`).join('')}</div>${needsConsent?`<fieldset class="consent-panel"><legend class="axis-title">04 · Your consent qualifier</legend><p>At enforcement D or E, choose the level of support you believe should be needed before your claim binds people.</p><div class="consent-grid">${CONSENT_OPTIONS.map(o=>`<label class="consent-option ${tri.consent===o.value?'selected':''}"><input type="radio" name="consent" value="${o.value}" ${tri.consent===o.value?'checked':''}><strong>${o.value}</strong><span>${e(o.label)}</span></label>`).join('')}</div><p class="field-help">This is your preferred threshold. It is not a measured vote, a legal permission or a claim of public consent.</p></fieldset>`:''}<div class="code-result" aria-live="polite"><div><p class="eyebrow">${triExample?'EXAMPLE CODE':'YOUR MARKERS'}</p><div class="code-large">${e(code || `${tri.force||'·'}${tri.scale||'·'}${tri.enforcement||'·'}${needsConsent?'?':''}`)}</div></div><div class="code-explanation"><p>${code?e(describeTrimarc(tri)):'Choose each marker to see the meaning of your code. No position is selected for you.'}</p>${code&&tri.enforcement==='C'?'<p class="field-help">Social pressure crosses the framework’s coercion line. The consent digit is required only at D or E.</p>':''}<div class="code-controls"><button class="btn btn-secondary" data-action="copy-code" ${!code?'disabled':''}>${icon('copy')}Copy code & meaning</button>${target?`<button class="btn btn-primary" data-action="save-belief" data-id="${e(target.id)}" ${!code?'disabled':''}>${icon('check')}Save my TriMarc</button>`:''}<button class="btn btn-quiet" data-action="clear-code">Reset</button></div>${!target?'<p class="legal-note">This builder is a private working space. Open a statement and choose “Mark my own belief” to save a code against it.</p>':''}</div></div></section><section class="two-col"><div class="panel decoder"><p class="eyebrow">READ A CODE</p><h2>What does it mean?</h2><p>Try DAB, EED5, or any valid TriMarc.</p><form id="decode-form"><label class="field"><span class="field-label">TriMarc code</span><input name="code" maxlength="4" placeholder="e.g. DAB" autocomplete="off" autocapitalize="characters" pattern="[A-Ea-e]{3}[0-5]?" required></label><button type="submit" class="btn btn-secondary">Decode ${icon('arrow')}</button><p id="decode-error" class="field-error" role="alert"></p></form></div><div class="panel panel-muted"><p class="eyebrow">TWO DIFFERENT LADDERS</p><h2>Your belief. Your room for others.</h2><p>TriMarc describes a belief you hold. <strong>Reception</strong> — object, tolerate, accept, endorse, celebrate — describes how you respond to someone else’s belief. Reception never enters a TriMarc code.</p><p>You can be certain about your own view and still stop at advocacy. No agreement is required to make room for a different view.</p></div></section><section><div class="section-head"><div><p class="eyebrow">EXAMPLES FROM THE FRAMEWORK</p><h2 class="section-heading">Similar words. Different settings.</h2></div></div><div class="example-grid">${[['DAB','“I’m vegetarian.”','Convinced · Self · Advocate'],['EEE0','“Meat should be banned.”','Certain · Polity · Compel · Any support'],['DEB','“Reception is good.”','Convinced · Polity · Advocate']].map(([c,t,d])=>`<button class="example-card" data-action="example-code" data-code="${c}"><span class="code-large">${c}</span><strong>${t}</strong><span>${d}</span><span class="text-link">Explore this example ${icon('arrow')}</span></button>`).join('')}</div><p class="legal-note">Examples express the settings assigned by the supplied framework; the app does not infer a code from wording alone. TriMarc is a proposed language for discussion, not an official psychological assessment.</p></section>`;
}
function journalRow(idea,mode) {
  if (!idea) return '';
  const pos = state.positions[idea.id];
  const belief = state.beliefs[idea.id]||idea.trimarc;
  return `<article class="journal-row"><div class="journal-info"><div class="card-top">${topicBadge(idea.topic)}${mode==='ideas'?'<span class="pill pill-muted">Private draft</span>':''}</div><h3><a href="#/idea/${encodeURIComponent(idea.id)}">${e(idea.title)}</a></h3>${mode==='positions'&&pos?`<p><span class="saved-position" data-value="${pos.value}">${e(positionLabel(pos.value))}</span><span class="text-muted"> · ${dateLabel(pos.updatedAt)}</span></p>${pos.reason?`<p class="journal-reason">${e(pos.reason)}</p>`:''}`:''}${belief?`<p class="belief-summary">Your own belief <strong>${e(encodeTrimarc(belief))}</strong> · ${e(describeTrimarc(belief))}</p>`:''}</div><div class="journal-actions">${mode==='positions'?`<button class="icon-btn" data-action="history" data-id="${e(idea.id)}" aria-label="History for ${e(idea.title)}">${icon('history')}</button>`:''}${mode==='ideas'?`<button class="icon-btn" data-action="edit-idea" data-id="${e(idea.id)}" aria-label="Edit ${e(idea.title)}">${icon('edit')}</button><button class="icon-btn" data-action="confirm-delete-idea" data-id="${e(idea.id)}" aria-label="Delete ${e(idea.title)}">${icon('trash')}</button>`:''}${mode==='bookmarks'?`<button class="icon-btn bookmark-btn saved" data-action="bookmark" data-id="${e(idea.id)}" aria-label="Remove ${e(idea.title)} from reading list">${icon('bookmark')}</button>`:''}<a class="icon-btn" href="#/idea/${encodeURIComponent(idea.id)}" aria-label="Open ${e(idea.title)}">${icon('arrow')}</a></div></article>`;
}
function voicePage() {
  const recorded = Object.entries(state.positions).sort((a,b)=>Date.parse(b[1].updatedAt)-Date.parse(a[1].updatedAt));
  let entries=[];
  if (journalTab==='positions') entries=recorded.map(([id])=>findIdea(id)).filter(Boolean);
  if (journalTab==='bookmarks') entries=state.bookmarks.map(findIdea).filter(Boolean);
  if (journalTab==='ideas') entries=state.ideas.map(i=>findIdea(i.id));
  if (journalTab==='beliefs') entries=Object.keys(state.beliefs).map(findIdea).filter(Boolean);
  const empty={positions:['A starting point, not a fixed position.','Explore a statement and record how you receive it. Your reasoning and changes of mind will live here.'],bookmarks:['Keep an idea for another day.','Save statements with the bookmark button and return when you have more time to think.'],ideas:['What would you like us to think about?','Begin with one clear statement. Add your reasoning and the strongest counterpoint you can fairly describe.'],beliefs:['Make your own beliefs clearer.','Open an idea you hold and choose “Mark my own belief” to save your TriMarc.']}[journalTab];
  return `${pageHeading('MY VOICE','Your thinking.<br>Room to grow.','A private journal of ideas, responses and the reasons behind them. Changing your mind is part of the work.',`<button class="btn btn-primary" data-action="new-idea">${icon('plus')}Add an idea</button>`)}${previewBanner()}<div class="journal-stats">${[[recorded.length,'receptions recorded'],[state.bookmarks.length,'ideas saved to read'],[state.ideas.length,'personal ideas'],[Object.keys(state.beliefs).length,'beliefs marked']].map(([n,t])=>`<div class="stat"><span class="stat-value">${n}</span><span class="stat-label">${t}</span></div>`).join('')}</div><div class="tab-row" role="group" aria-label="Your journal sections">${[['positions','My receptions'],['beliefs','My beliefs'],['bookmarks','Reading list'],['ideas','My ideas']].map(([id,label])=>`<button class="tab ${journalTab===id?'active':''}" data-action="journal-tab" data-tab="${id}" aria-pressed="${journalTab===id}">${label}</button>`).join('')}</div><div class="stack">${entries.length?entries.map(i=>journalRow(i,journalTab)).join(''):`<div class="empty-state"><div class="empty-icon">${icon(journalTab==='bookmarks'?'bookmark':'voice')}</div><h2>${empty[0]}</h2><p>${empty[1]}</p>${journalTab==='ideas'?'<button class="btn btn-primary" data-action="new-idea">Start an idea</button>':'<a class="btn btn-primary" href="#/explore">Explore the ideas</a>'}</div>`}</div><section class="panel portable-actions"><div><p class="eyebrow">YOUR WORDS BELONG TO YOU</p><h2>Keep a copy. Take it with you.</h2><p>Download your journal as a backup, or restore one on another device. Backups contain your views and reasoning; share them only if you choose.</p></div><div class="action-group"><button class="btn btn-secondary" data-action="export">${icon('download')}Export my data</button><button class="btn btn-secondary" data-action="import">${icon('upload')}Restore a backup</button><button class="btn btn-quiet" data-action="confirm-clear">Clear this device</button><input id="import-file" type="file" accept=".json,application/json" hidden></div></section><p class="legal-note">This journal uses this browser’s local storage. It will not automatically sync to another device, and clearing browser data can remove it. The separate Community service does not receive this journal automatically.</p>`;
}
function communityPage() {
  return `${pageHeading('COMMUNITY PILOT · OWNER PREVIEW','A shared conversation.<br>A human responsibility.','OurVoice Community is a separate sign-in service for considered discussion. It is currently open to the owner for review; public membership is not open yet.')}<div class="note">${icon('lock')}<p><strong>The notebook and Community are separate.</strong> Your private ideas, receptions and TriMarc markers are not uploaded or transferred when you follow the link.</p></div><section class="panel panel-muted community-gateway" aria-labelledby="community-trimarc-title"><p class="eyebrow">A SHARED LANGUAGE FOR YOUR OWN BELIEFS</p><h2 id="community-trimarc-title">TriMarc: say what you mean.</h2><p>TriMarc is an optional tool for describing a belief you hold. Three markers help you make its meaning and limits clear.</p><div class="principle-grid"><article class="principle"><p class="eyebrow">01 · FORCE / CERTAINTY</p><h3>How firmly do you hold it?</h3><p>Show the strength of your conviction, including room for doubt.</p></article><article class="principle"><p class="eyebrow">02 · SCALE</p><h3>Who should it apply to?</h3><p>Make clear whether the claim applies to you, a family, a community, an institution or a political community.</p></article><article class="principle"><p class="eyebrow">03 · ENFORCEMENT</p><h3>How far would you go?</h3><p>Describe what you would do to put the belief into practice and where you would draw the line.</p></article></div><p><strong>TriMarc and Reception are separate.</strong> Reception — Object, Tolerate, Accept, Endorse or Celebrate — records how you receive a statement. A TriMarc describes your own belief. Neither is inferred from the other.</p><div class="action-group"><a class="btn btn-primary" href="#/trimarc">${icon('trimarc')}Try the TriMarc builder</a>${extLink(`${COMMUNITY_URL}/#/trimarc`,'TriMarc in the community preview','btn btn-secondary')}</div><p class="legal-note">The notebook builder is private. Opening the community guide does not upload your markers or connect your notebook.</p></section><section class="panel panel-muted community-gateway"><div><p class="eyebrow">FOR JIM’S LAUNCH CHECK</p><h2>Open the community owner preview.</h2><p>Jim can sign in to check the membership, review and moderation tools before opening the pilot to other people. Access is restricted to the owner at this stage.</p></div><div class="action-group">${extLink(COMMUNITY_URL,'Open owner preview','btn btn-primary')}<a class="btn btn-quiet" href="#/voice">Keep using my notebook</a></div></section><section aria-labelledby="community-steps-title"><div class="section-head"><div><p class="eyebrow">HOW THE SHARED PILOT WILL WORK</p><h2 id="community-steps-title" class="section-heading">Introductions first. Considered contributions.</h2><p class="section-subtitle">This is the participation process being checked before wider access opens.</p></div></div><div class="principle-grid"><article class="principle"><h3>1. Read, then request to join.</h3><p>At launch, approved contributions will be publicly readable. Sign in to request membership. Signing in identifies an account; it does not complete a human introduction.</p></article><article class="principle"><h3>2. Have a real conversation.</h3><p>A human moderator will speak with each applicant before approving participation. Jim Mitchell is the pilot’s initial moderator. Membership will not depend on political agreement.</p></article><article class="principle"><h3>3. Send a contribution for review.</h3><p>Approved members can submit statements and replies. A moderator reviews them before publication. Clear reasons and a fair counterpoint help the discussion move forward.</p></article></div></section><div class="reading-grid"><section class="reading-card"><p class="eyebrow">YOUR CHOICE TO SHARE</p><h2>A private view stays private.</h2><p>Community Reception totals will include only responses members choose to share there. Nothing recorded in this notebook enters those totals automatically. Sharing a Reception and recording a TriMarc remain separate choices.</p><p class="legal-note">Community totals describe participating members, not a representative public opinion poll.</p></section><section class="reading-card"><p class="eyebrow">ACCOUNTABLE MODERATION</p><h2>Questions, concerns and review.</h2><p>The pilot provides routes to report a concern and ask for a moderation decision to be reconsidered. Jim is initially the sole moderator, so a reconsideration may be handled by the same person. An independent appeal is not promised.</p><a class="text-link" href="#/real">Read Keeping it real ${icon('arrow')}</a></section></div><section class="panel"><p class="eyebrow">MEET IN THE REAL WORLD</p><h2>Build trust through conversation.</h2><p>Members will be able to propose optional meet-ups for review. Use accessible public venues, a clear agenda and a facilitator who makes room for everyone. A proposal is not a scheduled event until it has been approved and published.</p><div class="action-group"><button class="btn btn-secondary" data-action="meetup-guide">${icon('download')}Get the 45-minute guide</button><a class="btn btn-quiet" href="#/real">Community principles</a></div></section><p class="legal-note">The link opens a separate service in a new tab. Its access restriction controls the owner preview. This page does not sign you in, apply for membership or send any notebook data.</p>`;
}
function aboutPage(section) {
  return `${pageHeading('WHY OURVOICE?','Constructive social media.','Boring, considered and useful. A place to develop ideas, understand differences and make shared expectations clearer.')}<blockquote class="mission-quote">“We don’t have to agree on everything<br>to build something better.”</blockquote><div class="about-grid"><section class="about-card"><p class="eyebrow">OUR PURPOSE</p><h2>A voice that can be understood.</h2><p>OurVoice aims to help people develop considered positions on social, economic and political questions — and help those with responsibility understand what people think, and why.</p><p>Our first focus is natural monopolies: the essential networks people rely on, where a simple change of supplier may not change the infrastructure serving them.</p><a class="text-link" href="#/focus">Explore the focus ${icon('arrow')}</a></section><section class="about-card"><p class="eyebrow">THE MOTIVATION</p><h2>Change deserves a conversation.</h2><p>The founder’s concern is that AI and other major changes could concentrate power while disrupting the ways people earn a living and influence decisions.</p><p>That is a reason to ask better questions, not a prediction treated as certainty. OurVoice makes room for different answers and for evidence that challenges the starting assumptions.</p></section><section class="about-card"><p class="eyebrow">FUNDING & INDEPENDENCE</p><h2>Keep the arrangements visible.</h2><p>This is a founder-led project. Jim Mitchell is the owner and the community pilot’s initial sole moderator. This notebook has no advertising or paid ranking.</p><p>Funding, ownership and any relevant interests should remain visible as the project develops. Detailed funding accounts have not been supplied for this build.</p></section><section class="about-card"><p class="eyebrow">A CONSTRUCTIVE SPACE</p><h2>Challenge the idea. Respect the person.</h2><p>No rage bait, personal abuse or manufactured participation. Bring a clear claim, the reasons behind it and the strongest fair counterpoint. You are allowed to disagree — and to change your mind.</p><a class="text-link" href="#/real">Keeping it real ${icon('arrow')}</a></section></div><section class="panel panel-muted" id="privacy"><p class="eyebrow">PRIVACY · NOTEBOOK & COMMUNITY</p><h2>Choose what you share.</h2><div class="two-col"><div><h3>Your private notebook</h3><p>Here you can explore starter statements, record and revise your reception, mark your own beliefs with TriMarc, write private ideas, save reading items and export or restore a journal.</p><p>This notebook contains no analytics, advertising scripts or artificial participants. Its entries stay in this browser and are not uploaded. Clearing browser data can remove them, so keep a backup if you need one.</p></div><div><h3>The separate Community service</h3><p>Community uses sign-in and shared storage for membership applications, submitted contributions and moderation. It is currently an owner preview; public membership has not opened.</p><p>Following the Community link does not transfer your journal or apply for membership. When wider participation opens, you will choose what to submit there for review and whether to include a Reception in community totals.</p></div></div><p class="legal-note">GitHub and the community service’s host may process ordinary technical access logs. External reading links open publishers’ websites under their own privacy policies. This notebook and Community do not automatically synchronise your private journal.</p><div class="action-group"><a href="#/voice" class="btn btn-secondary">Manage my notebook ${icon('arrow')}</a><a href="#/community" class="btn btn-quiet">About the community pilot</a></div></section><section class="panel"><h2>A note on community results</h2><p>Shared Reception totals are an opt-in feature of Community. They describe participating members, not the whole population. Your notebook responses are not included automatically.</p><p>The five Reception choices remain separate categories. OurVoice will not turn them into an unexplained average or treat a high score as a measure of a person’s worth.</p></section>`;
}
function missingPage() {
  return `<div class="empty-state"><div class="empty-icon">${icon('explore')}</div><h1>This idea isn’t here.</h1><p>A personal idea is available only on the device where it was saved, or after restoring its backup.</p><a class="btn btn-primary" href="#/explore">Explore the ideas ${icon('arrow')}</a></div>`;
}
function render(scroll=false) {
  const {page,id}=route();
  const preserveMoneyScroll = page === 'money' && lastRenderedPage === 'money';
  let content;
  if (page==='explore') content=explorePage();
  else if (page==='pillars') content=renderPillarsPage(id,accountabilityMode);
  else if (page==='systems') content=renderSystemPage(id,PILLARS,accountabilityMode);
  else if (page==='visual-key') content=visualLegend();
  else if (page==='explain') content=renderGuidePage(id);
  else if (page==='focus') content=renderFocusPage(id||'overview');
  else if (page==='real') content=renderTrustPage();
  else if (page==='community') content=communityPage();
  else if (page==='money') content=renderMoneyPage(id||'');
  else if (page==='idea') content=detailPage(id);
  else if (page==='perspectives') content=perspectivesPage();
  else if (page==='power') content=powerPage();
  else if (page==='trimarc') content=trimarcPage();
  else if (page==='voice') content=voicePage();
  else if (page==='about') content=aboutPage(id);
  else content=missingPage();
  app.innerHTML=header(page)+`<main id="main" class="page-shell" tabindex="-1">${content}</main>`+footer();
  glossarize(app);
  const titles={explain:id==='trimarc'?'TriMarc explained':'Reception explained',systems:resolveSystem(id)?.node?.[1]||'Systems and accountability','visual-key':'Visual language & key',pillars:'Ten pillars of human prosperity',explore:'Ideas worth considering',focus:'Natural monopolies',real:'Keeping it real',community:'Community pilot',money:'Follow the money',idea:findIdea(id)?.title||'Idea',perspectives:'The reading room',power:'Who holds power?',trimarc:'The TriMarc',voice:'My voice',about:'Our purpose'};
  document.title=`${titles[page]||'A space for considered ideas'} — OurVoice`;
  if (scroll && !preserveMoneyScroll) { window.scrollTo({top:0,behavior:'instant'}); document.querySelector('#main').focus({preventScroll:true}); }
  if (page==='about'&&id==='privacy'&&scroll) document.querySelector('#privacy')?.scrollIntoView();
  lastRenderedPage = page;
}
function openModal(title,body,footer='') {
  pendingImport = null;
  if (modal.open) modal.close();
  modal.innerHTML=`<div class="modal-header"><h2 id="modal-title">${e(title)}</h2><button class="icon-btn close-modal" data-action="close-modal" aria-label="Close dialog">${icon('close')}</button></div><div class="modal-body">${body}</div>${footer?`<div class="modal-footer">${footer}</div>`:''}`;
  modal.setAttribute('aria-labelledby','modal-title');
  modal.showModal();
}
function ideaEditor(id='') {
  const idea=state.ideas.find(i=>i.id===id)||{};
  openModal(id?'Develop your idea':'Start with one considered idea',`<p class="section-subtitle">A clear proposition. Your reasoning. Room for a fair counterpoint. This draft stays on your device.</p><form id="idea-form" data-id="${e(id)}" novalidate><label class="field"><span class="field-label">Your statement</span><input name="title" minlength="12" maxlength="180" required value="${e(idea.title||'')}" placeholder="One clear idea you want people to consider"><span class="field-help">12–180 characters. A claim someone can discuss, rather than a slogan.</span><span class="field-error" data-error="title"></span></label><label class="field"><span class="field-label">Topic</span><select name="topic">${TOPICS.filter(t=>t.id!=='all').map(t=>`<option value="${t.id}" ${idea.topic===t.id?'selected':''}>${e(t.label)}</option>`).join('')}</select></label><label class="field"><span class="field-label">Your reasoning</span><textarea name="rationale" rows="5" minlength="40" maxlength="5000" required placeholder="Why do you hold this view? What evidence or experience informs it?">${e(idea.rationale||'')}</textarea><span class="field-help">At least 40 characters. Separate what you know from what you infer.</span><span class="field-error" data-error="rationale"></span></label><label class="field"><span class="field-label">A fair counterpoint <span class="text-muted">Optional</span></span><textarea name="counterpoint" rows="3" maxlength="5000" placeholder="How might a thoughtful person disagree?">${e(idea.counterpoint||'')}</textarea><span class="field-error" data-error="counterpoint"></span></label><div class="form-grid"><label class="field"><span class="field-label">Source title <span class="text-muted">Optional</span></span><input name="sourceTitle" maxlength="180" value="${e(idea.sourceTitle||'')}" placeholder="Name of the source"><span class="field-error" data-error="sourceTitle"></span></label><label class="field"><span class="field-label">Source link <span class="text-muted">Optional</span></span><input type="url" name="sourceUrl" maxlength="2048" value="${e(idea.sourceUrl||'')}" placeholder="https://"><span class="field-error" data-error="sourceUrl"></span></label></div><label class="check-row"><input type="checkbox" name="considered" required><span>I am making a considered contribution and addressing ideas respectfully.</span></label><span class="field-error" data-error="considered"></span><p class="field-error" id="idea-error" role="alert"></p><div class="form-actions"><button type="submit" class="btn btn-primary">${icon('check')}${id?'Save changes':'Save my private idea'}</button><button type="button" class="btn btn-quiet" data-action="close-modal">Cancel</button></div><p class="legal-note">No public posting happens here. You can add your TriMarc after saving.</p></form>`);
  modal.querySelector('[name="title"]').focus();
}
function showHistory(id) {
  const idea=findIdea(id), saved=state.positions[id];
  if (!idea||!saved) return;
  const entries=[...saved.history,{value:saved.value,reason:saved.reason,updatedAt:saved.updatedAt}].reverse();
  openModal('How your thinking has developed',`<p class="lede">${e(idea.title)}</p><ol class="history-list">${entries.map((entry,i)=>`<li class="history-entry"><span class="timeline-dot" aria-hidden="true"></span><div><span class="saved-position" data-value="${entry.value}">${e(positionLabel(entry.value))}</span>${i===0?' <span class="pill pill-muted">Current</span>':''}<p class="field-help">${dateLabel(entry.updatedAt)} · ${timeLabel(entry.updatedAt)}</p><p>${entry.reason?e(entry.reason):'<span class="text-muted">No reasoning recorded at this point.</span>'}</p></div></li>`).join('')}</ol><p class="legal-note">Up to 30 earlier entries are retained for each statement. The history records changes to your reception and reasoning.</p>`);
}
function download(name,content,type='application/json') {
  const url=URL.createObjectURL(new Blob([content],{type}));
  const a=document.createElement('a'); a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast('Copied to your clipboard.'); }
  catch { openModal('Copy this text',`<label class="field"><span class="field-label">Select and copy</span><textarea rows="6" readonly>${e(text)}</textarea></label>`); const box=modal.querySelector('textarea');box.focus();box.select(); }
}
const MEETUP_GUIDE=`# OurVoice — Keeping it real\n\n## A first constructive conversation (45 minutes)\n\nChoose an accessible public venue. Make attendance optional. Tell people what the meeting is for and who is hosting. Do not publish anyone’s name, photograph, contact details or views without their permission. Offer another way to contribute for people who cannot attend.\n\n### Ground rules\nEvery voice belongs to a person. No personal attacks or rage bait. Disagree with ideas respectfully. Distinguish facts, interpretation and uncertainty. Nobody has to disclose their legal name publicly, agree, vote or speak. Changing your mind is welcome.\n\n### 0–5 minutes: Welcome\nExplain the purpose, access arrangements, privacy and ground rules. Choose a facilitator and note-taker with the group’s agreement.\n\n### 5–15 minutes: One statement and its evidence\nUse one clear proposition about an essential service or natural monopoly. Read the reasoning and sources. Name what remains uncertain.\n\n### 15–30 minutes: Different perspectives\nGive people equal space to speak or pass. Ask each person to describe a fair counterpoint. Avoid attributing motives.\n\n### 30–40 minutes: Shared questions\nWhat can we agree needs answering? Who operates the system, who regulates it and who answers publicly? What evidence should we seek next?\n\n### 40–45 minutes: Private reflection\nInvite people to record a reception or TriMarc privately if they wish. Agree whether any anonymised summary may be shared and what the next useful step is.\n\n## After the conversation\nRecord questions and sources rather than claiming a representative vote. Obtain agreement before sharing a summary. Do not create public attendance lists. A meetup is a way to build trust, not a guarantee of another person’s identity or intentions.\n\nOurVoice Community is currently an owner preview. This notebook guide does not book a venue, invite participants or create an event. Future meet-up proposals will be reviewed in the Community service before publication.\n`;
async function handleAction(event) {
  const control=event.target.closest('[data-action]');
  if (!control || control.disabled) return;
  const {action,id,code:codeValue}=control.dataset;
  event.preventDefault();
  try {
    if (action==='glossary') openGlossary(id,control);
    else if (action==='guide-pdf') downloadGuidePDF(id);
    else if (action==='new-idea') ideaEditor();
    else if (action==='edit-idea') ideaEditor(id);
    else if (action==='close-modal') modal.close();
    else if (action==='scroll-ideas') document.querySelector('#ideas')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    else if (action==='bookmark') { const saved=!state.bookmarks.includes(id);persist(toggleBookmark(state,id),saved?'Added to your reading list.':'Removed from your reading list.');render(); }
    else if (action==='topic') {topic=control.dataset.topic;render(); document.querySelector(`[data-action="topic"][data-topic="${topic}"]`)?.focus({preventScroll:true});}
    else if (action==='explore-topic') {topic=control.dataset.topic;query='';navigate('#/explore');}
    else if (action==='reset-search') {topic='all';query='';render();document.querySelector('#idea-search')?.focus({preventScroll:true});}
    else if (action==='journal-tab') {journalTab=control.dataset.tab;render();document.querySelector(`[data-tab="${journalTab}"]`)?.focus({preventScroll:true});}
    else if (action==='power-role') {powerRole=id;render();document.querySelector(`[data-action="power-role"][data-id="${id}"]`)?.focus({preventScroll:true});}
    else if (action==='fiscal-view') {const y=window.scrollY;fiscalMode=id;fiscalSelected='';render();requestAnimationFrame(()=>{window.scrollTo(0,y);document.querySelector(`[data-action="fiscal-view"][data-id="${id}"]`)?.focus({preventScroll:true});});}
    else if (action==='fiscal-node') {const y=window.scrollY;fiscalSelected=fiscalSelected===id?'':id;render();requestAnimationFrame(()=>{window.scrollTo(0,y);document.querySelector(`[data-action="fiscal-node"][data-id="${id}"]`)?.focus({preventScroll:true});});}
    else if (action==='sector-select') {const y=window.scrollY;sectorSelection=id;sectorMarket='';render();requestAnimationFrame(()=>{window.scrollTo(0,y);document.querySelector(`[data-action="sector-select"][data-id="${id}"]`)?.focus({preventScroll:true});});}
    else if (action==='sector-market') {const y=window.scrollY;sectorMarket=id;render();requestAnimationFrame(()=>{window.scrollTo(0,y);document.querySelector(`[data-action="sector-market"][data-id="${id}"]`)?.focus({preventScroll:true});});}
    else if (action==='account-mode') {const y=window.scrollY;accountabilityMode=id;render();requestAnimationFrame(()=>{window.scrollTo(0,y);document.querySelector(`[data-action="account-mode"][data-id="${id}"]`)?.focus({preventScroll:true});});}
    else if (action==='sector-history') {const y=window.scrollY;sectorHistory=!sectorHistory;render();requestAnimationFrame(()=>{window.scrollTo(0,y);document.querySelector('[data-action="sector-history"]')?.focus({preventScroll:true});});}
    else if (action==='money-node') {
      const scroll = {top:window.scrollY,left:window.scrollX,behavior:'instant'};
      const focusSelector = control.classList.contains('money-choice') ? `.money-choice[data-id="${id}"]` : id ? `.money-svg-node[data-id="${id}"]` : '.money-reset';
      history.replaceState(null,'',id?`#/money/${encodeURIComponent(id)}`:'#/money');
      render();
      requestAnimationFrame(()=>{window.scrollTo(scroll);document.querySelector(focusSelector)?.focus({preventScroll:true});});
    }
    else if (action==='history') showHistory(id);
    else if (action==='remove-reception') {persist(removePosition(state,id),'Your reception was cleared.');render();}
    else if (action==='remove-belief') {
      let next=removeBelief(state,id);
      if (isOwn(id)) next=updateIdea(next,id,{trimarc:null});
      persist(next,'Your TriMarc marker was removed.');render();
    }
    else if (action==='belief-builder') {triTarget=id;tri={force:null,scale:null,enforcement:null,consent:null,...(state.beliefs[id]||findIdea(id)?.trimarc||{})};triExample=false;navigate(`#/trimarc/${encodeURIComponent(id)}`);}
    else if (action==='example-code') {tri=decodeTrimarc(codeValue);triExample=true;render();document.querySelector('.trimarc-builder')?.scrollIntoView({block:'start'});}
    else if (action==='clear-code') {tri={force:null,scale:null,enforcement:null,consent:null};triExample=false;render();}
    else if (action==='copy-code') {await copyText(`${encodeTrimarc(tri)} — ${describeTrimarc(tri)}`);}
    else if (action==='save-belief') {
      const settings=normaliseTrimarc(tri);
      let next=setBelief(state,id,settings);
      if (isOwn(id)) next=updateIdea(next,id,{trimarc:settings});
      persist(next,'Your TriMarc was saved separately from your reception.');
      navigate(`#/idea/${encodeURIComponent(id)}`);
    }
    else if (action==='export') {download('OurVoice-my-journal.json',exportState(state));toast('Your journal backup is ready.');}
    else if (action==='import') document.querySelector('#import-file').click();
    else if (action==='restore-confirm') {
      if (!pendingImport) return;
      const before=exportState(state);
      download('OurVoice-before-restore.json',before);
      const next=pendingImport;pendingImport=null;
      tri={force:null,scale:null,enforcement:null,consent:null};triTarget='';triExample=false;persist(next,'Your journal was restored. A backup of the previous journal was also downloaded.');modal.close();render();
    }
    else if (action==='confirm-delete-idea') {
      const idea=findIdea(id);if(!idea)return;
      openModal('Remove this private idea?',`<p>${e(idea.title)}</p><p>This will also remove the reception, history and belief marker associated with this idea from this device.</p>`,`<button class="btn btn-secondary" data-action="close-modal">Keep idea</button><button class="btn btn-danger" data-action="delete-idea" data-id="${e(id)}">Remove idea</button>`);
    }
    else if (action==='delete-idea') {persist(deleteIdea(state,id),'Your private idea was removed.');modal.close();render();}
    else if (action==='confirm-clear') {
      openModal('Clear your journal from this device?',`<p>This removes your saved receptions, reasoning, beliefs, reading list and personal ideas from this browser.</p><p>You can export a backup first. The app’s starter statements will remain.</p>`,`<button class="btn btn-secondary" data-action="export">${icon('download')}Export a backup</button><button class="btn btn-quiet" data-action="close-modal">Cancel</button><button class="btn btn-danger" data-action="clear-all">Clear this device</button>`);
    }
    else if (action==='clear-all') {tri={force:null,scale:null,enforcement:null,consent:null};triTarget='';triExample=false;persist(createEmptyState(),'Your journal was cleared from this device.');modal.close();render();}
    else if (action==='meetup-guide') {download('OurVoice-first-meetup-guide.md',MEETUP_GUIDE,'text/markdown;charset=utf-8');toast('Your meet-up guide is ready. No event has been scheduled.');}
  } catch(error) {toast(error.message||'That change could not be completed. Please try again.');}
}
app.addEventListener('click',handleAction);
app.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&event.target.matches?.('.ov-fiscal-graphic-item[data-action="fiscal-node"]')){event.preventDefault();event.target.click();}});
new MutationObserver(()=>glossarize(modal)).observe(modal,{childList:true,subtree:true});
modal.addEventListener('click',handleAction);
modal.addEventListener('click',event=>{if(event.target===modal){const rect=modal.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)modal.close();}});
modal.addEventListener('close',()=>{if(!modal.open)pendingImport=null;});
document.querySelector('.skip-link').addEventListener('click',event=>{event.preventDefault();document.querySelector('#main')?.focus();});
app.addEventListener('input',event=>{
  if(event.target.id==='idea-search') {query=event.target.value;document.querySelector('#idea-results').innerHTML=exploreResults();document.querySelector('#result-count').textContent=`${filteredIdeas().length} ideas to explore`;glossarize(document.querySelector('#idea-results'));}
});
app.addEventListener('change',async event=>{
  const input=event.target;
  if(input.name==='reception') {
    const value=Number(input.value);
    for(const label of document.querySelectorAll('.reception-option')) label.classList.toggle('selected',Number(label.dataset.value)===value);
    document.querySelector('#reception-description').textContent=POSITIONS.find(p=>p.value===value).description;
  }
  if(input.dataset.axis) {
    const axis=input.dataset.axis;
    tri={...tri,[axis]:input.value};triExample=false;
    if(axis==='enforcement'&&!['D','E'].includes(input.value)) tri.consent=null;
    render();document.querySelector(`[name="axis-${axis}"][value="${input.value}"]`)?.focus({preventScroll:true});
  }
  if(input.name==='consent') {tri={...tri,consent:Number(input.value)};triExample=false;render();document.querySelector(`[name="consent"][value="${input.value}"]`)?.focus({preventScroll:true});}
  if(input.id==='import-file') {
    const file=input.files?.[0];if(!file)return;
    try {
      if(file.size>2_000_000) throw new Error('This backup is too large. Choose an OurVoice JSON file smaller than 2 MB.');
      const next=importState(await file.text());
      openModal('Restore this journal?',`<p>The backup contains <strong>${Object.keys(next.positions).length} receptions</strong>, <strong>${Object.keys(next.beliefs).length} belief markers</strong>, <strong>${next.bookmarks.length} reading items</strong> and <strong>${next.ideas.length} personal ideas</strong>.</p><p>Restoring replaces the journal on this device. A backup of your current journal will be downloaded first.</p>`,`<button class="btn btn-secondary" data-action="close-modal">Cancel</button><button class="btn btn-primary" data-action="restore-confirm">Restore journal</button>`);
      pendingImport=next;
    } catch(error) {toast(error.message||'That file could not be restored.');}
    input.value='';
  }
});
async function handleSubmit(event) {
  event.preventDefault();
  const form=event.target;
  try {
    const data=new FormData(form);
    if(form.id==='reception-form') {
      const raw=data.get('reception');
      if(raw===null) {toast('Choose a reception before saving.');return;}
      persist(setPosition(state,form.dataset.id,Number(raw),String(data.get('reason')||'')),'Your reception and reasoning were saved.');render();
    }
    if(form.id==='decode-form') {
      try {tri=decodeTrimarc(String(data.get('code')||''));triExample=true;render();document.querySelector('.trimarc-builder').scrollIntoView({block:'start'});}
      catch(error) {document.querySelector('#decode-error').textContent=error.message;}
    }
    if(form.id==='idea-form') {
      const values=Object.fromEntries(data.entries());
      const validation=validateIdea(values);
      if(!data.has('considered')) {validation.valid=false;validation.errors.considered='Please confirm you are making a considered contribution.';}
      for(const element of form.querySelectorAll('[data-error]')) element.textContent=validation.errors[element.dataset.error]||'';
      if(!validation.valid) {form.querySelector('#idea-error').textContent='Please check the highlighted fields.';form.querySelector(`[name="${Object.keys(validation.errors)[0]}"]`)?.focus();return;}
      const editedId=form.dataset.id;
      const next=editedId?updateIdea(state,editedId,values):addIdea(state,values);
      const id=editedId||next.ideas[0].id;
      persist(next,editedId?'Your idea was updated.':'Your idea was saved privately on this device.');modal.close();navigate(`#/idea/${encodeURIComponent(id)}`);
    }
  } catch(error) {const errorElement=form.querySelector('[role="alert"]');if(errorElement)errorElement.textContent=error.message;else toast(error.message);}
}
app.addEventListener('submit',handleSubmit);
modal.addEventListener('submit',handleSubmit);
window.addEventListener('hashchange',()=>{
  const current=route();
  if(current.page==='trimarc'&&current.id!==triTarget) {
    triTarget=current.id;
    tri={force:null,scale:null,enforcement:null,consent:null,...(state.beliefs[current.id]||findIdea(current.id)?.trimarc||{})};
    triExample=false;
  }
  if(current.page!=='trimarc') triTarget='';
  if(modal.open)modal.close();
  render(true);
});
window.addEventListener('storage',event=>{if(event.key===STORAGE_KEY){state=loadState();render();toast('Your journal was updated in another tab.');}});
const first=route();
if(first.page==='trimarc'&&first.id){triTarget=first.id;tri={...tri,...(state.beliefs[first.id]||findIdea(first.id)?.trimarc||{})};}
render();
