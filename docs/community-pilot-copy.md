# OurVoice community pilot: proposed copy and review flow

Working copy for the move from the personal preview to an actual shared pilot. This document does not assert that the features below are already deployed. It builds on `trust.js` and `docs/community-launch.md`; it changes neither file.

## 1. The participation model

**Platform sign-in identifies an account. A human introduction supports membership approval. A separate human review decides whether a contribution is published.** These are three different steps, with three different meanings.

Recommended initial boundary: approved published contributions are publicly readable; approved members can submit. An application, an introduction conversation, a pending contribution, a report and an appeal are visible only to the applicant/author and authorised moderators. The public visibility wording below depends on implementing that boundary exactly.

All shared contributions enter a review queue: statements, replies, shared reflections and any shared Reception or TriMarc record. Revisions also require review. A private journal entry remains private unless its owner explicitly submits a copy. If shared voting is not implemented, show no shared counts or voting controls.

### Permanent community wording

**Constructive social media. Boring and considered.**

> People only. No bots, artificial members or manufactured conversations. Every participant must stand behind their contributions and be willing to explain their reasoning. Disagreement is welcome. Personal attacks, intimidation, manipulation and rage bait are not.

> We approve membership after a conversation with a human moderator and review contributions before publication during this pilot. These checks support trust; they do not establish a legal identity or guarantee that misuse can never occur.

Do not create AI participant accounts, synthetic replies, automatic receptions, invented members or fabricated activity. Do not use a platform sign-in badge as a human-check badge.

## 2. Request to join

### Before sign-in

**Heading:** Join a considered conversation.

**Body:** Our first focus is the accountability of essential networks: electricity, gas, water, rail and broadband infrastructure. Read the discussion, or request to take part. A moderator will arrange a short introduction before approving membership.

**Primary action:** Sign in to request membership

**Secondary action:** Read the community approach

**Help:** Signing in creates access to your application. It does not automatically approve membership or confirm that an account belongs to a checked person.

### Application

**Heading:** Tell us a little about yourself.

**Introduction:** A short introduction is enough. You do not need to publish your legal name, upload identity documents or give your home address. Your application is visible to you and the moderation team.

| Field | Suggested label and help | Visibility / requirement |
| --- | --- | --- |
| `display_name` | **What name should we use?** “This is the name other members will see if your contributions are published.” | Public after approval; required, 2–60 characters. |
| `introduction` | **What brings you to OurVoice?** “A few sentences about an issue you would like to understand or discuss.” | Applicant and moderators; required, maximum 1,000 characters. |
| `conversation_preference` | **How would you prefer to say hello?** Options: text, voice/video, in person, discuss another accessible option. | Private; required. A preference is not a booking. |
| `access_notes` | **Anything that would help you take part?** “Only share what you want the moderator to know.” | Private; optional, maximum 500 characters. Do not request diagnoses or documents. |
| `invitation_code` | **Have an invitation code?** | Optional unless this pilot is configured as invitation-only; never public. |
| `participation_agreement` | “I am applying for myself, will use one active participant account and agree to the community standards.” | Required affirmative choice; save policy version and acceptance time. No pre-ticked agreement. |

**Submit:** Send my request

**Confirmation:** Your request is waiting for a moderator. You can follow its progress here. Nothing from your application has been published.

Do not collect an extra email address merely to repeat platform sign-in. The application should have an in-app status and reply route. Do not promise email notifications, a meeting invitation or a response time unless that function and service commitment exist.

### Membership states and exact messages

| State | Member-facing wording | Available action |
| --- | --- | --- |
| `pending` | **Request received.** A moderator has not reviewed it yet. | Update request; withdraw. |
| `conversation_requested` | **Let’s arrange an introduction.** Read the moderator’s message and reply with an option that works for you. | Reply privately. |
| `under_review` | **Introduction completed; decision pending.** A moderator is reviewing your request. | View the conversation; add relevant information. |
| `approved` | **Welcome to the pilot.** You can now submit contributions for review. | Start a contribution. |
| `not_approved` | **Membership has not been approved.** Read the reason below. You can ask for a review or withdraw your request. | Request review; withdraw. |
| `paused` | **Participation is paused.** Your existing private material remains available. Read the reason and review options below. | View reason; appeal; manage private data. |
| `withdrawn` | **You withdrew this request.** It is no longer in the membership queue. | Start a new request if permitted. |

### What a public membership marker means

Prefer **“Introduction completed”** to “Verified human”.

**Tooltip:** A moderator completed an introduction conversation for this account on [date] and approved it for the pilot. This does not verify a legal identity or guarantee future conduct.

Only show the marker after that actual review record exists. Do not publish the conversation, access notes, moderator’s private notes or check method as part of a badge.

## 3. Submit a contribution

**Heading:** Put an idea forward.

**Help:** A clear proposition and considered reasoning help others respond. You do not have to agree with the moderator. The review checks the contribution against published standards, not whether its conclusion is popular.

| Field | UI label | Notes |
| --- | --- | --- |
| `kind` | Statement / reply / reflection / Reception / TriMarc | Only offer types supported by the pilot. |
| `topic` | Topic | Use the app’s defined topics. |
| `title` | Your proposition | Required for statements; short, maximum 220 characters. |
| `body` | Your reasoning | Required for statements/replies/reflections; maximum 5,000 characters. |
| `counterpoint` | What is the strongest fair counterpoint? | Recommended for statements; maximum 2,000 characters. |
| `uncertainty` | What might change your view? | Optional; maximum 1,000 characters. |
| `sources` | Sources that help others check your claims | Optional structured title and URL list. Explain unsupported factual claims where relevant. |
| `parent_id` | Replying to [statement] | Set from the selected discussion, not free text. |
| `reception` / `trimarc` | Relevant existing controls | Keep the two concepts separate; never infer one from the other. Unanswered is distinct from Tolerate (0). |
| `publication_agreement` | “If approved, publish this contribution under my display name.” | Required explicit choice for submission; version-specific. |

**Primary action:** Send for review

**Secondary action:** Keep as a private draft

**Visibility line:** Before approval, only you and moderators can read this submitted version. If approved, it will be publicly visible under your display name.

**Saved privately:** Saved as a private draft. It has not been submitted or published.

**Submitted:** Sent for review. It is not public yet. You can follow its status in My submissions.

**Changes requested:** A moderator has asked for changes. Their reason is below. You can revise and resubmit, withdraw, or ask for the decision to be reviewed.

**Not approved:** This version was not approved for publication. Read the reason and the standard it relates to below. You can revise or appeal.

**Published:** Published on [date] under [display name].

**Revision pending:** Your revised version is waiting for review. The previously approved version remains visible unless a moderator has separately removed it.

**Withdraw pending version:** Withdraw this submission from review? Your private draft will remain available.

Moderators must not silently rewrite a person’s statement, reception, TriMarc or reasoning. Request an author revision. Display published corrections as revisions; do not imply that an edited position was the author’s original position.

## 4. Reports and appeals

### Report a contribution or account

**Action:** Raise a concern

**Help:** Tell us which part concerns you and why. A difference of opinion on its own is welcome here. Reports go to moderators; they are not public comments.

**Fields:** target type and ID; reason (`personal_attack`, `intimidation`, `privacy`, `manufactured_participation`, `manipulation`, `factual_concern`, `other`); explanation (maximum 2,000 characters); optional source URL. Require a signed-in account for an in-app report, without requiring approved membership.

**Receipt:** Your concern has been sent to the moderation team. You can follow its status here. The report does not automatically remove the contribution.

**Visibility:** Reporter and authorised moderators see the report and its status. The reported person receives any relevant moderation decision and reasons, without the report automatically disclosing the reporter’s identity or private text. Avoid promising confidentiality beyond the actual implementation.

**Resolution:** Review completed. [Action taken / No action taken / More information needed.] [Short explanation.]

### Ask for a decision review

**Action:** Ask for a review

**Help:** Explain what you think was missed or applied unfairly. Refer to the decision and add any relevant context.

**Fields:** decision ID; appeal reason (maximum 2,000 characters); optional source URL. Store the original decision and the appeal separately.

**Receipt:** Your request for review has been received. The original decision remains in effect while it is reviewed.

**Process note:** Where possible, another moderator will review the decision. If the same moderator must reconsider it during this small pilot, say so. Do not describe a single-moderator reconsideration as an independent appeal.

**Result:** Review completed: [decision upheld / decision changed / further discussion needed]. [Reason and what happens next.]

## 5. A short, practical moderator workflow

1. **Open the queue.** Separate membership introductions, contributions, reports and appeals. Show real counts, status and oldest waiting item. Do not invent service-time promises.
2. **Introduce the applicant.** Have a short actual conversation about an issue they chose and how they would handle disagreement. Offer accessible alternatives. Membership approval must not depend on political agreement, confidence in speaking or attendance at a meet-up.
3. **Record the check.** Save who reviewed the application, when the conversation happened, its method, and a short outcome. Do not copy a transcript, recording or sensitive personal details into the membership marker.
4. **Decide membership.** Approve, request more conversation, or decline with a concise reason tied to a published rule. Platform sign-in alone is not the check. Handle suspected duplicate accounts through a reviewable decision.
5. **Review a contribution.** Read the complete submitted version. Check clear attribution, intelligible reasoning, relevant evidence and conduct. Approve, request changes or decline with the rule and reason. Do not approve automatically because membership was approved.
6. **Resolve concerns and reviews.** Record the action and explanation. Tell the affected people what changed. Keep an internal decision history; do not expose reporters or private conversations in a public moderation log.

### Minimum review records

| Record | Minimum fields |
| --- | --- |
| Membership | internal ID, platform account ID, display name, private application fields, status, accepted policy version/time, created/updated times. |
| Introduction | membership ID, moderator ID, actual conversation time, method, brief outcome, decision ID. No public transcript. |
| Contribution | ID, author membership ID, kind, topic, parent ID where relevant, current submitted revision ID, status, submitted/published times. |
| Revision | revision ID, contribution ID, complete content fields, author ID, creation time, publication consent/time. Approval applies to this exact version. |
| Decision | ID, target type/ID/revision, human moderator ID, action, rule code, member-facing reason, private note if necessary, decision time. |
| Report | ID, reporter account ID, target, reason, explanation, status, timestamps, resolution decision ID. |
| Appeal | ID, appellant account ID, original decision ID, reason, status, assigned reviewer ID, outcome decision ID, timestamps. |

The interface must show the actual reviewer and state. A queued item is not an approved contribution; a login event is not a completed introduction. Do not label automation as a human decision.

## 6. Optional meet-ups

**Heading:** Meet, listen and build trust.

**Copy:** A conversation across a table can help people understand one another. Meet-ups are optional. Choose an accessible public venue, a clear topic and a facilitator who makes room for everyone to speak or pass. You can take part in OurVoice without attending one.

**Empty state:** No meet-ups are published yet. You can download the 45-minute conversation guide or propose a gathering for review.

**Propose action:** Suggest a meet-up

Suggested fields: title, topic, host member ID/display name, public venue and locality, start/end time and timezone, accessibility information, simple agenda, optional capacity, and a private moderation note. Proposals require human review before publication. Keep RSVP identities private by default; do not infer consent to photographs, recordings or attributed notes from attendance.

**Submission receipt:** Your proposal is waiting for review. No event has been published and no invitations have been sent.

Only show date, venue, attendance counts or a booking action after the relevant record and function exist. Meet-up attendance is not itself proof of legal identity or a guarantee of future conduct.

## 7. Replace preview copy only when its replacement is working

| Existing wording / location | Pilot replacement |
| --- | --- |
| Global “Your views stay on this device.” | **“Your private journal stays on this device. You choose what to submit to the community.”** Scope this to the actual journal storage behaviour. |
| “There is no live community feed…” | **“This is a moderated community pilot. Membership follows an introduction, and submitted contributions are reviewed before publication.”** Show only when those functions are active. |
| “Before community launch…” | **“How this pilot is moderated.”** Describe active controls separately from future plans. |
| General “Your entries … are not uploaded.” | **“Private drafts stay in your journal. Applications and material you send for review are stored for the membership and moderation process.”** Match actual storage. |
| “No meet-ups have been scheduled…” | Use the real events empty state or actual approved listings. Do not change it just because a proposal form exists. |
| “Every voice belongs to a person.” | Retain as the participation rule, supported by a visible explanation of the actual introduction and review process. Never turn it into a claim of infallible bot exclusion. |

Publish who operates and moderates the pilot, how review requests are handled, and the actual ownership/funding information supplied by the owner. Do not invent an organisation, budget, independent review team or availability commitment.
