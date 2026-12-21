# OurVoice

**Constructive social media. Boring, considered and useful. Every voice belongs to a person.**

OurVoice is an early, working web app for exploring ideas about essential services, natural monopolies and public accountability. It combines considered statements, a separate reception ladder, the founder's TriMarc framework, sourced explanations and interactive money flows.

- **Live app:** https://stickmancan.github.io/OurVoice/
- **Repository:** https://github.com/stickmancan/OurVoice
- **Version:** 0.1.0, 21 December 2026

## What this version does

- Explores electricity networks, gas networks, water, rail infrastructure and broadband bottlenecks, with primary-source links and carefully scoped UK jurisdictions.
- Distinguishes the operator, owner, regulator, funding and public accountability for each sector.
- Offers eight original starter statements with reasoning, a fair counterpoint and supporting reading.
- Records **Object −1 / Tolerate 0 / Accept 1 / Endorse 2 / Celebrate 3**, with a reason and a history of changes. Unanswered is separate from zero.
- Keeps **Reception** of other ideas separate from **TriMarc** markers for one's own belief.
- Builds and decodes all 375 valid TriMarc combinations. Enforcement D/E requires an explicit consent digit; A/B/C use three letters.
- Provides a proportional, selectable four-stage Sankey diagram with an accessible table. The £100 model is explicitly illustrative, balances at every stage and never claims to be an official budget.
- Saves private ideas, reading lists, receptions and beliefs in the current browser. Supports JSON backup and restore with validation and a pre-restore backup.
- Explains the real-people-only principle, civil conduct, future community safeguards and optional real-world meet-ups. Includes a downloadable 45-minute meet-up guide.
- Offers responsive layouts, keyboard controls, visible focus, reduced-motion support, native dialogs and print styles.

## Honest scope

This is a **personal working preview**, not a launched shared social network. There is no shared membership, public posting, remote database, live news feed, community vote or verified-human badge. There are no artificial members or simulated activity counters. All initial statements are labelled examples.

Journal entries remain in this browser. They do not automatically sync across devices and can be lost if browser data is cleared. Export a backup when needed. The application makes no analytics requests and sends no journal contents to a server; the web host may retain ordinary access logs. External source links open the publishers' sites.

A shared community requires human verification, moderation/reporting/appeals, privacy arrangements and a separate persistent data service before it opens. “People only” is the participation rule; the preview does not falsely certify an operational bot-detection system.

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

See [deployment instructions](docs/deployment.md).

## Main files

| File | Purpose |
|---|---|
| `app.js` | Views, hash routing, forms and interactions |
| `model.js` | Validated private journal state, history and backup/restore |
| `trimarc.js` | Faithful TriMarc notation, validation and decoding |
| `data.js` | Original starter statements, reading packs and civic map |
| `natural.js` | Natural-monopoly focus with primary-source references |
| `money.js`, `money.css` | Balanced illustrative Sankey and accessible data table |
| `trust.js` | Keeping it real, constructive conduct and meet-up principles |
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
