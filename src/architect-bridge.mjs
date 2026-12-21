import {isDeepStrictEqual} from 'node:util';
import {siteVersion} from './site-history.mjs';
import {normalizeSiteSpec} from './site-spec.mjs';
import {proposeDesign} from './architect.mjs';

// Shared by an ARCHITECT save and G22 recovery to an alternate collection.
// Only fixed parameter positions from these two statements are interpolated.
export function websiteCoverage(parameter){
 return `EXISTS (SELECT 1 FROM atl_private.properties p
   JOIN atl_private.entitlements e ON e.property_id=p.id AND e.org_id=p.org_id
   CROSS JOIN LATERAL atl_private.meridian_modules(e.property_id,e.plan) m
   WHERE p.id=s.property_id AND p.org_id=s.org_id AND e.version=${parameter}::integer
   AND e.state IN ('active','trial') AND e.expires_at>clock_timestamp()
   AND (m->'features') ? 'website' AND (m->>'version')::integer=$8::integer
   AND p.room_count<=(atl_private.meridian_limits(e.plan)->>'roomLimit')::integer)`;
}
export function deadline(expires){
 if(expires==null)return null;
 if(!Number.isSafeInteger(expires)||expires<=0)throw Error('Invalid design deadline');
 return new Date(expires).toISOString();
}

// Only accept a constrained design operation on an exact private draft.
// The browser cannot send a replacement SiteSpec or its own privileges.
export function saveDesign(call,actor,id,input){
 const {version,source,page,layout,collection,grant,recheck,confirm,stamp}=input;
 if(!siteVersion(version)||!siteVersion(grant)||confirm!==true||typeof recheck!=='function'||
  typeof stamp!=='string'||!/^[0-9a-f]{64}$/.test(stamp)||typeof layout!=='string'||
  Object.keys(input).some(k=>!['version','source','page','layout','collection','navigation','edition','grant','policyVersion','expires','recheck','confirm','stamp'].includes(k)))
  throw Error('Invalid design decision');
 const before=normalizeSiteSpec(source);
 if(!isDeepStrictEqual(before,source))throw Error('Invalid saved design');
 const after=proposeDesign(before,{collection,page,layout,navigation:input.navigation,edition:input.edition});
 if(isDeepStrictEqual(before,after))throw Error('No design change');
 // Foundation takes the same site and entitlement locks as enrollment, then
 // rereads permissions and site state in the next READ COMMITTED statement.
 return call(actor,`WITH saved AS MATERIALIZED (
  SELECT s.org_id,s.property_id,atl_private.bridge_save_draft(s.property_id,$2::integer,$4::jsonb) AS result
  FROM atl_private.site_versions s
  WHERE s.property_id=$1::uuid AND s.version=$2 AND s.spec=$3::jsonb
   AND atl_private.has_role(s.org_id,s.property_id,array['owner'])
   AND ${websiteCoverage('$5')}
   AND ($7::timestamptz IS NULL OR clock_timestamp()<$7::timestamptz)
 ), recorded AS (
  INSERT INTO atl_private.audit_events(org_id,property_id,actor_id,action)
  SELECT org_id,property_id,atl_private.actor_id(),'site.design:'||($2::integer+1)::text||':'||$6::text FROM saved
 ) SELECT result FROM saved`,[id,version,JSON.stringify(before),JSON.stringify(after),grant,stamp,deadline(input.expires),input.policyVersion??0],{recheck});
}
