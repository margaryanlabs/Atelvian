import {prepareQualityReview} from './factory-quality-review.mjs';
import {qualityReport,qualityURL} from './factory-quality.mjs';
import {e,hidden,link} from './factory-revenue-format.mjs';

export function timingBridge(call,id){
 function begin(actor,input){
  if(input.prepared!==true||Object.keys(input).length!==1)throw Error('Prepared assets required');
  return call(actor,`INSERT INTO atl_private.prepared_sessions(actor_id) VALUES(atl_private.actor_id())
    RETURNING jsonb_build_object('requestKey',request_key,'startedAt',started_at) AS result`,[]);
 }
 const owned=`r.actor_id=t.actor_id AND r.request_key=t.request_key AND t.started_at<=r.created_at
   AND atl_private.has_role(r.org_id,r.property_id,array['owner'])`;
 const binding=`${owned} AND r.property_id=$1::uuid`;
 // Keep the project list bounded and ordered by bridge_projects. Never send
 // request keys, clock values or review scopes to the hotel directory.
 function timedProjects(actor){
  return call(actor,`SELECT coalesce(jsonb_agg(project || coalesce(open.session,'{}'::jsonb)
    ORDER BY position),'[]'::jsonb) AS result
   FROM jsonb_array_elements(atl_private.bridge_projects()) WITH ORDINALITY AS hotels(project,position)
   LEFT JOIN LATERAL (
    SELECT jsonb_build_object('preparingVersion',(SELECT max(version)
     FROM atl_private.site_versions WHERE property_id=r.property_id)) AS session
    FROM atl_private.prepared_sessions t,atl_private.onboarding_requests r
    WHERE ${owned} AND r.property_id=(project->>'id')::uuid AND t.finished_at IS NULL
   ) AS open ON true`,[]);
 }
 function timing(actor,p){
  return call(actor,`SELECT coalesce((SELECT jsonb_build_object('startedAt',t.started_at,
   'finishedAt',t.finished_at,'scope',t.review_scope,'version',t.draft_version)
   FROM atl_private.prepared_sessions t,atl_private.onboarding_requests r
   WHERE ${binding}),'{}'::jsonb) AS result`,[id(p)]);
 }
 function finish(actor,p,input){
  const {scope,version,expiresAt,recheck}=input;
  if(Object.keys(input).some(k=>!['scope','version','expiresAt','recheck','confirm'].includes(k))||
   input.confirm!==true||typeof scope!=='string'||!/^[a-f0-9]{64}$/.test(scope)||
   !Number.isSafeInteger(version)||version<1||!Number.isSafeInteger(expiresAt)||typeof recheck!=='function')
   throw Error('Check timing scope');
  return call(actor,`WITH measured AS (
   UPDATE atl_private.prepared_sessions t SET finished_at=clock_timestamp(),draft_version=$2::integer,review_scope=$3::text
   FROM atl_private.onboarding_requests r WHERE ${binding} AND t.finished_at IS NULL
    AND clock_timestamp()<$4::timestamptz AND $2=(SELECT max(version) FROM atl_private.site_versions WHERE property_id=$1)
   RETURNING r.org_id,r.property_id,t.actor_id,t.started_at,t.finished_at
  ), recorded AS (
   INSERT INTO atl_private.audit_events(org_id,property_id,actor_id,action)
    SELECT org_id,property_id,actor_id,'factory.measured:'||$2::integer::text||':'||$3 FROM measured
  ) SELECT true AS result FROM measured`,[id(p),version,scope,new Date(expiresAt).toISOString()],{recheck});
 }
 return {begin,timing,timedProjects,finish};
}

function preparationChecks(v){
 const profile=qualityURL(v.base,v.version,'profile');
 const proof=v.pages.find(p=>!p.checked)?.proof;
 return [
  [v.totals.blocker===0,v.totals.blocker+' blocking '+(v.totals.blocker===1?'finding':'findings'),qualityURL(v.base,v.version,'overview','blocker')+'#findings'],
  [v.active,'Connect the approved hotel profile',profile],
  [v.pages.length>0&&v.reviewed===v.pages.length,'Review page copy · '+v.reviewed+' of '+v.pages.length,proof??qualityURL(v.base,v.version,'pages')],
  [v.rooms===v.declared,v.rooms===null?'Verify room inventory':'Match inventory · '+v.rooms+' of '+v.declared+' rooms',profile],
  [v.contacts>0,'Verify a hotel contact',profile],
  [v.photoCount>0,'Check photo permissions',profile]
 ];
}

export function readyForReview(v){
 return preparationChecks(v).every(([done])=>done);
}

export function timingPanel(v,template,measurement,csrf){
 if(!measurement?.startedAt)return '';
 const {startedAt,finishedAt,scope,version}=measurement;
 const title='<h2 id="preparation">Prepared session</h2>';
 if(finishedAt){
  if(!template||version!==v.version||scope!==template.scope)
   return title+'<p>The measurement belongs to an earlier review. It cannot be reused here.</p>';
  const ms=Date.parse(finishedAt)-Date.parse(startedAt);
  if(!Number.isSafeInteger(ms)||ms<=0)return title+'<p>Timing unavailable.</p>';
  return title+`<p data-elapsed="${ms}">${ms/1000} seconds · ${ms<900000?'Under 15 minutes':'Target missed'}</p>
   <p>Independent review is still required. This measurement does not approve the website.</p>
   <details><summary>Timing reference</summary><label>Session and review scope<textarea readonly rows="7">${e(JSON.stringify({
    propertyId:template.propertyId,version,scope,startedAt:Date.parse(startedAt),finishedAt:Date.parse(finishedAt)
   },null,2))}</textarea></label></details>`;
 }
 const intro=title+'<p>Started '+e(new Date(startedAt).toISOString().slice(0,19).replace('T',' '))+' UTC. Time continues while you are signed out.</p>';
 const checks=preparationChecks(v),remaining=checks.filter(([done])=>!done);
 if(remaining.length)return intro+`<div class="preparation">
  <p class="eyebrow">${checks.length-remaining.length} of ${checks.length} checks complete</p>
  <ol>${remaining.map(([,label,url])=>'<li>'+link(url,label)+'</li>').join('')}</ol>
  </div>`;
 if(!template)return intro+'<p>Reopen the hotel profile to check review access.</p>';
 return intro+`<form class="session-time" action="${e(v.base)}/timing" method="post">
   ${hidden('csrf',csrf)}${hidden('version',v.version)}${hidden('scope',template.scope)}
   <label><input type="checkbox" name="confirm" value="yes" required> This private preview is ready for independent review.</label>
   <button type="submit">Finish timing</button></form>`;
}

export async function finishTiming({call,id,form,profiles,redirect,failure}){
 try{
  if(form.confirm!=='yes'||Object.keys(form).length!==4||await call('owner.access',id)!==true)
   return failure(403,'Timing unavailable.');
  const hotel=await call('hotel.get',id),draft=await call('site.get',id);
  if(hotel?.id!==id||draft?.propertyId!==id||String(draft.version)!==form.version)throw Error();
  const recheck=async()=>{
   const profile=await profiles.inspect(hotel,draft);
   const template=prepareQualityReview(hotel,draft,profile);
   return template.scope===form.scope&&readyForReview(qualityReport(hotel,draft,profile));
  };
  const profile=await profiles.inspect(hotel,draft);
  const {scope,expiresAt,version}=prepareQualityReview(hotel,draft,profile);
  if(scope!==form.scope||!readyForReview(qualityReport(hotel,draft,profile)))throw Error();
  if(await call('factory.finish',id,{scope,expiresAt,version,recheck,confirm:true})!==true)throw Error();
  return redirect(qualityURL('/studio/project/'+id,version,'evidence'));
 }catch{return failure(409,'Reopen the current operator review.')}
}
