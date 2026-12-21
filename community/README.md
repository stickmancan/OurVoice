# OurVoice community pilot

**Constructive social media. Boring, considered and useful. Every voice belongs to a person.**

This is the shared community service for [OurVoice](https://github.com/stickmancan/OurVoice). It adds persistent membership applications, considered contributions, separate reception categories, human review and optional community gatherings. The existing [GitHub Pages app](https://stickmancan.github.io/OurVoice/) remains the private notebook and sourced reading space.

## Current audience

The initial native deployment is an **owner-only pilot**. It is for the founder to inspect before opening access. Registration and publication controls are implemented, but this is not a claim that a public community has already formed. No members, posts, votes or meetings are seeded as activity.

Sites requires an explicit audience decision before changing the newly registered service from private to public. Do not widen the audience through code, deployment scripts or credentials. Source publication in GitHub does not change the service audience.

## How participation works

1. Sign in through the hosting platform's ordinary Sign in with ChatGPT flow.
2. Choose a display name, introduce yourself and accept the community conduct expectations.
3. The founder conducts an actual introduction and records a membership decision.
4. Approved members can submit a statement, its reasoning, a fair counterpoint and sources. A human reviews each contribution before publication.
5. Replies are considered questions, evidence or counterpoints and also pass through review.
6. A member may record Object, Tolerate, Accept, Endorse or Celebrate. Inclusion in community totals requires a separate choice. TriMarc remains a marker for the author's own belief.

Sign-in establishes an account identity. It does not establish that a person has completed an introduction. Software is not allowed to act as a member, and the app does not certify that any verification process is infallible.

## TriMarc

TriMarc is a main navigation destination at `#/trimarc`, with a prominent introduction on the conversation page. The native guide explains the founder's three independent markers in order: **Force (certainty), Scale, Enforcement**. It links to the original PDF and provides a guided builder and plain-language code readings.

The statement form uses the same guided controls. They start unselected and remain optional. Enforcement D/E requires an explicit consent digit, including a valid zero; changing to A/B/C clears it. A completed code is included only in the statement the member explicitly submits for review. The guide itself does not save a belief or upload the separate notebook.

`lib/trimarc/model.mjs` preserves the notebook's canonical `trimarc.js` model. Keep both copies aligned with the founder-supplied framework. The regression tests cover all 375 valid codes and incomplete draft transitions. Reception is always separate and is never inferred from a TriMarc.

## Identity and authority

Hosted identity comes from Sites. The production application does not implement its own OAuth flow, passwords or tokens. Every write and private read is authorised on the server.

The founder email is configured as the private runtime secret `OURVOICE_OWNER_EMAIL`, using the owner identity supplied by the hosting platform. The first authenticated identity that matches it is bound persistently as the owner. An arbitrary first visitor cannot claim administration. Private introductions, reports and review reasons are not included in public feeds.

No secrets belong in GitHub, the hosting manifest, the browser bundle or local documentation. The stable per-site user ID is used for record ownership; a supplied display name is never an authentication source.

## Data and privacy

Community records are stored in Cloudflare D1 through Sites. The schema and ordered migrations live in `db/schema.ts` and `drizzle/`. Request handlers never create or alter tables.

The GitHub Pages journal uses separate browser storage. Visiting Community or signing in never imports its drafts, reflections, reception history or bookmarks. Sharing is a deliberate new submission; it does not publish a whole notebook.

This pilot provides account export and withdrawal controls for published contributions and shared reception. The owner must keep moderation arrangements, contact and data handling information current before inviting a wider community. The code is not a legal compliance certification.

## Development and validation

Use Node 22.13 or later and the checked-in lockfile. The supplied Sites helpers retain the platform identity, Worker and database integrations.

```sh
npm ci
npm run dev
npm run db:generate
npm run build
```

On managed ChatGPT workspaces use the Sites skill's installation, preview and publication helpers. The local preview database and the production database are separate. Generate, inspect and commit migrations before publication; do not rewrite an applied migration.

The API contract is in `lib/community/API.md`. Tests exercise permissions, privacy boundaries, explicit consent, valid zero reception, moderation transitions and ownership against a real temporary SQLite database. Test identities are local test fixtures and are never uploaded as community members.

## Deployment

The repository's `.openai/hosting.json` declares this Site and its `DB` binding. Publish through Sites, preserving its current audience. The build packages the D1 migrations and the Worker. Store publication receipts separately from source; do not commit credentials or runtime database state.

The outer GitHub project keeps the product name **OurVoice** and links to this service. The community is server backed; GitHub Pages continues to serve the static notebook.
