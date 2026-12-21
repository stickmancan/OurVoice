import { DAILY_LIMITS, fail } from './validation.mjs';

export const stmt = (db, query, args = []) => db.prepare(query).bind(...args);
export const one = (db, query, args = []) => stmt(db,query,args).first();
export const all = async (db, query, args = []) => (await stmt(db,query,args).all()).results || [];
export const run = (db, query, args = []) => stmt(db,query,args).run();

export async function identity(db,user,ownerEmail,now) {
  if (!user) return {user:null,member:null,isAdmin:false};
  const binding = await one(db,'SELECT auth_user_id FROM community_owner_binding WHERE singleton=1');
  const configuredEmail = typeof ownerEmail === 'string' ? ownerEmail.trim().toLowerCase() : '';
  if (!binding && configuredEmail && user.email.trim().toLowerCase() === configuredEmail) {
    const displayName = (user.fullName || 'OurVoice owner').trim().slice(0,80) || 'OurVoice owner';
    await db.batch([
      stmt(db,'INSERT INTO community_owner_binding(singleton,auth_user_id,bound_at) VALUES(1,?,?) ON CONFLICT(singleton) DO NOTHING',[user.userId,now]),
      stmt(db,`INSERT INTO community_members(id,auth_user_id,email,display_name,introduction,area,contact_preference,charter_accepted,status,role,created_at,updated_at)
        SELECT ?1,?2,?3,?4,'','','written',0,'approved','owner',?5,?5
        WHERE EXISTS(SELECT 1 FROM community_owner_binding WHERE singleton=1 AND auth_user_id=?2)
        ON CONFLICT(auth_user_id) DO UPDATE SET role='owner',status='approved',email=excluded.email,updated_at=excluded.updated_at
        WHERE community_members.auth_user_id=(SELECT auth_user_id FROM community_owner_binding WHERE singleton=1)`,
        [crypto.randomUUID(),user.userId,user.email,displayName,now]),
    ]);
  }
  const member = await one(db,'SELECT * FROM community_members WHERE auth_user_id=?',[user.userId]);
  const currentBinding = binding || await one(db,'SELECT auth_user_id FROM community_owner_binding WHERE singleton=1');
  const isAdmin = Boolean(member && member.status==='approved' && member.role==='owner' && currentBinding?.auth_user_id===user.userId);
  return {user,member,isAdmin};
}

export function membership(row) {
  if (!row) return null;
  return {id:row.id,email:row.email,displayName:row.display_name,introduction:row.introduction,area:row.area,contactPreference:row.contact_preference,status:row.status,role:row.role,appliedAt:row.created_at,reviewReason:row.review_reason,humanCheck:row.human_check,conversationAt:row.conversation_at,introductionVerified:Boolean(row.human_check&&row.conversation_at)};
}
export function reception(row) {
  return row ? {value:row.value,reason:row.reason,shareInTotals:Boolean(row.share_in_totals),updatedAt:row.updated_at} : null;
}
export function ownPost(row) {
  return {id:row.id,title:row.title,reasoning:row.reasoning,counterpoint:row.counterpoint,topic:row.topic,sources:JSON.parse(row.sources_json),trimarc:row.trimarc,status:row.status,reviewReason:row.review_reason,createdAt:row.created_at,updatedAt:row.updated_at,publishedAt:row.published_at};
}
export function ownReply(row) {
  return {id:row.id,postId:row.post_id,body:row.body,kind:row.kind,status:row.status,reviewReason:row.review_reason,createdAt:row.created_at,updatedAt:row.updated_at,publishedAt:row.published_at};
}
export function ownMeetup(row) {
  return {id:row.id,title:row.title,area:row.area,venue:row.venue,startsAt:row.starts_at,description:row.description,accessibility:row.accessibility,capacity:row.capacity,status:row.status,reviewReason:row.review_reason,createdAt:row.created_at,updatedAt:row.updated_at,publishedAt:row.published_at};
}
export function ownCase(row) {
  return {id:row.id,...(row.post_id?{postId:row.post_id}:{}),reason:row.reason,status:row.status,resolution:row.resolution,createdAt:row.created_at,resolvedAt:row.resolved_at};
}

export const eligiblePost = `p.status='published' AND m.status='approved'`;
const totalsSelect = [-1,0,1,2,3].map((value,i)=>`(SELECT count(*) FROM community_receptions r JOIN community_members rm ON rm.id=r.member_id WHERE r.post_id=p.id AND r.share_in_totals=1 AND rm.status='approved' AND r.value=${value}) AS total_${i}`).join(',');
export const publicPostQuery = `SELECT p.*,m.display_name,${totalsSelect},
  (SELECT count(*) FROM community_replies q JOIN community_members qm ON qm.id=q.author_id WHERE q.post_id=p.id AND q.status='published' AND qm.status='approved') AS reply_count
  FROM community_posts p JOIN community_members m ON m.id=p.author_id`;
export function publicPost(row) {
  const receptionTotals = Object.fromEntries([-1,0,1,2,3].map((v,i)=>[String(v),Number(row[`total_${i}`]||0)]));
  return {id:row.id,title:row.title,reasoning:row.reasoning,counterpoint:row.counterpoint,topic:row.topic,sources:JSON.parse(row.sources_json),trimarc:row.trimarc,author:{displayName:row.display_name},createdAt:row.created_at,publishedAt:row.published_at,receptionTotals,responseCount:Object.values(receptionTotals).reduce((sum,n)=>sum+n,0),replyCount:Number(row.reply_count||0)};
}
export async function publicPostById(db,id) {
  const row = await one(db,`${publicPostQuery} WHERE p.id=? AND ${eligiblePost}`,[id]);
  if (!row) fail(404,'This published statement is not available.');
  return row;
}
export async function publicReplies(db,id) {
  const rows = await all(db,`SELECT q.id,q.post_id,q.body,q.kind,q.created_at,q.published_at,m.display_name
    FROM community_replies q JOIN community_members m ON m.id=q.author_id
    JOIN community_posts p ON p.id=q.post_id JOIN community_members pm ON pm.id=p.author_id
    WHERE q.post_id=? AND q.status='published' AND m.status='approved' AND p.status='published' AND pm.status='approved'
    ORDER BY q.published_at ASC,q.id ASC LIMIT 100`,[id]);
  return rows.map(row=>({id:row.id,postId:row.post_id,body:row.body,kind:row.kind,author:{displayName:row.display_name},createdAt:row.created_at,publishedAt:row.published_at}));
}
export async function publicMeetups(db,memberId,now) {
  const rows = await all(db,`SELECT t.*,m.display_name,
    (SELECT count(*) FROM community_interests i JOIN community_members im ON im.id=i.member_id WHERE i.meetup_id=t.id AND im.status='approved') AS interest_count,
    EXISTS(SELECT 1 FROM community_interests i WHERE i.meetup_id=t.id AND i.member_id=?1) AS interested
    FROM community_meetups t JOIN community_members m ON m.id=t.organizer_id
    WHERE t.status='published' AND m.status='approved' AND t.starts_at>?2 ORDER BY t.starts_at ASC,t.id ASC LIMIT 50`,[memberId||'',now]);
  return rows.map(row=>({id:row.id,title:row.title,area:row.area,venue:row.venue,startsAt:row.starts_at,description:row.description,accessibility:row.accessibility,capacity:row.capacity,organizer:{displayName:row.display_name},createdAt:row.created_at,publishedAt:row.published_at,interestCount:Number(row.interest_count),interested:Boolean(row.interested)}));
}

export async function rateLimit(db,authId,bucket,now) {
  const count = await one(db,`INSERT INTO community_daily_usage(auth_user_id,bucket,day,count) VALUES(?1,?2,?3,1)
    ON CONFLICT(auth_user_id,bucket,day) DO UPDATE SET count=count+1 WHERE count<?4 RETURNING count`,[authId,bucket,now.slice(0,10),DAILY_LIMITS[bucket]]);
  if (!count) fail(429,'You have reached the daily limit for this action. Please return tomorrow.');
}

export async function account(db,member,complete=false) {
  const result={membership:membership(member),posts:[],replies:[],receptions:[],meetups:[],interests:[],reports:[],appeals:[],decisions:[]};
  if (!member) return result;
  const limit = complete ? '' : ' LIMIT 200';
  const queries = [
    `SELECT * FROM community_posts WHERE author_id=? ORDER BY created_at DESC${limit}`,
    `SELECT * FROM community_replies WHERE author_id=? ORDER BY created_at DESC${limit}`,
    `SELECT * FROM community_receptions WHERE member_id=? ORDER BY updated_at DESC${limit}`,
    `SELECT * FROM community_meetups WHERE organizer_id=? ORDER BY created_at DESC${limit}`,
    `SELECT meetup_id FROM community_interests WHERE member_id=? ORDER BY created_at DESC${limit}`,
    `SELECT * FROM community_reports WHERE member_id=? ORDER BY created_at DESC${limit}`,
    `SELECT * FROM community_appeals WHERE member_id=? ORDER BY created_at DESC${limit}`,
    `SELECT entity_type,entity_id,action,reason,created_at FROM community_audit WHERE subject_member_id=? ORDER BY created_at DESC${limit}`,
  ];
  const rows=(await db.batch(queries.map(query=>stmt(db,query,[member.id])))).map(r=>r.results||[]);
  result.posts=rows[0].map(ownPost);result.replies=rows[1].map(ownReply);
  result.receptions=rows[2].map(row=>({postId:row.post_id,...reception(row)}));
  result.meetups=rows[3].map(ownMeetup);result.interests=rows[4].map(row=>row.meetup_id);
  result.reports=rows[5].map(ownCase);result.appeals=rows[6].map(ownCase);
  result.decisions=rows[7].map(row=>({entityType:row.entity_type,entityId:row.entity_id,action:row.action,reason:row.reason,createdAt:row.created_at}));
  return result;
}

export async function reviewQueue(db) {
  const privateMemberColumns=['email','introduction','area','contact_preference','status','role','created_at','review_reason','human_check','conversation_at'].map(column=>`m.${column} AS member_${column}`).join(',');
  const queries = [
    `SELECT * FROM community_members WHERE role='member' ORDER BY CASE status WHEN 'pending' THEN 0 ELSE 1 END,updated_at DESC LIMIT 100`,
    `SELECT p.*,m.display_name FROM community_posts p JOIN community_members m ON m.id=p.author_id ORDER BY CASE p.status WHEN 'pending' THEN 0 ELSE 1 END,p.updated_at DESC LIMIT 100`,
    `SELECT q.*,m.display_name FROM community_replies q JOIN community_members m ON m.id=q.author_id ORDER BY CASE q.status WHEN 'pending' THEN 0 ELSE 1 END,q.updated_at DESC LIMIT 100`,
    `SELECT t.*,m.display_name FROM community_meetups t JOIN community_members m ON m.id=t.organizer_id ORDER BY CASE t.status WHEN 'pending' THEN 0 ELSE 1 END,t.updated_at DESC LIMIT 100`,
    `SELECT r.*,m.display_name,${privateMemberColumns} FROM community_reports r JOIN community_members m ON m.id=r.member_id ORDER BY CASE r.status WHEN 'open' THEN 0 ELSE 1 END,r.created_at DESC LIMIT 100`,
    `SELECT a.*,m.display_name,${privateMemberColumns} FROM community_appeals a JOIN community_members m ON m.id=a.member_id ORDER BY CASE a.status WHEN 'open' THEN 0 ELSE 1 END,a.created_at DESC LIMIT 100`,
  ];
  const rows=(await db.batch(queries.map(query=>stmt(db,query)))).map(r=>r.results||[]);
  const caseMember=row=>membership({id:row.member_id,display_name:row.display_name,...Object.fromEntries(['email','introduction','area','contact_preference','status','role','created_at','review_reason','human_check','conversation_at'].map(column=>[column,row[`member_${column}`]]))});
  const reviewCase=row=>({...ownCase(row),member:{id:row.member_id,displayName:row.display_name},membership:caseMember(row)});
  return {members:rows[0].map(membership),posts:rows[1].map(row=>({...ownPost(row),author:{id:row.author_id,displayName:row.display_name}})),replies:rows[2].map(row=>({...ownReply(row),author:{id:row.author_id,displayName:row.display_name}})),meetups:rows[3].map(row=>({...ownMeetup(row),organizer:{id:row.organizer_id,displayName:row.display_name}})),reports:rows[4].map(reviewCase),appeals:rows[5].map(reviewCase)};
}
