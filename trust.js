/** Community principles are proposed launch commitments, not deployed moderation. */
export function renderCommunityPrinciples() {
  return `<section aria-labelledby="community-principles-title">
    <div class="section-head"><div><p class="eyebrow">CONSTRUCTIVE SOCIAL MEDIA</p><h2 id="community-principles-title" class="section-heading">Boring and considered.</h2><p class="section-subtitle">Take your time. Explain your reasoning. Leave room to think again.</p></div></div>
    <div class="principle-grid">
      <article class="principle"><h3>Bring an idea you can explain.</h3><p>A clear statement, honest reasons and a source where a factual claim needs one. Questions and uncertainty belong here too.</p></article>
      <article class="principle"><h3>Disagree with care.</h3><p>Challenge a claim and give your reasons. Personal attacks, intimidation, manipulation and deliberately provocative rage bait have no place here.</p></article>
      <article class="principle"><h3>Be willing to revise.</h3><p>Read the strongest counterpoint. Correct a mistake openly. Changing your mind can be a sign that the conversation is working.</p></article>
    </div>
  </section>`;
}

export function renderTrustPage() {
  return `<div class="page-heading"><div><p class="eyebrow">KEEPING IT REAL</p><h1>Every voice belongs<br>to a person.</h1><p class="page-intro">OurVoice is for people who want to understand one another and build useful ideas. Trust should grow through honest participation, clear standards and the chance to meet.</p></div></div>
    <div class="note"><span aria-hidden="true">ⓘ</span><p><strong>This is a private working preview.</strong> It contains starter statements and views saved on your device. There is no live community feed, verified member directory or shared voting yet.</p></div>
    ${renderCommunityPrinciples()}
    <div class="reading-grid">
      <section class="reading-card"><p class="eyebrow">THE COMMUNITY WE WANT</p><h2>People only. No bots.</h2><p>Every member must be a real person. Software must not hold an account, post, reply or vote as if it were a person. There will be no artificial members and no manufactured conversations.</p><h3>Technology helps. People participate.</h3><p>AI can help us build the platform. It is not a community member. A person must stand behind every contribution, check its claims and be willing to explain their reasoning.</p><p class="legal-note">A rule alone cannot establish that every participant is human. OurVoice will need real controls and accountable moderation before shared participation opens.</p></section>
      <section class="reading-card"><p class="eyebrow">TRUST THAT CAN BE EXAMINED</p><h2>Checks with a fair process.</h2><p>Before community launch, the plan is to combine confirmed email addresses, human onboarding checks and proportionate review of suspicious activity. No single check should be presented as infallible.</p><ul class="question-list"><li>One active participant account per person, with a review route for mistakes and duplicate-account decisions.</li><li>Clear reporting, human moderation and an appeal process, with reasons for decisions.</li><li>Any future verification label must explain exactly what was checked.</li><li>Accessible alternatives and privacy safeguards, without requiring people to publish legal names, identity documents or home addresses.</li></ul><p class="legal-note">These are proposed launch requirements. Verification badges and these community controls are not active in this preview.</p></section>
    </div>
    <section class="panel panel-muted" aria-labelledby="real-disagreement-title"><p class="eyebrow">A DIFFERENCE OF VIEW IS WELCOME</p><h2 id="real-disagreement-title">Make the disagreement useful.</h2><p>You can object strongly to an idea and still treat its author with respect. A considered objection explains the concern, considers the evidence and gives the other person something they can respond to.</p><p>OurVoice should make space for quieter voices, careful questions and unresolved differences. The proposed standards apply to conduct, including people whose conclusions a moderator happens to share.</p><a class="text-link" href="#/voice" data-action="new-idea">Start with an idea of your own <span aria-hidden="true">↗</span></a></section>
    <section class="panel" aria-labelledby="meetup-title"><p class="eyebrow">MEET IN THE REAL WORLD</p><h2 id="meetup-title">A conversation across a table.</h2><p>Optional community meet-ups could help people build trust through ordinary conversation. Choose an accessible public venue, keep the agenda civil and focused, and make room for people who prefer to listen.</p><p>Participation should always be a choice. Offer another way to contribute where possible, respect people's chosen names and boundaries, and ask before attributing notes or making a recording. A meet-up should not require anyone to share their home address or reveal more about themselves than they wish.</p><p class="legal-note">No meet-ups have been scheduled through this app. The guide below is a suggested format for a future gathering, not an invitation to an existing event.</p>
      <h3>A simple first meet-up · 45 minutes</h3>
      <ol class="question-list">
        <li><strong>5 minutes — Welcome and ground rules.</strong> Agree to listen, share speaking time, challenge ideas respectfully and let anyone pass.</li>
        <li><strong>10 minutes — One statement and its evidence.</strong> Read the proposition together. Separate factual claims from values and open questions.</li>
        <li><strong>15 minutes — Different viewpoints.</strong> Invite each person to explain what matters to them. A facilitator keeps the discussion balanced.</li>
        <li><strong>10 minutes — Shared questions.</strong> Identify what you agree on, what remains unresolved and which evidence would help.</li>
        <li><strong>5 minutes — Private reflection.</strong> Let people record their own position and what, if anything, changed. Nobody has to declare a vote publicly.</li>
      </ol>
      <button type="button" class="btn btn-secondary" data-action="meetup-guide">Download the meet-up guide <span aria-hidden="true">↓</span></button>
    </section>
    <div class="reading-grid">
      <section class="reading-card"><p class="eyebrow">WHAT IS LIVE NOW</p><h2>A space to develop your thinking.</h2><ul class="question-list"><li>Original example statements, with reasoning, counterpoints and sources.</li><li>Your own drafts, receptions and reflections saved privately on this device.</li><li>A way to explore the principles before a shared community is launched.</li></ul></section>
      <section class="reading-card"><p class="eyebrow">BEFORE COMMUNITY LAUNCH</p><h2>Put the promises into practice.</h2><ul class="question-list"><li>Real member accounts and a clear explanation of the human checks in use.</li><li>Enforceable restrictions on bots, automated posting and artificial participation.</li><li>Working reports, human moderation, fair appeals and accessible participation.</li><li>Clear privacy choices and explicit consent for anything shared publicly.</li></ul></section>
    </div>`;
}
