import {needsEditionGrant} from './design-library.mjs';
import {websiteCoverage,deadline} from './architect-bridge.mjs';
import {compareSites,historyWindow,siteTimeline,siteVersion} from './site-history.mjs';

// All statements run under the Foundation actor and role with RLS enabled.
// The owner predicate is narrower than ordinary draft editing privileges.
export function siteHistoryBridge(call,id){
 async function history(actor,p,{version,page}){
  const {first,last}=historyWindow(version,page);
  const rows=await call(actor,`SELECT jsonb_agg(jsonb_build_object(
    'propertyId',property_id,'version',version,'at',created_at,'collection',spec->>'collection',
    'title',spec#>>'{pages,0,title}','count',jsonb_array_length(spec->'pages')) ORDER BY version DESC) AS result
   FROM atl_private.site_versions
   WHERE property_id=$1::uuid AND version BETWEEN $2::integer AND $3::integer
    AND atl_private.has_role(org_id,property_id,array['owner'])
    AND (SELECT max(version) FROM atl_private.site_versions WHERE property_id=$1::uuid)=$4::integer`,
   [id(p),first,last,version]);
  return siteTimeline(p,version,page,rows);
 }
 async function compare(actor,p,{version,source}){
  if(!siteVersion(version)||!siteVersion(source)||source>=version)throw Error('Invalid version');
  const rows=await call(actor,`SELECT jsonb_agg(jsonb_build_object(
    'propertyId',property_id,'version',version,'spec',spec) ORDER BY version DESC) AS result
   FROM atl_private.site_versions
   WHERE property_id=$1::uuid AND version IN ($2::integer,$3::integer)
    AND atl_private.has_role(org_id,property_id,array['owner'])
    AND (SELECT max(version) FROM atl_private.site_versions WHERE property_id=$1::uuid)=$2::integer`,
   [id(p),version,source]);
  return compareSites(p,version,source,rows);
 }
 async function restore(actor,p,input){
  const {version,source,confirm,stamp}=input;
  if(confirm!==true||typeof stamp!=='string'||!/^[a-f0-9]{64}$/.test(stamp)||
   Object.keys(input).some(k=>!['version','source','stamp','confirm','transition'].includes(k)))throw Error('Review and confirm this restore');
  const review=await compare(actor,p,{version,source});
  if(!review.changed||stamp!==review.stamp)throw Error('Reopen the comparison');
  const transition=input.transition;
  const changingEdition=needsEditionGrant(review);
  if(changingEdition&&!siteVersion(transition?.grant))throw Error('Website coverage required');
  const changing=changingEdition||review.current.collection!==review.selected.collection;
  if(changing?(typeof transition?.recheck!=='function'||transition.grant!==null&&!siteVersion(transition.grant)):
   transition!==undefined)throw Error('Review the collection transition');
  // Read the original row again inside the write statement. The normal save
  // path locks the property and rejects any intervening draft or restore.
  return call(actor,`WITH saved AS MATERIALIZED (
    SELECT s.org_id,s.property_id,atl_private.bridge_save_draft(s.property_id,$2::integer,s.spec) AS result
    FROM atl_private.site_versions s
    WHERE s.property_id=$1::uuid AND s.version=$3::integer AND s.spec=$4::jsonb
     AND atl_private.has_role(s.org_id,s.property_id,array['owner'])
     AND ($6::integer IS NULL OR ${websiteCoverage('$6')})
     AND ($7::timestamptz IS NULL OR clock_timestamp()<$7::timestamptz)
     AND EXISTS (SELECT 1 FROM atl_private.site_versions c WHERE c.property_id=s.property_id
      AND c.version=$2::integer AND c.spec=$5::jsonb)
   ), recorded AS (
    INSERT INTO atl_private.audit_events(org_id,property_id,actor_id,action)
    SELECT org_id,property_id,atl_private.actor_id(),
     'site.restored:'||$3::integer::text||':'||($2::integer+1)::text FROM saved
   ) SELECT result FROM saved`,
   [id(p),version,source,JSON.stringify(review.selected),JSON.stringify(review.current),
    transition?.grant??null,deadline(transition?.expires),transition?.policyVersion??0],transition);
 }
 return {history,compare,restore};
}
