import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync,readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { handleCommunity } from '../lib/community/handler.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const owner={userId:'auth-owner',email:'owner@example.test',displayName:'Owner',fullName:'Pilot Owner'};
const alice={userId:'auth-alice',email:'alice@example.test',displayName:'Alice',fullName:'Alice Example'};
const bob={userId:'auth-bob',email:'bob@example.test',displayName:'Bob',fullName:'Bob Example'};
const charlie={userId:'auth-charlie',email:'charlie@example.test',displayName:'Charlie',fullName:'Charlie Example'};
const joining={displayName:'Community member',introduction:'I would like to discuss essential services carefully and take part in a real introduction with the owner.',area:'Example town',contactPreference:'written',charterAccepted:true};
const statement={title:'Communities should influence essential networks',reasoning:'People depend on these networks every day and should have an accountable way to ask questions and challenge decisions.',counterpoint:'Investment also requires coordination beyond one local area.',topic:'water',sources:[{title:'Example source',url:'https://example.org/source'}],trimarc:'DAB',publishConsent:true,civilityConfirmed:true};
const meeting={title:'A considered conversation about water',area:'Example town',venue:'The public library meeting room',startsAt:'2027-01-12T18:00:00.000Z',description:'An optional facilitated conversation about essential services and their accountability.',accessibility:'Step-free access and written participation are available.',capacity:3,publicVenueConfirmed:true};

function fixture(t,{ownerEmail=owner.email}={}) {
  const sqlite=new DatabaseSync(':memory:');sqlite.exec('PRAGMA foreign_keys=ON');
  for(const file of readdirSync(path.join(root,'drizzle')).filter(f=>f.endsWith('.sql')).sort())sqlite.exec(readFileSync(path.join(root,'drizzle',file),'utf8'));
  t.after(()=>sqlite.close());
  const errors=[];
  const db={
    beforeBatch:null,
    prepare(query){return {query,args:[],bind(...args){return {...this,args};},async first(){try{return sqlite.prepare(query).get(...this.args)||null;}catch(e){errors.push(e.message);throw e;}},async all(){try{return {results:sqlite.prepare(query).all(...this.args),success:true};}catch(e){errors.push(e.message);throw e;}},async run(){try{const result=sqlite.prepare(query).run(...this.args);return {success:true,results:[],meta:{changes:Number(result.changes)}};}catch(e){errors.push(e.message);throw e;}}};},
    async batch(statements){if(this.beforeBatch){const hook=this.beforeBatch;this.beforeBatch=null;hook(statements);}sqlite.exec('BEGIN');try{const result=[];for(const statement of statements)result.push(await statement.all());sqlite.exec('COMMIT');return result;}catch(error){sqlite.exec('ROLLBACK');throw error;}},
  };
  let clock='2026-12-21T12:00:00.000Z';
  async function request(method,route,user=null,body={},options={}) {
    const headers=new Headers(options.headers||{});
    if(method!=='GET'){if(!headers.has('content-type'))headers.set('content-type','application/json');if(!headers.has('origin'))headers.set('origin','https://ourvoice.test');}
    const input=new Request(`https://ourvoice.test/api/community${route}`,{method,headers,...(method==='GET'?{}:{body:options.rawBody??JSON.stringify(body)})});
    const response=await handleCommunity(input,{db,user,ownerEmail,now:()=>clock});
    const data=await response.json();return {status:response.status,data,headers:response.headers,errors};
  }
  const expect=(response,status=200)=>{assert.equal(response.status,status,JSON.stringify({response:response.data,sqliteErrors:errors}));return response.data;};
  const me=async user=>expect(await request('GET','/me',user));
  const join=async(user=alice)=>expect(await request('POST','/membership',user,{...joining,displayName:user.fullName}),201).membership;
  const review=async(category,id,action,extra={})=>request('POST',`/review/${category}/${id}`,owner,{action,reason:'A considered decision after reviewing this submission.',...extra});
  const approve=async(user=alice)=>{await me(owner);const member=await join(user);expect(await review('members',member.id,'approve',{humanCheck:'written',conversationConfirmed:true}));return (await me(user)).membership;};
  const publish=async(user=alice,extra={})=>{const post=expect(await request('POST','/posts',user,{...statement,...extra}),201).post;expect(await review('posts',post.id,'approve'));return post.id;};
  return {db,sqlite,request,expect,me,join,review,approve,publish,setClock:value=>{clock=value;}};
}

test('owner binding requires the configured exact verified email; no first-user ownership or fabricated introduction',async t=>{
  const f=fixture(t,{ownerEmail:' OWNER@example.test '});
  const stranger=f.expect(await f.request('GET','/me',alice));assert.equal(stranger.isAdmin,false);assert.equal(stranger.membership,null);
  assert.equal(f.sqlite.prepare('SELECT count(*) AS n FROM community_owner_binding').get().n,0);
  const member=await f.join(alice);assert.equal(member.status,'pending');assert.equal(member.role,'member');
  f.expect(await f.request('GET','/review',alice),403);
  const admin=await f.me(owner);assert.equal(admin.isAdmin,true);assert.equal(admin.membership.status,'approved');assert.equal(admin.membership.introductionVerified,false);assert.equal(admin.membership.conversationAt,null);
  const sameEmailDifferentId={...owner,userId:'different-account'};assert.equal((await f.me(sameEmailDifferentId)).isAdmin,false);
  const response=await handleCommunity(new Request('https://ourvoice.test/api/community/me'),{db:f.db,user:alice,ownerEmail:alice.email});assert.equal((await response.json()).isAdmin,false);
  f.expect(await f.review('members',admin.membership.id,'suspend'),403);
});

test('missing owner configuration never elevates a signed-in person',async t=>{
  const f=fixture(t,{ownerEmail:''});const state=await f.me(owner);assert.equal(state.isAdmin,false);assert.equal(state.membership,null);
  assert.equal(f.sqlite.prepare('SELECT count(*) AS n FROM community_members').get().n,0);
});

test('write boundary requires same origin, JSON, active authentication and bounded body',async t=>{
  const f=fixture(t);
  f.expect(await f.request('POST','/membership',null,joining),401);
  f.expect(await f.request('POST','/membership',alice,joining,{headers:{origin:'https://other.test'}}),403);
  f.expect(await f.request('POST','/membership',alice,joining,{headers:{'sec-fetch-site':'cross-site'}}),403);
  f.expect(await f.request('POST','/membership',alice,joining,{headers:{'content-type':'text/plain'}}),415);
  f.expect(await f.request('POST','/membership',alice,{}, {rawBody:'{broken'}),400);
  f.expect(await f.request('POST','/membership',alice,{}, {rawBody:' '.repeat(50001)}),413);
  f.expect(await f.request('POST','/membership',alice,{...joining,charterAccepted:false}),400);
  assert.equal(f.sqlite.prepare('SELECT count(*) AS n FROM community_members').get().n,0);
});

test('membership cannot post until an owner records a real introduction; declined appeals can lead to explicit approval',async t=>{
  const f=fixture(t);await f.me(owner);const member=await f.join();
  f.expect(await f.request('POST','/posts',alice,statement),403);
  f.expect(await f.review('members',member.id,'approve'),400);
  f.expect(await f.review('members',member.id,'approve',{humanCheck:'automated',conversationConfirmed:true}),400);
  f.expect(await f.review('members',member.id,'decline'));
  const appeal=f.expect(await f.request('POST','/appeals',alice,{reason:'I would like the application decision reconsidered after another conversation.'}),201).appeal;
  f.expect(await f.request('POST',`/review/appeals/${appeal.id}`,owner,{resolve:true,reason:'We can arrange a new written introduction and reconsider the decision.'}));
  assert.equal((await f.me(alice)).membership.status,'declined');
  f.expect(await f.review('members',member.id,'approve',{humanCheck:'accessible_alternative',conversationConfirmed:true}));
  const now=(await f.me(alice)).membership;assert.equal(now.status,'approved');assert.equal(now.humanCheck,'accessible_alternative');assert.equal(now.introductionVerified,true);
  f.expect(await f.review('members',member.id,'approve',{humanCheck:'written',conversationConfirmed:true}),409);
});

test('publication is opt-in, pending content is private, and public projections never expose private membership or review data',async t=>{
  const f=fixture(t);await f.approve();
  f.expect(await f.request('POST','/posts',alice,{...statement,publishConsent:false}),400);
  f.expect(await f.request('POST','/posts',alice,{...statement,civilityConfirmed:false}),400);
  f.expect(await f.request('POST','/posts',alice,{...statement,sources:[{title:'Bad link',url:'javascript:alert(1)'}]}),400);
  f.expect(await f.request('POST','/posts',alice,{...statement,trimarc:'EEE'}),400);
  const post=f.expect(await f.request('POST','/posts',alice,{...statement,trimarc:'EEE0',authorId:'forged-owner',status:'published'}),201).post;
  assert.equal(post.status,'pending');assert.deepEqual(f.expect(await f.request('GET','/feed')).posts,[]);
  f.expect(await f.request('GET',`/posts/${post.id}`,alice),404);
  f.expect(await f.request('POST',`/review/posts/${post.id}`,alice,{action:'approve',reason:'Trying to approve my own post without authority.'}),403);
  f.expect(await f.review('posts',post.id,'approve',{reason:'PRIVATE-MODERATOR-DECISION: exact submitted version reviewed.'}));
  const feed=f.expect(await f.request('GET','/feed'));assert.equal(feed.posts.length,1);assert.equal(feed.posts[0].trimarc,'EEE0');assert.deepEqual(feed.posts[0].author,{displayName:alice.fullName});
  const serialised=JSON.stringify(feed);for(const secret of ['auth-alice',alice.email,joining.introduction,'PRIVATE-MODERATOR-DECISION','authorId','reviewReason'])assert.equal(serialised.includes(secret),false,secret);
  const account=f.expect(await f.request('GET','/account',alice));assert.match(account.posts[0].reviewReason,/PRIVATE-MODERATOR/);assert.equal(account.membership.email,alice.email);
  assert.equal(f.expect(await f.request('GET','/account',bob)).posts.length,0);
});

test('reception zero and private reasoning stay private; only explicit shared current-member choices enter totals',async t=>{
  const f=fixture(t);await f.approve(alice);const b=await f.approve(bob);const post=await f.publish(alice);
  f.expect(await f.request('POST',`/posts/${post}/reception`,bob,{value:0}),400);
  f.expect(await f.request('POST',`/posts/${post}/reception`,bob,{value:0,reason:'PRIVATE-RECEPTION-REASON',shareInTotals:false,memberId:'forged'}));
  let detail=f.expect(await f.request('GET',`/posts/${post}`,bob));assert.equal(detail.myReception.value,0);assert.equal(detail.post.responseCount,0);
  const publicDetail=f.expect(await f.request('GET',`/posts/${post}`));assert.equal(publicDetail.myReception,null);assert.equal(JSON.stringify(publicDetail).includes('PRIVATE-RECEPTION-REASON'),false);
  f.expect(await f.request('POST',`/posts/${post}/reception`,bob,{value:0,shareInTotals:true}));detail=f.expect(await f.request('GET',`/posts/${post}`));assert.equal(detail.post.receptionTotals['0'],1);assert.equal(detail.post.responseCount,1);
  f.expect(await f.request('POST',`/posts/${post}/reception`,bob,{value:3,shareInTotals:true}));detail=f.expect(await f.request('GET',`/posts/${post}`));assert.equal(detail.post.receptionTotals['0'],0);assert.equal(detail.post.receptionTotals['3'],1);
  f.expect(await f.review('members',b.id,'suspend'));assert.equal(f.expect(await f.request('GET',`/posts/${post}`)).post.responseCount,0);
  assert.equal(f.expect(await f.request('GET','/account',bob)).receptions[0].value,3);
  f.expect(await f.request('POST',`/posts/${post}/reception`,bob,{value:2,shareInTotals:true}),403);
  f.expect(await f.request('DELETE',`/posts/${post}/reception`,bob,{}));assert.equal(f.expect(await f.request('GET','/account',bob)).receptions.length,0);
});

test('suspending an author removes their posts and replies from public results without hiding their own export',async t=>{
  const f=fixture(t);const a=await f.approve(alice);await f.approve(bob);const alicePost=await f.publish(alice),bobPost=await f.publish(bob);
  const reply=f.expect(await f.request('POST',`/posts/${bobPost}/replies`,alice,{body:'Could we identify the evidence that would change this proposal?',kind:'question',publishConsent:true}),201).reply;
  assert.equal(f.expect(await f.request('GET',`/posts/${bobPost}`)).replies.length,0);f.expect(await f.review('replies',reply.id,'approve'));
  f.expect(await f.review('members',a.id,'suspend'));
  f.expect(await f.request('GET',`/posts/${alicePost}`),404);assert.equal(f.expect(await f.request('GET',`/posts/${bobPost}`)).replies.length,0);
  const exported=f.expect(await f.request('GET','/export',alice));assert.equal(exported.account.posts.length,1);assert.equal(exported.account.replies.length,1);
  f.expect(await f.request('POST',`/replies/${reply.id}/withdraw`,alice,{}));assert.equal(f.expect(await f.request('GET','/account',alice)).replies[0].status,'withdrawn');
});

test('reports and appeals stay private, require reasons, and resolution does not silently change membership',async t=>{
  const f=fixture(t);await f.approve(alice);const pending=await f.join(bob);const post=await f.publish(alice);
  const report=f.expect(await f.request('POST','/reports',bob,{postId:post,reason:'PRIVATE-REPORT: this factual claim needs a clearer source.'}),201).report;
  const appeal=f.expect(await f.request('POST','/appeals',bob,{reason:'PRIVATE-APPEAL: please explain the next step in my introduction.'}),201).appeal;
  f.expect(await f.request('POST','/appeals',bob,{reason:'Another appeal before the first one has been resolved.'}),409);
  f.expect(await f.request('POST',`/review/reports/${report.id}`,bob,{resolve:true,reason:'Trying to resolve my report as a member.'}),403);
  const queue=f.expect(await f.request('GET','/review',owner));assert.equal(queue.members.find(m=>m.id===pending.id).email,bob.email);assert.equal(queue.reports.length,1);
  f.expect(await f.request('POST',`/review/reports/${report.id}`,owner,{resolve:true,reason:'We checked the source and have recorded the outcome here.'}));
  f.expect(await f.request('POST',`/review/appeals/${appeal.id}`,owner,{resolve:true,reason:'The written introduction is the next step; membership remains pending.'}));
  assert.equal((await f.me(bob)).membership.status,'pending');assert.equal(f.expect(await f.request('GET','/account',bob)).appeals[0].status,'resolved');
  assert.equal(f.expect(await f.request('GET','/account',alice)).reports.length,0);
  const feed=JSON.stringify(f.expect(await f.request('GET','/feed')));assert.equal(feed.includes('PRIVATE-REPORT'),false);assert.equal(feed.includes('PRIVATE-APPEAL'),false);
});

test('meetups require a public-venue declaration, future UTC time and review; interest exposes no member list',async t=>{
  const f=fixture(t);await f.approve(alice);await f.approve(bob);await f.approve(charlie);
  f.expect(await f.request('POST','/meetups',alice,{...meeting,publicVenueConfirmed:false}),400);
  f.expect(await f.request('POST','/meetups',alice,{...meeting,startsAt:'2026-01-01T12:00:00Z'}),400);
  f.expect(await f.request('POST','/meetups',alice,{...meeting,startsAt:'2027-02-30T12:00:00Z'}),400);
  const meetup=f.expect(await f.request('POST','/meetups',alice,meeting),201).meetup;assert.equal(f.expect(await f.request('GET','/meetups')).meetups.length,0);
  f.expect(await f.review('meetups',meetup.id,'approve'));
  for(const user of [alice,bob,charlie])f.expect(await f.request('POST',`/meetups/${meetup.id}/interest`,user,{interested:true}));
  f.expect(await f.request('POST',`/meetups/${meetup.id}/interest`,bob,{interested:true}));
  f.expect(await f.request('POST',`/meetups/${meetup.id}/interest`,owner,{interested:true}),409);
  const publicList=f.expect(await f.request('GET','/meetups'));assert.equal(publicList.meetups[0].interestCount,3);assert.equal(publicList.meetups[0].interested,false);
  const serialised=JSON.stringify(publicList);for(const privateValue of [bob.email,'auth-bob',charlie.fullName])assert.equal(serialised.includes(privateValue),false);
  assert.equal(f.expect(await f.request('GET','/meetups',bob)).meetups[0].interested,true);
});

test('publication quotas never prevent owner-only withdrawals, private-consent removal or meetup opt-out',async t=>{
  const f=fixture(t);const member=await f.approve(alice);await f.approve(bob);const post=await f.publish(alice);
  const reply=f.expect(await f.request('POST',`/posts/${post}/replies`,alice,{body:'This is my considered reply that I may later withdraw.',kind:'counterpoint',publishConsent:true}),201).reply;
  const meetup=f.expect(await f.request('POST','/meetups',alice,meeting),201).meetup;f.expect(await f.review('meetups',meetup.id,'approve'));
  f.expect(await f.request('POST',`/meetups/${meetup.id}/interest`,alice,{interested:true}));f.expect(await f.request('POST',`/posts/${post}/reception`,alice,{value:0,shareInTotals:true}));
  for(const bucket of ['posts','replies','meetups','interest','reception'])f.sqlite.prepare('INSERT INTO community_daily_usage(auth_user_id,bucket,day,count) VALUES(?,?,?,999) ON CONFLICT(auth_user_id,bucket,day) DO UPDATE SET count=999').run(alice.userId,bucket,'2026-12-21');
  f.expect(await f.request('POST',`/posts/${post}/withdraw`,bob,{}),404);
  f.expect(await f.review('members',member.id,'suspend'));
  f.expect(await f.request('DELETE',`/posts/${post}/reception`,alice,{}));
  f.expect(await f.request('POST',`/meetups/${meetup.id}/interest`,alice,{interested:false}));
  for(let repeat=0;repeat<2;repeat++){
    f.expect(await f.request('POST',`/posts/${post}/withdraw`,alice,{}));
    f.expect(await f.request('POST',`/replies/${reply.id}/withdraw`,alice,{}));
    f.expect(await f.request('POST',`/meetups/${meetup.id}/withdraw`,alice,{}));
  }
  const own=f.expect(await f.request('GET','/account',alice));assert.equal(own.posts[0].status,'withdrawn');assert.equal(own.replies[0].status,'withdrawn');assert.equal(own.meetups[0].status,'cancelled');assert.deepEqual(own.receptions,[]);assert.deepEqual(own.interests,[]);
});

test('pending and daily limits are enforced by atomic writes, not a client-supplied status',async t=>{
  const f=fixture(t);await f.approve();const pending=[];
  for(let i=0;i<3;i++)pending.push(f.expect(await f.request('POST','/posts',alice,statement),201).post.id);
  f.expect(await f.request('POST','/posts',alice,{...statement,status:'published'}),409);
  assert.equal(f.sqlite.prepare('SELECT count(*) AS n FROM community_posts').get().n,3);
  for(const id of pending)f.expect(await f.review('posts',id,'approve'));
  f.expect(await f.request('POST','/posts',alice,statement),201);
  f.expect(await f.request('POST','/posts',alice,statement),429);
});

test('status change and audit record commit atomically; stale review is rejected without a false audit',async t=>{
  const f=fixture(t);await f.approve();const post=f.expect(await f.request('POST','/posts',alice,statement),201).post;
  f.sqlite.exec("CREATE TRIGGER reject_audit BEFORE INSERT ON community_audit WHEN NEW.entity_type='posts' BEGIN SELECT RAISE(ABORT,'test audit failure'); END");
  f.expect(await f.review('posts',post.id,'approve'),500);
  assert.equal(f.sqlite.prepare('SELECT status FROM community_posts WHERE id=?').get(post.id).status,'pending');
  f.sqlite.exec('DROP TRIGGER reject_audit');
  f.db.beforeBatch=statements=>{assert.match(statements[0].query,/UPDATE community_posts/);f.sqlite.prepare('UPDATE community_posts SET version=version+1 WHERE id=?').run(post.id);};
  f.expect(await f.review('posts',post.id,'approve'),409);
  assert.equal(f.sqlite.prepare("SELECT count(*) AS n FROM community_audit WHERE entity_type='posts'").get().n,0);
  f.expect(await f.review('posts',post.id,'approve'));
});

test('complete export includes more than the account preview and never another member’s records',async t=>{
  const f=fixture(t);const member=await f.approve(alice);await f.approve(bob);
  const insert=f.sqlite.prepare("INSERT INTO community_posts(id,author_id,title,reasoning,counterpoint,topic,sources_json,trimarc,publish_consent,civility_confirmed,status,created_at,updated_at) VALUES(?,?,'Test statement for export','This is a private test record used only in an in-memory database.','','water','[]',NULL,1,1,'pending',?,?)");
  for(let i=0;i<205;i++)insert.run(`export-${i}`,member.id,'2026-12-21T12:00:00.000Z','2026-12-21T12:00:00.000Z');
  assert.equal(f.expect(await f.request('GET','/account',alice)).posts.length,200);
  const exported=f.expect(await f.request('GET','/export',alice));assert.equal(exported.account.posts.length,205);assert.equal(exported.user.email,alice.email);
  assert.equal(f.expect(await f.request('GET','/export',bob)).account.posts.length,0);
  f.expect(await f.request('GET','/export'),401);
});

test('responses are not cached and attacker-supplied identity headers do not override the trusted caller',async t=>{
  const f=fixture(t);await f.me(owner);
  const result=await f.request('GET','/review',alice,{}, {headers:{'oai-authenticated-user-id':owner.userId,'oai-authenticated-user-email':owner.email}});
  f.expect(result,403);assert.equal(result.headers.get('cache-control'),'no-store');
  f.expect(await f.request('GET','/posts/../../review'),404);
});

test('exact private membership lookup and appeal linkage are owner-only and identify the correct person',async t=>{
  const f=fixture(t);await f.me(owner);const member=await f.join(bob);
  const appeal=f.expect(await f.request('POST','/appeals',bob,{reason:'Please discuss an accessible alternative for the introduction with me.'}),201).appeal;
  const queue=f.expect(await f.request('GET','/review',owner));const item=queue.appeals.find(row=>row.id===appeal.id);
  assert.equal(item.member.id,member.id);assert.equal(item.membership.id,member.id);assert.equal(item.membership.email,bob.email);
  const exact=f.expect(await f.request('GET',`/review/members/${member.id}`,owner));assert.equal(exact.membership.id,member.id);assert.equal(exact.membership.introduction,joining.introduction);
  assert.equal(JSON.stringify(exact).includes(bob.userId),false);
  f.expect(await f.request('GET',`/review/members/${member.id}`,bob),403);
  f.expect(await f.request('GET',`/review/members/${member.id}`,alice),403);
  f.expect(await f.request('GET',`/review/members/${member.id}`),401);
  f.expect(await f.request('GET','/review/members/does-not-exist',owner),404);
});
