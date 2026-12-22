// Founder-only portfolio projection: no guest records, contact details or hotel writes.
const size=24,validPage=n=>Number.isSafeInteger(n)&&n>=1&&n<=100000;
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sql=`SELECT CASE WHEN atl_private.meridian_is_founder() THEN jsonb_build_object(
 'total',(SELECT count(*) FROM atl_private.properties),
 'hotels',coalesce((SELECT jsonb_agg(to_jsonb(h) ORDER BY h.name,h.id) FROM (
  SELECT p.id,p.name,p.city,p.country,p.room_count AS rooms,
   coalesce(t.plan,'unenrolled') AS plan,
   CASE WHEN t.state IN ('active','trial') AND t.expires_at<=now() THEN 'expired'
        ELSE coalesce(t.state,'unenrolled') END AS status
  FROM atl_private.properties p LEFT JOIN atl_private.entitlements t ON t.property_id=p.id
  ORDER BY p.name,p.id LIMIT 24 OFFSET $1::integer
 ) h),'[]'::jsonb)) END AS result`;
export function portfolioBridge(call){
 return (actor,property,input)=>{
  if(property!=null||Object.keys(input).length!==1||!validPage(input.page))throw Error('Invalid portfolio selection');
  return call(actor,sql,[(input.page-1)*size]);
 };
}
export function portfolioPage(params){
 const items=params.getAll('page');
 if([...params.keys()].some(k=>k!=='page')||items.length>1)return null;
 if(!items.length)return 1;
 if(!/^[1-9][0-9]{0,5}$/.test(items[0])||!validPage(Number(items[0])))return null;
 return Number(items[0]);
}
export function renderPortfolio(snapshot,page,owned=[],settings=false){
 const {total,hotels}=snapshot??{};
 if(!validPage(page)||!Number.isSafeInteger(total)||total<0||!Array.isArray(hotels)||hotels.length!==Math.min(size,Math.max(0,total-(page-1)*size)))throw Error('Invalid portfolio snapshot');
 if(!Array.isArray(owned)||!owned.every(x=>uuid.test(x)))throw Error('Invalid membership');
 const own=new Set(owned.map(x=>x.toLowerCase())),seen=new Set();
 const cards=hotels.map(h=>{
  if(!uuid.test(h?.id??'')||seen.has(h.id)||typeof h.name!=='string'||typeof h.city!=='string'||! /^[A-Z]{2}$/.test(h.country)||
   !Number.isSafeInteger(h.rooms)||h.rooms<1||h.rooms>10000||
   !['unenrolled','preview','starter','professional','intelligence'].includes(h.plan)||!['unenrolled','preview','active','trial','expired','suspended'].includes(h.status))throw Error('Invalid portfolio entry');
  seen.add(h.id);
  return '<article><p class="kicker">'+e(h.city)+' · '+e(h.country)+'</p><h2>'+e(h.name)+'</h2><dl><div><dt>Rooms</dt><dd>'+h.rooms+'</dd></div><div><dt>Plan</dt><dd>'+e(h.plan)+'</dd></div><div><dt>Term status</dt><dd>'+e(h.status)+'</dd></div></dl>'+
   (own.has(h.id.toLowerCase())?'<a href="/studio/project/'+e(h.id)+'">Open hotel project →</a>':'<p class="note">Owner membership required to edit or operate.</p>')+'</article>';
 }).join('');
 const last=Math.max(1,Math.ceil(total/size));
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Hotel portfolio · ATELVIAN</title><link rel="stylesheet" href="/studio/inbox.css"></head><body><header><span>ATELVIAN</span><a href="/studio/command">Founder Command</a></header><main class="command"><p class="kicker">Founder Command</p><h1>Hotel portfolio</h1><nav aria-label="Founder workspace"><a href="/studio">Hotel Factory</a><a href="/studio/inbox">CRM</a><a href="/studio/command">Analytics</a>'+(settings?'<a href="/studio/platform">Platform settings</a>':'')+'</nav><p>'+total+' registered '+(total===1?'hotel':'hotels')+'. Plan status is not payment or publication evidence.</p><div class="overview">'+(cards||'<p>No hotels on this page.</p>')+'</div><nav aria-label="Portfolio pages">'+(page>1?'<a href="/studio/portfolio?page='+(page-1)+'">Previous</a>':'')+'<span>Page '+page+' / '+last+'</span>'+(page<last?'<a href="/studio/portfolio?page='+(page+1)+'">Next</a>':'')+'</nav></main></body></html>';
}
