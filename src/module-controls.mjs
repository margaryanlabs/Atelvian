// MERIDIAN v1. Executor and verified actor determine the writable layer.
const revision=x=>Number.isInteger(x)&&x>=0&&x<2147483647;
export const modules=Object.freeze({
 website:'Website',reservations:'Reservations',operations:'Operations',commerce:'Commerce',growth:'Growth Intelligence'
});
const names=Object.keys(modules);
export function moduleControls(call,id,platform=false){
 const history=platform?`jsonb_build_object('termHistory',coalesce((
   SELECT jsonb_agg(to_jsonb(entry) ORDER BY entry.version DESC) FROM (
    SELECT version,state,plan,expires_at,created_at FROM atl_private.entitlement_events
    WHERE property_id=e.property_id ORDER BY version DESC LIMIT 20
   ) entry),'[]'::jsonb)) ||`:'';
 return (actor,property,input={})=>{
  const p=id(property);
  const exact=(...keys)=>keys.length===Object.keys(input).length&&keys.every(k=>Object.hasOwn(input,k));
  if(exact())return call(actor,`SELECT atl_private.meridian_settings(e.property_id) || ${history}
   jsonb_build_object('term',jsonb_build_object('plan',e.plan,'state',v->>'effectiveState',
    'expiresAt',e.expires_at,'rooms',v#>'{limits,roomLimit}','included',v#>'{limits,features}'),
    'trials',(SELECT jsonb_object_agg(code,atl_private.meridian_limits(code)->'roomLimit')
     FROM unnest(array['starter','professional','intelligence']) code)) AS result
   FROM atl_private.entitlements e CROSS JOIN LATERAL atl_private.meridian_view(e) v
   WHERE e.property_id=$1::uuid`,[p]);
  const {expectedVersion,planVersion,disabled,restore,confirm}=input;
  const fields=['expectedVersion','planVersion','confirm'];
  const setting=exact(...fields,'disabled')&&Array.isArray(disabled)&&disabled.length<=names.length&&
   new Set(disabled).size===disabled.length&&Array.from(disabled).every(x=>names.includes(x));
  const reverting=exact(...fields,'restore')&&revision(restore)&&restore<expectedVersion;
  if(!revision(expectedVersion)||!revision(planVersion)||!planVersion||confirm!==true||!(setting||reverting))
   throw Error('Invalid module decision');
  return call(actor,'SELECT atl_private.meridian_configure($1::uuid,$2::integer,$3::integer,$4::text[],$5::integer) AS result',
   [p,expectedVersion,planVersion,setting?disabled:null,reverting?restore:null]);
 };
}
