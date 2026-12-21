// Editorial starter content. These are example propositions, not community results.
// Sources support the factual context; they do not endorse the propositions.
export const SOURCE_CHECKED = '21 December 2026';

export const TOPICS = [
  { id: 'all', label: 'All topics', icon: 'grid' },
  { id: 'energy', label: 'Energy', icon: 'zap' },
  { id: 'water', label: 'Water', icon: 'droplet' },
  { id: 'transport', label: 'Transport', icon: 'bus' },
  { id: 'ai', label: 'AI & work', icon: 'sparkles' },
  { id: 'democracy', label: 'Democracy', icon: 'landmark' },
];

const energySource = {
  title: 'Energy network price controls',
  publisher: 'Ofgem',
  url: 'https://www.ofgem.gov.uk/energy-regulation/how-we-regulate/energy-network-price-controls',
};
const waterSource = {
  title: 'Economic regulation of the water industry',
  publisher: 'House of Commons Library',
  url: 'https://commonslibrary.parliament.uk/research-briefings/cbp-8931/',
};
const busSource = {
  title: 'Setting up a bus franchising scheme',
  publisher: 'Department for Transport',
  url: 'https://www.gov.uk/government/publications/setting-up-a-bus-franchising-scheme/setting-up-a-bus-franchising-scheme--2',
};
const aiSource = {
  title: 'Artificial intelligence and employment',
  publisher: 'Parliamentary Office of Science and Technology',
  url: 'https://post.parliament.uk/research-briefings/post-pn-0757/',
};
const onsSource = {
  title: 'Artificial intelligence in UK businesses',
  publisher: 'Office for National Statistics',
  url: 'https://www.ons.gov.uk/businessindustryandtrade/business/businessservices/articles/artificialintelligenceinukbusinesses/2023to2026',
};
const parliamentSource = {
  title: 'Parliament and the Government',
  publisher: 'UK Parliament',
  url: 'https://www.parliament.uk/about/how/role/relations-with-other-institutions/parliament-government/',
};
const devolutionSource = {
  title: 'Introduction to devolution in the United Kingdom',
  publisher: 'House of Commons Library',
  url: 'https://commonslibrary.parliament.uk/research-briefings/cbp-8599/',
};
const councilsSource = {
  title: 'Understand how your council works',
  publisher: 'GOV.UK',
  url: 'https://www.gov.uk/understand-how-your-council-works',
};
const spendingSource = {
  title: 'Check and approve government spending and taxation',
  publisher: 'UK Parliament',
  url: 'https://www.parliament.uk/budget/?page=1',
};
const railSource = {
  title: 'What we regulate',
  publisher: 'Office of Rail and Road',
  url: 'https://www.orr.gov.uk/about/what-we-do/what-we-regulate',
};

export const IDEAS = [
  {
    id: 'energy-public-benefit',
    title: 'Our energy networks should be judged by the public benefit they deliver.',
    topic: 'energy',
    kicker: 'Essential infrastructure',
    summary: 'Put reliable service, fair costs and long-term resilience at the centre of network investment.',
    rationale: 'We depend on infrastructure that must serve people for decades. An investment decision should explain who benefits, how reliability improves and how costs are shared. Ofgem already links network revenues to defined outcomes; this proposition asks what the public should prioritise within that process.',
    counterpoint: 'Public benefit can mean different things to different people. Vague goals could make investment slower or obscure whether a project offers value for money.',
    question: 'Which three outcomes would you put first, and what would you be willing to pay for them?',
    sources: [energySource],
    featured: true,
  },
  {
    id: 'energy-community-benefit',
    title: 'Communities hosting new energy infrastructure should share directly in its benefits.',
    topic: 'energy',
    kicker: 'Local voice, shared systems',
    summary: 'Explore a fair relationship between national needs and the places that help meet them.',
    rationale: 'The costs and advantages of a national project may fall in different places. A clear community benefit could recognise local disruption and give residents a stake in success. The form of that benefit should be open to discussion rather than assumed.',
    counterpoint: 'Extra payments or local vetoes could increase costs for everyone or delay necessary work. Benefits would need fair criteria rather than depend on which community negotiates hardest.',
    question: 'What would a fair local benefit look like: lower bills, shared ownership, a community fund, or something else?',
    sources: [energySource],
    featured: false,
  },
  {
    id: 'water-reinvestment',
    title: 'Water companies should prioritise service and environmental improvements before dividends.',
    topic: 'water',
    kicker: 'An essential service',
    summary: 'Consider how the interests of households, the environment and investors should fit together.',
    rationale: 'A service people cannot easily do without needs clear priorities. Reinvestment before distributions could strengthen confidence that the system serves its users. In England and Wales, price reviews already balance affordability, financing and service obligations; the question is how those priorities should be enforced.',
    counterpoint: 'Returns can attract the capital needed for improvements. A poorly designed restriction might make finance more expensive without improving service.',
    question: 'What conditions should a company meet before it can distribute profits?',
    sources: [waterSource],
    featured: true,
  },
  {
    id: 'water-citizen-scrutiny',
    title: 'Water customers should have a clearer role in scrutinising investment priorities.',
    topic: 'water',
    kicker: 'Accountability in practice',
    summary: 'Make major spending decisions understandable to the people who rely on the service.',
    rationale: 'Public scrutiny works better when people can see the options, costs and trade-offs. A customer panel could question proposed priorities and publish its reasoning alongside the final decision, while technical experts remain responsible for explaining safety and feasibility.',
    counterpoint: 'A panel can become unrepresentative or add delay. It would need a fair selection process, accessible evidence and a clear relationship with existing regulators.',
    question: 'How would you choose a panel that reflects different customers, including people who rarely take part?',
    sources: [waterSource],
    featured: false,
  },
  {
    id: 'transport-minimum-service',
    title: 'Public bus funding should protect a dependable minimum service.',
    topic: 'transport',
    kicker: 'Connection and opportunity',
    summary: 'Include socially necessary routes, even where passenger numbers are relatively low.',
    rationale: 'A route can matter greatly to someone with no practical alternative. Access to work, education and daily life may justify support beyond ticket revenue. Local authorities have different tools for planning services; the choice of model should follow the outcomes a community wants.',
    counterpoint: 'A fixed budget spent on lightly used routes cannot also improve busy ones. Flexible transport or other approaches might meet some needs more effectively.',
    question: 'How should a minimum service balance accessibility, frequency, affordability and cost?',
    sources: [busSource],
    featured: false,
  },
  {
    id: 'ai-shared-gains',
    title: 'The gains from AI should help fund public services and support people through change.',
    topic: 'ai',
    kicker: 'A future we can shape',
    summary: 'Discuss how technological progress could translate into broadly shared opportunity.',
    rationale: 'If AI creates substantial productivity gains, society could choose to share part of that benefit through services, training or income support. This is a proposal about possible gains, not a prediction that mass unemployment is inevitable. Current evidence leaves important uncertainties about employment effects.',
    counterpoint: 'Measuring AI-specific gains is difficult. New charges could discourage useful investment, and poorly targeted support may not reach those who need it.',
    question: 'Which form of support would you prioritise, and how would you know it was working?',
    sources: [aiSource, onsSource],
    featured: true,
  },
  {
    id: 'ai-worker-voice',
    title: 'Workers should have a voice in how AI changes their jobs.',
    topic: 'ai',
    kicker: 'People and technology',
    summary: 'Consider meaningful participation when new tools reshape tasks and working conditions.',
    rationale: 'People doing a job can bring practical knowledge to the introduction of new tools. Early consultation could identify useful applications, training needs and unintended effects. AI exposure can change tasks without necessarily removing an entire role.',
    counterpoint: 'Consultation needs a clear purpose and timescale. Employers must still make decisions, and different workers may have conflicting preferences about change.',
    question: 'What should meaningful participation include: information, consultation, a negotiated agreement, or a right to refuse?',
    sources: [aiSource],
    featured: false,
  },
  {
    id: 'democracy-closest-level',
    title: 'Decisions should be made as close as practical to the people they affect.',
    topic: 'democracy',
    kicker: 'Voice and responsibility',
    summary: 'Explore subsidiarity: local decisions where possible, wider coordination where necessary.',
    rationale: 'Local knowledge can make decisions more responsive and accountability easier to follow. Some issues also cross boundaries or need common standards. The aim is to explain why each decision belongs at a particular level, rather than assume that one level is always best.',
    counterpoint: 'Local control can create unequal services, duplicate costs or overlook effects on neighbours. Wider institutions may be needed to protect rights and share resources fairly.',
    question: 'Which decision would you move closer to your community, and which safeguards would it still need?',
    sources: [devolutionSource, councilsSource],
    featured: false,
  },
];

export const READING_PACKS = [
  {
    id: 'read-water',
    topic: 'water',
    title: 'Water: who is the system for?',
    summary: 'Explore ownership, regulation, investment and accountability. The main briefing concerns England and Wales; arrangements differ elsewhere in the UK.',
    questions: ['What outcomes should take priority?', 'Who should decide what counts as adequate investment?', 'Would changing ownership also require new accountability arrangements?'],
    sources: [{ ...waterSource, description: 'An introduction to economic regulation, price reviews and the different arrangements across the UK.' }],
  },
  {
    id: 'read-energy',
    topic: 'energy',
    title: 'Energy: the networks we share',
    summary: 'Understand the regulation of Great Britain’s energy networks before weighing reliability, investment and affordability.',
    questions: ['Who should pay for infrastructure needed in the future?', 'Which outcomes should regulators measure?', 'What should be decided locally, and what needs national coordination?'],
    sources: [{ ...energySource, description: 'How Ofgem connects allowed network revenues to incentives, innovation and service outcomes.' }],
  },
  {
    id: 'read-transport',
    topic: 'transport',
    title: 'Transport: connections that matter',
    summary: 'Compare ways of organising services and defining public value. Bus operations and rail infrastructure have different economic and regulatory arrangements.',
    questions: ['What makes a route socially necessary?', 'How should access be weighed against passenger numbers?', 'Which institution can actually change the service?'],
    sources: [
      { ...busSource, description: 'Guidance on local bus franchising in England, including assessment and delivery choices.' },
      { ...railSource, description: 'The rail regulator explains its remit and the distinction between regulation, government policy and funding.' },
    ],
  },
  {
    id: 'read-ai',
    topic: 'ai',
    title: 'AI and work: evidence before certainty',
    summary: 'Separate changes observed today from possible futures. Exposure to AI does not by itself establish that a job will disappear.',
    questions: ['Which claims are observations and which are forecasts?', 'What would convince you to revise your view?', 'How could benefits and transition costs be shared fairly?'],
    sources: [
      { ...aiSource, description: 'Parliamentary research on changing tasks, employment, productivity and the remaining uncertainties.' },
      { ...onsSource, description: 'Survey evidence about AI adoption and reported experiences in UK businesses, with methodological context.' },
    ],
  },
];

export const POWER_ROLES = [
  {
    id: 'parliament',
    title: 'UK Parliament',
    scope: 'UK; responsibilities vary by policy area',
    summary: 'Represents, debates, legislates and scrutinises.',
    decides: 'Makes and changes laws and examines government proposals.',
    funding: 'Authorises taxation and public spending through parliamentary processes.',
    accountability: 'Questions ministers and examines government work through debates and committees.',
    sources: [parliamentSource, spendingSource],
  },
  {
    id: 'government',
    title: 'UK Government',
    scope: 'National responsibilities and England-only responsibilities',
    summary: 'Sets policy and manages public services within its remit.',
    decides: 'Ministers and departments develop policy and make operational decisions within their powers.',
    funding: 'Proposes budgets and spending plans for parliamentary authorisation.',
    accountability: 'Ministers answer to Parliament; responsibilities overlap with devolved and local institutions.',
    sources: [parliamentSource, spendingSource, { title: 'How government works', publisher: 'GOV.UK', url: 'https://www.gov.uk/government/how-government-works' }],
  },
  {
    id: 'devolved',
    title: 'Devolved institutions',
    scope: 'Scotland, Wales and Northern Ireland',
    summary: 'Exercise powers transferred through different national settlements.',
    decides: 'Legislate and govern in devolved areas; reserved matters remain with Westminster.',
    funding: 'Budget responsibilities and revenue powers depend on the relevant settlement.',
    accountability: 'Devolved legislatures scrutinise their governments. Powers differ between nations.',
    sources: [devolutionSource],
  },
  {
    id: 'councils',
    title: 'Local councils',
    scope: 'Local areas; the examples here concern England',
    summary: 'Make local decisions and organise many everyday services.',
    decides: 'Responsibilities depend on the council type. County, district, unitary and parish councils have different roles.',
    funding: 'Sources include council tax, business rates, government grants, and fees and charges.',
    accountability: 'Elected councillors make decisions; officers deliver services. Meeting papers and accounts support public scrutiny.',
    sources: [councilsSource, { title: 'What is local government?', publisher: 'Local Government Association', url: 'https://www.local.gov.uk/about/what-local-government' }],
  },
  {
    id: 'regulators',
    title: 'Sector regulators',
    scope: 'Defined sectors and territories',
    summary: 'Apply specific rules and monitor regulated organisations.',
    decides: 'For example, Ofgem sets energy network controls in Great Britain; Ofwat currently regulates water economics in England and Wales.',
    funding: 'Price controls influence the revenue regulated networks can collect from users.',
    accountability: 'Regulators act within defined powers. Regulation, government policy and service delivery are separate responsibilities.',
    sources: [energySource, waterSource, railSource],
  },
  {
    id: 'providers',
    title: 'Service providers',
    scope: 'The organisations delivering a particular service',
    summary: 'Operate services and maintain the systems people depend on.',
    decides: 'Make delivery and investment decisions within their contracts, licences and regulatory requirements.',
    funding: 'Charges, public support and investment play different roles in different sectors.',
    accountability: 'Check the operator, regulator and public authority separately: ownership alone does not show who can change a decision.',
    sources: [waterSource, energySource, busSource, railSource],
  },
  {
    id: 'scrutiny',
    title: 'Independent scrutiny',
    scope: 'Public spending and delivery',
    summary: 'Provides evidence that helps people and Parliament ask better questions.',
    decides: 'Audit and scrutiny bodies examine performance and make findings or recommendations within their remit.',
    funding: 'Examines how public money is used; does not itself allocate service budgets.',
    accountability: 'The National Audit Office supports parliamentary scrutiny. The Public Accounts Committee can seek evidence and government responses.',
    sources: [{ title: 'Support for Parliament', publisher: 'National Audit Office', url: 'https://www.nao.org.uk/support-for-parliament/' }],
  },
];

// An unranked directory, not an assessment of an outlet's politics or reliability.
export const PUBLISHERS = [
  { name: 'BBC News', url: 'https://www.bbc.co.uk/news', description: 'Open the publisher’s news homepage.' },
  { name: 'The Guardian', url: 'https://www.theguardian.com/uk', description: 'Open the publisher’s UK homepage.' },
  { name: 'Financial Times', url: 'https://www.ft.com/', description: 'Open the publisher’s homepage.' },
  { name: 'The Telegraph', url: 'https://www.telegraph.co.uk/', description: 'Open the publisher’s homepage.' },
];
