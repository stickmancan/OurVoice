# OurVoice

**Constructive social media. Boring, considered and useful. Every voice belongs to a person.**

OurVoice is an early, working web app organised around ten pillars of human prosperity, examined with six consistent questions. Natural monopolies remain a supporting explanation of some networks, alongside public accountability, the founder's TriMarc framework and interactive money flows. It combines considered statements, a separate reception ladder, the founder's TriMarc framework, sourced explanations and interactive money flows.

- **Notebook and guide:** https://stickmancan.github.io/OurVoice/
- **Community owner preview:** https://ourvoice-community.stickmancan.chatgpt.site (owner access only; public membership is not open)
- **Community TriMarc guide:** https://ourvoice-community.stickmancan.chatgpt.site/#/trimarc
- **Repository:** https://github.com/stickmancan/OurVoice
- **Version:** 0.4.1, 24 December 2026

## Universal question references (December 2026)

The **ten pillars retain numbers 01–10**, while the **six consistent analytical questions use lowercase a–f** on each pillar page and in the overview. Each question card also displays a stable, human-readable reference such as **01.c** (Water: Who owns and controls it?) or **08.d** (Health & Wealth: Who pays and who benefits?). These are editorial references, not a replacement for existing pillar URLs.\n\n## Public-money Sankey and accessible glossary (December 2026)

**Power & Money → Responsibilities** now places the UK public-finances Sankey immediately ahead of *Power, Providers & the Ten Pillars*. Use **By purpose**, **By spending sector**, or **Current vs capital** to explore alternative, clearly labelled statistical classifications. Tax, other-receipt and borrowing flows come from OBR's October 2026 outlook; functional expenditure from HM Treasury's November 2026 release, and the sector split from PESA 2026's earlier release vintage. These different vintages are explicitly identified. Every flow has a cash value, context, source and keyboard-usable selection, with a data-list alternative to the proportional chart. The chart does **not** claim any particular tax pays for any particular service or conflate the Civil Service with central government as a whole.

Across normal page prose, **Reception** and **TriMarc** are highlighted clickable terms with the same low-fi explanatory dialog. The main TriMarc navigation link continues to open its existing builder, with a separate **?** for explanation. The full standalone guides are at `#/explain/reception` and `#/explain/trimarc`. Both guides cross-link to one another in the intended sequence (Reception first), explain consent and privacy, and offer direct on-device PDF download generated without external scripts, cookies or server uploads. The original founder-supplied TriMarc PDF remains available.

Official data sources:
- [OBR October 2026 economic and fiscal outlook](https://www.gov.uk/government/publications/october-2026-economic-and-fiscal-outlook/economic-and-fiscal-outlook-october-2026)
- [HM Treasury November 2026 Public Spending Statistics](https://www.gov.uk/government/statistics/public-spending-statistics-release-november-2026/public-spending-statistics-november-2026)
- [HM Treasury PESA 2026](https://www.gov.uk/government/statistics/public-expenditure-statistical-analyses-2026)

## Nested systems and accountability (December 2026)

The Ten Pillars remain fixed and numbered. Each can contain expandable systems and submarkets without inventing extra pillars. For example:

`08 · Health & Wealth › Wealth › Banking & Finance › Payments & infrastructure`

The canonical hash route is `#/systems/health-wealth%2Fwealth%2Fbanking`. A live breadcrumb keeps the pillar and every intermediate subsystem visible. It has five financial subareas: retail banking, payments, lending, capital markets and pensions. Banking and Finance is primarily located under Wealth, with explicit cross-pillar relationships to Housing, Energy and Communications instead of duplicated records.

All ten pillar pages have interactive illustrative **Authority / Money / Accountability** diagrams. Selecting a relationship type filters the directed connections; each arrow is labelled, not inferred from colour alone. Banking also has a distinct map separating HM Treasury, Bank of England/PRA, FCA/PSR, regulated firms and customer redress. These views explain institutional roles and are not legal maps or current company directories. The existing sourced provider comparisons, TriMarc, personal notebook and community pilot remain separate and unchanged.

## Visual Language v1 (December 2026)

A shared semantic layer in `visual-language.js` now renders reusable numbered pillar badges, operator-role badges, ownership verification, network characteristics, and metric icons. The visual key at `#/visual-key` explains all symbols and their interpretive limits. Role and ownership are independent: **ownership unverified is not private ownership**. Evidence links, market scope, accounting periods, market shares, turnover and profit/loss have distinct icons and labels.

The new language is used in the responsibility-to-pillar links and provider-market explorer, while the public home/pillars pages retain their existing fixed numbered identities. Visual components are responsive, use accessible labels and avoid decorative reliance on colour alone. Standalone preview builds include the component and stylesheet.

## Pillar-to-provider explorer (December 2026)

The Power & Money responsibilities section now links institutions to numbered, icon-labelled pillars. The interactive provider explorer offers Food → GB grocery retailers and farming/processing, and Communication Networks → retail fixed broadband, mobile networks and fixed infrastructure. Market coverage and thresholds are *sector-specific*: grocery market shares are a 12-week spending snapshot; telecoms broadband market shares use a dated Ofcom connections series, not the physical infrastructure market. Every result labels its measurement basis.

Company histories show only same-entity, sourced two-year revenue and statutory profit before tax figures (currently Tesco plc, Sainsbury’s Supermarkets Ltd and BT Group plc). Other entities are shown with unverified financial cells rather than inferred figures. Source links and reporting period accompany records, and accounts from different entities must not be directly interpreted as sector margins.

## Ten pillars of human prosperity

1. Water
2. Energy
3. Food
4. Housing
5. Transport
6. Communication Networks
7. Information & Education
8. **Health & Wealth** (health deliberately first, with separate strands)
9. Security & Justice
10. Community

Every pillar uses the same six questions: what society needs; how it is provided; who owns and controls it; who pays and benefits; resilience and sustainability; and how it could be improved. The home page and primary navigation lead with this framework. Individual pages explain infrastructure and natural-monopoly characteristics only where relevant. TriMarc, reasoned ideas, money flows and the human-only community principles remain part of OurVoice.

## What this version does

- Explores electricity networks, gas networks, water, rail infrastructure and broadband bottlenecks, with primary-source links and carefully scoped UK jurisdictions.
- Distinguishes the operator, owner, regulator, funding and public accountability for each sector.
- Offers eight original starter statements with reasoning, a fair counterpoint and supporting reading.
- Records **Object −1 / Tolerate 0 / Accept 1 / Endorse 2 / Celebrate 3**, with a reason and a history of changes. Unanswered is separate from zero.
- Keeps **Reception** of other ideas separate from **TriMarc** markers for one's own belief.
- Builds and decodes all 375 valid TriMarc combinations. Enforcement D/E requires an explicit consent digit; A/B/C use three letters.
- Provides a proportional, selectable four-stage Sankey diagram with an accessible table. The £100 model is explicitly illustrative, balances at every stage and never claims to be an official budget.
- Saves private ideas, reading lists, receptions and beliefs in the current browser. Supports JSON backup and restore with validation and a pre-restore backup.
- Explains the real-people-only principle, civil conduct, membership introductions, human review and optional real-world meet-ups. Includes a downloadable 45-minute meet-up guide.
- Provides a `#/community` gateway to the separate shared service, clearly labelled as an owner preview. No notebook data is transferred automatically.
- Gives TriMarc a prominent introduction in the Community gateway. The shared app includes its own guided builder and plain-language explanations of authors' markers.
- Offers responsive layouts, keyboard controls, visible focus, reduced-motion support, native dialogs and print styles.

## Notebook and community scope

This GitHub project provides the **private notebook and sourced guide**. It also links to a separate community service that is currently restricted to an **owner preview**. Public membership has not opened. A successful static build or a link to the service does not change that access restriction.

Notebook entries remain in this browser. They do not automatically sync across devices, upload to Community or become public submissions. Clearing browser data can remove them; keep an export when needed. The notebook makes no analytics requests. Hosts may retain ordinary access logs, and external source links open the publishers' sites.

The shared pilot is being checked for sign-in, membership introductions, human approval, contribution review before publication, opt-in aggregate Reception, reports, reconsideration requests and meet-up proposals. Jim Mitchell is the initial sole moderator; an independent appeal is not promised. Sign-in identifies an account, not a verified human. “People only” is a participation rule, not a guarantee of infallible bot exclusion.

At wider launch, approved contributions are intended to be publicly readable, with participation limited to approved members. No artificial members, fabricated conversations or simulated activity are used. The notebook's starter statements remain labelled examples. See [pilot boundaries and moderation](docs/community-launch.md).

## Run locally

Node.js 22 or later is enough. There are no runtime or npm package dependencies.

```sh
npm run dev
```

Open the printed local address (default `http://127.0.0.1:4173`).

```sh
npm test
npm run build
npm start -- --dist
```

The build produces `dist/` for hosting and `OurVoice-preview.html` as a separate portable file. Open the portable file in a current browser; all app modules, styles, the logo and TriMarc PDF are embedded. The hosted version remains the recommended daily-use experience.

If an attachment or file viewer only shows the opening screen, select **Open the live OurVoice app**. This plain link works without the preview running JavaScript and opens the [hosted app](https://stickmancan.github.io/OurVoice/) in your browser.

## Deploy

GitHub Pages is configured to use GitHub Actions. A push to `main` runs the tests, builds the app, uploads the static artifact and deploys it. No API keys are required. Hash routing and relative asset paths support `/OurVoice/` as a project site.

The Community service is deployed separately. This static repository does not contain its database or sign-in service, and publishing a notebook update does not open community access. Keep the owner preview restricted until the owner chooses the wider launch audience.

See [deployment instructions](docs/deployment.md).

## Main files

| File | Purpose |
|---|---|
| `app.js` | Views, hash routing, private forms and the Community gateway |
| `model.js` | Validated private journal state, history and backup/restore |
| `trimarc.js` | Faithful TriMarc notation, validation and decoding |
| `data.js` | Original starter statements, reading packs and civic map |
| `natural.js` | Natural-monopoly focus with primary-source references |
| `money.js`, `money.css` | Balanced illustrative Sankey and accessible data table |
| `trust.js` | Keeping it real, notebook/pilot boundaries and meet-up principles |
| `styles.css`, `icons.js` | Responsive visual system and original vector graphics |
| `assets/TriMarc-of-Political-and-Social-Discourse.pdf` | Founder-supplied two-page framework |
| `scripts/build.mjs`, `scripts/serve.mjs` | Dependency-free build and development server |

## Content and trust

Source links explain factual context; they do not endorse the app's propositions. Facts, proposals and illustrative assumptions are distinguished. The app avoids naming changing officeholders or repeating unverified incident claims. Financial model values are invented for explanation, not current UK accounts. Self-selected community responses must never be presented as a representative national poll.

The TriMarc PDF is the source of the notation. The code explicitly follows its D/E consent rule and keeps the framework's coercion line between B and C. See [TriMarc notes](docs/trimarc.md), [natural-monopoly notes](docs/natural-monopolies.md), [research notes](docs/research-notes.md) and [community launch requirements](docs/community-launch.md).

## Validation

The automated suite covers journal immutability and persistence, corruption and import limits, invalid URLs, safe data shapes, legitimate zero responses, historical records, all valid TriMarc combinations, malformed codes and conservation of money across every Sankey stage. A separate development smoke check exercised 26 rendered routes and the main delegated form/actions. The live browser verified private idea creation, zero reception persistence, explicit TriMarc consent, separate belief storage, backup download and test-data removal. Further real-browser checks are recorded in [validation notes](docs/validation.md).

## Rights

No open-source licence has been selected. The supplied framework and project content retain their respective rights. Public availability of the repository does not by itself grant a licence to reuse the work.
