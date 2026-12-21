import { ApiError,fail,identifier,readMutation,TOPICS } from './validation.mjs';
import { identity,membership,one,all,publicPostQuery,publicPost,publicPostById,publicReplies,publicMeetups,reception,eligiblePost,account,reviewQueue } from './repository.mjs';
import { requireUser,requireAdmin,applyMembership,submitPost,submitReply,recordReception,removeReception,withdrawPost,withdrawContribution,submitCase,proposeMeetup,meetupInterest,moderate } from './mutations.mjs';

const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Cookie'}});

/**
 * Identity is supplied only by the trusted Sites dispatch wrapper, never JSON or client headers.
 * @param {Request} request
 * @param {{db: D1Database | undefined, user?: {userId:string,email:string,displayName?:string,fullName?:string|null}|null, ownerEmail?:string, now?:()=>string}} options
 */
export async function handleCommunity(request,{db,user=null,ownerEmail='',now=()=>new Date().toISOString()}) {
  try {
    if(!db)fail(503,'The community database is not configured yet.');
    const timestamp=now(),url=new URL(request.url),method=request.method.toUpperCase();
    const prefix='/api/community';
    if(url.pathname!==prefix&&!url.pathname.startsWith(`${prefix}/`))fail(404,'Endpoint not found.');
    let parts;try{parts=url.pathname.slice(prefix.length).split('/').filter(Boolean).map(decodeURIComponent);}catch{fail(400,'Invalid request path.');}
    let body=null;
    if(method==='POST'||method==='DELETE')body=await readMutation(request);
    else if(method!=='GET')fail(405,'This method is not supported.');
    const who=await identity(db,user,ownerEmail,timestamp);
    const key=parts.join('/');
    if(method==='GET') {
      if(key==='me')return json({ok:true,user:user?{displayName:user.fullName||user.displayName||'Signed-in member',email:user.email}:null,membership:membership(who.member),isAdmin:who.isAdmin});
      if(key==='feed') {
        const topic=url.searchParams.get('topic')||'',cursor=url.searchParams.get('cursor')||'';
        if(topic&&topic!=='all'&&!TOPICS.includes(topic))fail(400,'Choose a valid topic.');
        let conditions=`${eligiblePost}`,args=[];
        if(topic&&topic!=='all'){conditions+=' AND p.topic=?';args.push(topic);}
        if(cursor){const [date,id,...extra]=cursor.split('~');if(extra.length||!date||!Number.isFinite(Date.parse(date))||new Date(date).toISOString()!==date)fail(400,'Invalid feed cursor.');identifier(id);conditions+=' AND (p.published_at<? OR (p.published_at=? AND p.id<?))';args.push(date,date,id);}
        const rows=await all(db,`${publicPostQuery} WHERE ${conditions} ORDER BY p.published_at DESC,p.id DESC LIMIT 31`,args);
        const selected=rows.slice(0,30),last=selected.at(-1);
        return json({ok:true,posts:selected.map(publicPost),nextCursor:rows.length>30?`${last.published_at}~${last.id}`:null});
      }
      if(parts.length===2&&parts[0]==='posts') {
        const id=identifier(parts[1]),row=await publicPostById(db,id),replies=await publicReplies(db,id);
        const own=who.member?await one(db,'SELECT * FROM community_receptions WHERE post_id=? AND member_id=?',[id,who.member.id]):null;
        return json({ok:true,post:publicPost(row),replies,myReception:reception(own)});
      }
      if(key==='meetups')return json({ok:true,meetups:await publicMeetups(db,who.member?.id,timestamp)});
      if(key==='account'){requireUser(who);return json({ok:true,...await account(db,who.member)});}
      if(key==='export'){requireUser(who);return json({ok:true,exportedAt:timestamp,user:{displayName:user.fullName||user.displayName||'Signed-in member',email:user.email},account:await account(db,who.member,true)});}
      if(key==='review'){requireAdmin(who);return json({ok:true,...await reviewQueue(db)});}
      if(parts.length===3&&parts[0]==='review'&&parts[1]==='members'){
        requireAdmin(who);const row=await one(db,'SELECT * FROM community_members WHERE id=?',[identifier(parts[2])]);
        if(!row)fail(404,'Membership record not found.');return json({ok:true,membership:membership(row)});
      }
      fail(404,'Endpoint not found.');
    }
    requireUser(who);
    let result,status=200;
    if(method==='POST'&&key==='membership'){result=await applyMembership(db,who,body,timestamp);status=201;}
    else if(method==='POST'&&key==='posts'){result=await submitPost(db,who,body,timestamp);status=201;}
    else if(parts[0]==='posts'&&parts.length===3) {
      const id=identifier(parts[1]);
      if(parts[2]==='replies'&&method==='POST'){result=await submitReply(db,who,id,body,timestamp);status=201;}
      else if(parts[2]==='reception'&&method==='POST')result=await recordReception(db,who,id,body,timestamp);
      else if(parts[2]==='reception'&&method==='DELETE')result=await removeReception(db,who,id,timestamp);
      else if(parts[2]==='withdraw'&&method==='POST')result=await withdrawPost(db,who,id,timestamp);
      else fail(404,'Endpoint not found.');
    }
    else if(method==='POST'&&['reports','appeals'].includes(key)){result=await submitCase(db,who,key,body,timestamp);status=201;}
    else if(method==='POST'&&key==='meetups'){result=await proposeMeetup(db,who,body,timestamp);status=201;}
    else if(method==='POST'&&parts.length===3&&parts[0]==='meetups'&&parts[2]==='interest')result=await meetupInterest(db,who,identifier(parts[1]),body,timestamp);
    else if(method==='POST'&&parts.length===3&&['replies','meetups'].includes(parts[0])&&parts[2]==='withdraw')result=await withdrawContribution(db,who,parts[0],identifier(parts[1]),timestamp);
    else if(method==='POST'&&parts.length===3&&parts[0]==='review')result=await moderate(db,who,parts[1],identifier(parts[2]),body,timestamp);
    else fail(404,'Endpoint not found.');
    return json({ok:true,...result},status);
  } catch(error) {
    if(error instanceof ApiError)return json({error:error.message},error.status);
    console.error('OurVoice community request failed; no request contents were logged.');
    return json({error:'This request could not be completed. Please check your account before trying a submission again.'},500);
  }
}
