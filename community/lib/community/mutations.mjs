import { fail,text,oneOf,integer,boolean,consent,identifier,sources,trimarc,futureDate,TOPICS,HUMAN_CHECKS } from './validation.mjs';
import { one,run,stmt,rateLimit,membership,reception,publicPostById } from './repository.mjs';

export function requireUser(identity) { if (!identity.user) fail(401,'Sign in to take part.'); }
export function requireMember(identity,approved=true) {
  requireUser(identity);
  if (!identity.member) fail(403,'Apply for membership before taking part.');
  if (approved && identity.member.status!=='approved') fail(403,'This action needs an approved, active membership.');
  return identity.member;
}
export function requireAdmin(identity) {
  requireUser(identity);
  if (!identity.isAdmin) fail(403,'Only the OurVoice owner can review the pilot community.');
}
const activeMember = `EXISTS(SELECT 1 FROM community_members WHERE id=?2 AND status='approved')`;
const queueError = () => fail(409,'This change could not enter the queue. It may already exist, the queue may be full, or membership may have changed.');

export async function applyMembership(db,who,body,now) {
  requireUser(who);
  if (who.member) fail(409,'You already have a membership record. You can submit an appeal about a decision.');
  const name=text(body.displayName,'Display name',2,80),intro=text(body.introduction,'Introduction',40,2000),area=text(body.area,'Area',0,80,'');
  const contact=oneOf(body.contactPreference,HUMAN_CHECKS,'contact preference');consent(body.charterAccepted,'The community charter');
  await rateLimit(db,who.user.userId,'membership',now);
  const row=await one(db,`INSERT INTO community_members(id,auth_user_id,email,display_name,introduction,area,contact_preference,charter_accepted,status,role,created_at,updated_at)
    SELECT ?1,?2,?3,?4,?5,?6,?7,1,'pending','member',?8,?8
    WHERE (SELECT count(*) FROM community_members WHERE status='pending')<500
    AND NOT EXISTS(SELECT 1 FROM community_members WHERE auth_user_id=?2)
    ON CONFLICT(auth_user_id) DO NOTHING RETURNING *`,[crypto.randomUUID(),who.user.userId,who.user.email,name,intro,area,contact,now]);
  if (!row) queueError();
  return {membership:membership(row)};
}
export async function submitPost(db,who,body,now) {
  const member=requireMember(who);
  const title=text(body.title,'Statement',12,180),reasoning=text(body.reasoning,'Reasoning',40,5000),counterpoint=text(body.counterpoint,'Counterpoint',0,5000,'');
  const topic=oneOf(body.topic,TOPICS,'topic'),links=sources(body.sources),code=trimarc(body.trimarc);
  consent(body.publishConsent,'Publication of this submitted copy');consent(body.civilityConfirmed,'A considered and civil contribution');
  await rateLimit(db,who.user.userId,'posts',now);
  const row=await one(db,`INSERT INTO community_posts(id,author_id,title,reasoning,counterpoint,topic,sources_json,trimarc,publish_consent,civility_confirmed,status,created_at,updated_at)
    SELECT ?1,?2,?3,?4,?5,?6,?7,?8,1,1,'pending',?9,?9 WHERE ${activeMember}
    AND (SELECT count(*) FROM community_posts WHERE author_id=?2 AND status='pending')<3
    AND (SELECT count(*) FROM community_posts WHERE status='pending')<200
    AND (SELECT count(*) FROM community_posts WHERE author_id=?2)<1000 RETURNING id,status,created_at`,
    [crypto.randomUUID(),member.id,title,reasoning,counterpoint,topic,JSON.stringify(links),code,now]);
  if (!row) queueError();
  return {post:{id:row.id,status:row.status,createdAt:row.created_at}};
}
export async function submitReply(db,who,postId,body,now) {
  const member=requireMember(who);await publicPostById(db,postId);
  const content=text(body.body,'Reply',12,3000),kind=oneOf(body.kind,['question','evidence','counterpoint'],'reply type');consent(body.publishConsent,'Publication of this reply');
  await rateLimit(db,who.user.userId,'replies',now);
  const row=await one(db,`INSERT INTO community_replies(id,author_id,post_id,body,kind,publish_consent,status,created_at,updated_at)
    SELECT ?1,?2,?3,?4,?5,1,'pending',?6,?6 WHERE ${activeMember}
    AND EXISTS(SELECT 1 FROM community_posts p JOIN community_members m ON m.id=p.author_id WHERE p.id=?3 AND p.status='published' AND m.status='approved')
    AND (SELECT count(*) FROM community_replies WHERE author_id=?2 AND status='pending')<10
    AND (SELECT count(*) FROM community_replies WHERE status='pending')<500
    AND (SELECT count(*) FROM community_replies WHERE author_id=?2)<2000 RETURNING id,status,created_at`,[crypto.randomUUID(),member.id,postId,content,kind,now]);
  if (!row) queueError();
  return {reply:{id:row.id,status:row.status,createdAt:row.created_at}};
}
export async function recordReception(db,who,postId,body,now) {
  const member=requireMember(who);await publicPostById(db,postId);
  const value=integer(body.value,-1,3,'Reception'),reason=text(body.reason,'Reasoning',0,2000,''),shared=boolean(body.shareInTotals,'your response contributes to public totals');
  await rateLimit(db,who.user.userId,'reception',now);
  const row=await one(db,`INSERT INTO community_receptions(post_id,member_id,value,reason,share_in_totals,created_at,updated_at)
    SELECT ?1,?2,?3,?4,?5,?6,?6 WHERE ${activeMember}
    AND EXISTS(SELECT 1 FROM community_posts p JOIN community_members m ON m.id=p.author_id WHERE p.id=?1 AND p.status='published' AND m.status='approved')
    AND ((SELECT count(*) FROM community_receptions WHERE member_id=?2)<3000 OR EXISTS(SELECT 1 FROM community_receptions WHERE member_id=?2 AND post_id=?1))
    ON CONFLICT(post_id,member_id) DO UPDATE SET value=excluded.value,reason=excluded.reason,share_in_totals=excluded.share_in_totals,updated_at=excluded.updated_at RETURNING *`,
    [postId,member.id,value,reason,shared?1:0,now]);
  if (!row) queueError();
  return {reception:reception(row)};
}
export async function removeReception(db,who,postId,now) {
  const member=requireMember(who,false);
  await run(db,'DELETE FROM community_receptions WHERE post_id=? AND member_id=?',[postId,member.id]);return {};
}
export async function withdrawPost(db,who,postId,now) {
  const member=requireMember(who,false);
  const row=await one(db,`UPDATE community_posts SET status='withdrawn',updated_at=?1,version=version+1 WHERE id=?2 AND author_id=?3 AND status!='withdrawn' RETURNING id`,[now,postId,member.id]);
  if (!row && !await one(db,'SELECT id FROM community_posts WHERE id=? AND author_id=?',[postId,member.id])) fail(404,'Your statement could not be found.');return {status:'withdrawn'};
}
export async function withdrawContribution(db,who,category,id,now) {
  const member=requireMember(who,false);
  const [table,author,status]=category==='replies'?['community_replies','author_id','withdrawn']:['community_meetups','organizer_id','cancelled'];
  const row=await one(db,`UPDATE ${table} SET status=?1,updated_at=?2,version=version+1 WHERE id=?3 AND ${author}=?4 AND status!=?1 RETURNING id`,[status,now,id,member.id]);
  if(!row&&!await one(db,`SELECT id FROM ${table} WHERE id=? AND ${author}=?`,[id,member.id]))fail(404,'Your contribution could not be found.');
  return {status};
}
export async function submitCase(db,who,kind,body,now) {
  const member=requireMember(who,false),reason=text(body.reason,kind==='reports'?'Report':'Appeal',12,2000);
  await rateLimit(db,who.user.userId,kind,now);
  const id=crypto.randomUUID();let row;
  if (kind==='reports') {
    const postId=identifier(body.postId);await publicPostById(db,postId);
    row=await one(db,`INSERT INTO community_reports(id,member_id,post_id,reason,status,created_at)
      SELECT ?1,?2,?3,?4,'open',?5 WHERE (SELECT count(*) FROM community_reports WHERE status='open')<500
      AND NOT EXISTS(SELECT 1 FROM community_reports WHERE member_id=?2 AND post_id=?3 AND status='open')
      AND (SELECT count(*) FROM community_reports WHERE member_id=?2)<500 RETURNING id,status,created_at`,[id,member.id,postId,reason,now]);
  } else {
    row=await one(db,`INSERT INTO community_appeals(id,member_id,reason,status,created_at)
      SELECT ?1,?2,?3,'open',?4 WHERE (SELECT count(*) FROM community_appeals WHERE status='open')<200
      AND NOT EXISTS(SELECT 1 FROM community_appeals WHERE member_id=?2 AND status='open')
      AND (SELECT count(*) FROM community_appeals WHERE member_id=?2)<100 RETURNING id,status,created_at`,[id,member.id,reason,now]);
  }
  if (!row) queueError();return {[kind==='reports'?'report':'appeal']:{id:row.id,status:row.status,createdAt:row.created_at}};
}
export async function proposeMeetup(db,who,body,now) {
  const member=requireMember(who);
  const title=text(body.title,'Meet-up title',8,120),area=text(body.area,'Area',2,80),venue=text(body.venue,'Public venue',5,240),starts=futureDate(body.startsAt,now);
  const description=text(body.description,'Description',30,2000),accessibility=text(body.accessibility,'Accessibility arrangements',10,1000),capacity=integer(body.capacity,3,50,'Capacity');
  consent(body.publicVenueConfirmed,'An accessible public venue');await rateLimit(db,who.user.userId,'meetups',now);
  const row=await one(db,`INSERT INTO community_meetups(id,organizer_id,title,area,venue,starts_at,description,accessibility,capacity,public_venue_confirmed,status,created_at,updated_at)
    SELECT ?1,?2,?3,?4,?5,?6,?7,?8,?9,1,'pending',?10,?10 WHERE ${activeMember}
    AND (SELECT count(*) FROM community_meetups WHERE organizer_id=?2 AND status='pending')<2
    AND (SELECT count(*) FROM community_meetups WHERE status='pending')<100
    AND (SELECT count(*) FROM community_meetups WHERE organizer_id=?2)<100 RETURNING id,status,created_at`,[crypto.randomUUID(),member.id,title,area,venue,starts,description,accessibility,capacity,now]);
  if (!row) queueError();return {meetup:{id:row.id,status:row.status,createdAt:row.created_at}};
}
export async function meetupInterest(db,who,meetupId,body,now) {
  const interested=boolean(body.interested,'you want to express interest'),member=requireMember(who,interested);
  if (!interested) {await run(db,'DELETE FROM community_interests WHERE meetup_id=? AND member_id=?',[meetupId,member.id]);return {interested:false};}
  await rateLimit(db,who.user.userId,'interest',now);
  const row=await one(db,`INSERT INTO community_interests(meetup_id,member_id,created_at)
    SELECT ?1,?2,?3 WHERE ${activeMember}
    AND EXISTS(SELECT 1 FROM community_meetups t JOIN community_members m ON m.id=t.organizer_id WHERE t.id=?1 AND t.status='published' AND m.status='approved' AND t.starts_at>?3
      AND ((SELECT count(*) FROM community_interests i JOIN community_members im ON im.id=i.member_id WHERE i.meetup_id=t.id AND im.status='approved')<t.capacity OR EXISTS(SELECT 1 FROM community_interests WHERE meetup_id=?1 AND member_id=?2)))
    AND ((SELECT count(*) FROM community_interests WHERE member_id=?2)<500 OR EXISTS(SELECT 1 FROM community_interests WHERE meetup_id=?1 AND member_id=?2))
    ON CONFLICT(meetup_id,member_id) DO UPDATE SET created_at=community_interests.created_at RETURNING meetup_id`,[meetupId,member.id,now]);
  if (!row) fail(409,'This meet-up is unavailable, full, or your membership changed.');return {interested:true};
}

const TABLES={members:'community_members',posts:'community_posts',replies:'community_replies',meetups:'community_meetups',reports:'community_reports',appeals:'community_appeals'};
export async function moderate(db,who,category,id,body,now) {
  requireAdmin(who);
  const table=TABLES[category];if(!table)fail(404,'Review queue not found.');
  const row=await one(db,`SELECT * FROM ${table} WHERE id=?`,[id]);if(!row)fail(404,'Review item not found.');
  const reason=text(body.reason,'Decision reason',10,2000),key=crypto.randomUUID();
  const fields={review_reason:reason,reviewed_at:now,review_key:key};let action=body.action,subject;
  let extraCondition='',extraArgs=[];
  if(category==='members') {
    if(row.role==='owner')fail(403,'The owner binding cannot be changed through member review.');
    oneOf(action,['approve','decline','suspend','reinstate'],'membership decision');
    const transition={approve:[['pending','declined'],'approved'],decline:[['pending'],'declined'],suspend:[['approved'],'suspended'],reinstate:[['suspended'],'approved']}[action];
    if(!transition[0].includes(row.status))fail(409,'This membership is no longer in the required state. Refresh the queue.');
    fields.status=transition[1];fields.updated_at=now;subject=row.id;
    if(action==='approve'||action==='reinstate') {
      fields.human_check=oneOf(body.humanCheck,HUMAN_CHECKS,'introduction method');consent(body.conversationConfirmed,'A completed human introduction');fields.conversation_at=now;
    }
  } else if(category==='reports'||category==='appeals') {
    consent(body.resolve,'Resolving this case');if(row.status!=='open')fail(409,'This case has already been resolved.');
    action='resolve';fields.status='resolved';fields.resolution=reason;fields.resolved_at=now;subject=row.member_id;
  } else {
    const isMeetup=category==='meetups';oneOf(action,isMeetup?['approve','return','cancel']:['approve','return','remove'],'review decision');
    const allowed=action==='approve'?['pending','returned']:['pending','published','returned'];
    if(!allowed.includes(row.status))fail(409,'This item cannot move from its current state. Refresh the queue.');
    fields.status=action==='approve'?'published':action==='return'?'returned':isMeetup?'cancelled':'removed';fields.updated_at=now;
    subject=isMeetup?row.organizer_id:row.author_id;
    if(action==='approve') {
      const author=await one(db,'SELECT status FROM community_members WHERE id=?',[subject]);
      if(author?.status!=='approved')fail(409,'The author or organizer must have an active approved membership.');
      extraCondition=' AND EXISTS(SELECT 1 FROM community_members WHERE id=? AND status=\'approved\')';extraArgs=[subject];
      if(category==='replies') {await publicPostById(db,row.post_id);extraCondition+=' AND EXISTS(SELECT 1 FROM community_posts p JOIN community_members m ON m.id=p.author_id WHERE p.id=? AND p.status=\'published\' AND m.status=\'approved\')';extraArgs.push(row.post_id);}
      if(isMeetup) {if(row.starts_at<=now)fail(409,'A meet-up that has already started cannot be approved.');extraCondition+=' AND starts_at>?';extraArgs.push(now);}
      fields.published_at=now;
    }
  }
  await rateLimit(db,who.user.userId,'review',now);
  const assignments=Object.keys(fields).map(field=>`${field}=?`).join(',');
  const results=await db.batch([
    stmt(db,`UPDATE ${table} SET ${assignments},version=version+1 WHERE id=? AND version=?${extraCondition} RETURNING status`,[...Object.values(fields),id,row.version,...extraArgs]),
    stmt(db,`INSERT INTO community_audit(id,actor_id,entity_type,entity_id,subject_member_id,action,reason,created_at)
      SELECT ?1,?2,?3,?4,?5,?6,?7,?8 WHERE EXISTS(SELECT 1 FROM ${table} WHERE id=?4 AND review_key=?1)`,[key,who.member.id,category,id,subject,action,reason,now]),
  ]);
  if(!results[0].results?.length)fail(409,'This item changed during review. Refresh before deciding again.');
  return {status:fields.status};
}
