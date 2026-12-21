# OurVoice community API contract

Base path: `/api/community`. All successful responses contain `ok: true`. Errors are `{error: string}` with 400 (validation), 401 (sign in), 403 (permission), 404, 409 (state changed/duplicate/queue full), or 429 (daily limit). Responses are not cached.

Mutations use the same-origin `fetch` default credentials, `Content-Type: application/json`, and a JSON object body. The browser supplies `Origin`; do not set an identity header or send a user ID. DELETE reception also sends JSON `{}`. Sign-in is the existing `/signin-with-chatgpt?return_to=...` flow. Sign-in alone does not approve membership.

## Shared shapes

`Membership`: `{id,email,displayName,introduction,area,contactPreference,status,role,appliedAt,reviewReason,humanCheck,conversationAt,introductionVerified}`. This shape is private: only the member themself or the owner can receive it. Email enables the owner to arrange the introduction externally; the API sends no messages. Status is `pending|approved|declined|suspended`; role `member|owner`; contactPreference and non-null humanCheck use `written|video|in_person|accessible_alternative`. `introductionVerified` means an actual introduction was recorded, not legal identity verification. The automatically designated owner has `humanCheck:null`, `conversationAt:null`, `introductionVerified:false`.

`Post`: `{id,title,reasoning,counterpoint,topic,sources:[{title,url}],trimarc:null|string,author:{displayName},createdAt,publishedAt,receptionTotals:{'-1':number,'0':number,'1':number,'2':number,'3':number},responseCount,replyCount}`. Totals contain only explicit shared choices from currently approved members. `responseCount` is the sum of those totals, never a representative poll. No individual reception or reasoning is public.

`Reply`: `{id,postId,body,kind,author:{displayName},createdAt,publishedAt}`; kind `question|evidence|counterpoint`.

`Reception`: `{value,reason,shareInTotals,updatedAt}`. `value` is an integer -1 to 3 inclusive. Zero is a valid choice. `shareInTotals` must be an explicit boolean; the UI should initially offer false.

`Meetup`: `{id,title,area,venue,startsAt,description,accessibility,capacity,organizer:{displayName},createdAt,publishedAt,interestCount,interested}`. `interested` describes only the current signed-in member. An expression of interest is not a confirmed booking. No participant list or contact details are public.

Topic IDs: `water|energy|transport|broadband|ai|democracy|other`.

## Reading

- `GET /me` → `{ok:true,user:null|{displayName,email},membership:null|Membership,isAdmin:boolean}`. Email is visible only to its signed-in owner here.
- `GET /feed?topic=water&cursor=...` → `{ok:true,posts:Post[],nextCursor:null|string}`. Up to 30 published posts whose authors remain approved. `topic` and `cursor` are optional.
- `GET /posts/:id` → `{ok:true,post:Post,replies:Reply[],myReception:null|Reception}`. Only a published eligible post; unpublished/withdrawn/removed items return 404. Up to 100 approved replies.
- `GET /meetups` → `{ok:true,meetups:Meetup[]}`. Up to 50 approved upcoming proposals from approved organizers.
- `GET /account` → `{ok:true,membership:null|Membership,posts:OwnPost[],replies:OwnReply[],receptions:[{postId,...Reception}],meetups:OwnMeetup[],interests:string[],reports:OwnReport[],appeals:OwnAppeal[],decisions:[{entityType,entityId,action,reason,createdAt}]}`. Sign-in required. Own content includes `status`, `reviewReason`, `createdAt`, `updatedAt`, and original submitted fields; no other person's private data. Up to 200 items per collection; export is the complete bounded pilot account.
- `GET /export` → `{ok:true,exportedAt,account:{same account fields above},user:{displayName,email}}`. Sign-in required. Download this JSON; it contains private material.
- `GET /review` → `{ok:true,members:Membership[],posts:ReviewPost[],replies:ReviewReply[],meetups:ReviewMeetup[],reports:ReviewReport[],appeals:ReviewAppeal[]}`. Owner only. Review content includes internal IDs, author display name, status and reviewReason. Member applications include introductions/contact preferences; they are never public. Queue shows pending and recently reviewed items (up to 100 each). Reports/appeals include `id`, member display name, `reason`, `status`, `resolution`, `createdAt`.
- In this owner-only review response, authors/organizers also have internal member `id`; reports/appeals have `member:{id,displayName}` plus a complete private `membership` snapshot. This disambiguates people with the same display name and supports an appeal decision even if the target is outside the first 100 member rows. Counts are loaded-record counts, not total community size.
- `GET /review/members/:id` → `{ok:true,membership:Membership}`. Owner-only exact lookup for a referenced membership outside the loaded queue. No authenticated platform ID is returned.

Review collections retain the IDs needed for decisions. There is no live member/moderator chat: the application introduction, recorded decision reasons and appeal/resolution history are the available conversation record.

## Participation

- `POST /membership` body `{displayName,introduction,area?,contactPreference,charterAccepted:true}` → `{ok:true,membership}` (201). Name 2–80 chars; introduction 40–2,000; area ≤80. Applications start pending. An existing application is not silently overwritten; use an appeal to ask about a decision.
- `POST /posts` body `{title,reasoning,counterpoint?,topic,sources:[{title,url}],trimarc?:string|null,publishConsent:true,civilityConfirmed:true}` → `{ok:true,post:{id,status:'pending',createdAt}}` (201). Approved member required. Title 12–180; reasoning 40–5,000; counterpoint ≤5,000; at most 5 sources, each title 2–180 and an HTTP(S) URL. TriMarc is validated independently of reception. A shared post is an explicitly submitted copy, not an automatic upload of a private journal.
- `POST /posts/:id/replies` body `{body,kind,publishConsent:true}` → `{ok:true,reply:{id,status:'pending',createdAt}}` (201). Approved member; published eligible parent; body 12–3,000.
- `POST /posts/:id/reception` body `{value,reason?,shareInTotals:boolean}` → `{ok:true,reception:Reception}`. Approved member; published eligible parent; reason ≤2,000. Upserts only the caller's response.
- `DELETE /posts/:id/reception` body `{}` → `{ok:true}`. Removes only the caller's response, including after suspension or post withdrawal.
- `POST /posts/:id/withdraw` body `{}` → `{ok:true,status:'withdrawn'}`. Author only, including suspended authors. Stops public display and excludes all associated totals.
- `POST /replies/:id/withdraw` body `{}` → `{ok:true,status:'withdrawn'}`. Reply author only, including suspended authors; repeated withdrawal succeeds without adding activity.
- `POST /meetups/:id/withdraw` body `{}` → `{ok:true,status:'cancelled'}`. Organizer only, including suspended organizers; removes the proposal from public listings.
- `POST /reports` body `{postId,reason}` → `{ok:true,report:{id,status:'open',createdAt}}` (201). Signed-in member of any status; published eligible target; reason 12–2,000.
- `POST /appeals` body `{reason}` → `{ok:true,appeal:{id,status:'open',createdAt}}` (201). Signed-in member of any status; reason 12–2,000; one open appeal per member.
- `POST /meetups` body `{title,area,venue,startsAt,description,accessibility,capacity,publicVenueConfirmed:true}` → `{ok:true,meetup:{id,status:'pending',createdAt}}` (201). Approved member. Title 8–120; area 2–80; venue 5–240; description 30–2,000; accessibility 10–1,000; capacity integer 3–50; startsAt an ISO UTC timestamp in the future, within one year.
- `POST /meetups/:id/interest` body `{interested:boolean}` → `{ok:true,interested:boolean}`. Opting in requires approved membership and an upcoming published meetup with capacity; opting out remains possible after suspension.

## Owner review

All review decisions require `reason` (10–2,000 chars), are recorded, and return `{ok:true,status:string}`. A concurrent or invalid transition returns 409. No automatic content approval or simulated moderator activity occurs.

- `POST /review/members/:id`: `{action:'approve'|'decline'|'suspend'|'reinstate',reason,humanCheck?,conversationConfirmed?}`. Approve accepts a pending or declined application (including after an appeal); reinstate accepts suspended membership. Both require a valid humanCheck and `conversationConfirmed:true`; `conversationAt` records when the moderator confirmed the completed introduction, not a claimed historical meeting start. The owner designation is not a completed introduction. A moderator cannot alter the owner binding through this API.
- `POST /review/posts/:id`: `{action:'approve'|'return'|'remove',reason}`. Approve requires the author still approved; withdrawn/removed content cannot be republished through this endpoint.
- `POST /review/replies/:id`: `{action:'approve'|'return'|'remove',reason}`. Approval also requires a published eligible parent.
- `POST /review/meetups/:id`: `{action:'approve'|'return'|'cancel',reason}`. Approval requires an approved organizer and a future start time.
- `POST /review/reports/:id`: `{resolve:true,reason}`.
- `POST /review/appeals/:id`: `{resolve:true,reason}`. Resolving an appeal never changes membership automatically; that is a separate explicit decision.

## Bounds

Per UTC day, per authenticated person: 3 application attempts, 5 statements, 20 replies, 200 reception changes, 10 reports, 3 appeals, 2 meetup proposals, 30 interest changes, and 200 owner decisions. Pending queues are bounded; a full queue returns 409. These are operational limits, not a guarantee against bots. Authentication, human membership review and contribution review remain separate.

Removing a reception, withdrawing one's own post and opting out of a meet-up remain available after publication quotas are exhausted or membership is suspended. The API does not automatically retry submissions; after an uncertain network outcome, check My account before submitting a second copy.
