// Static review of the native Horizon artifacts only. No fetching or publication.
const filled=x=>typeof x==='string'&&x.trim().length>0;
export function inspectHotelArtifacts(artifacts){
 const schema=artifacts?.structuredData;
 const base={liveIndexing:null,visibility:null,coreWebVitals:null};
 if(!artifacts)return {...base,schema:null,sitemap:null,missing:[]};
 const address=schema?.address;
 const validOrigin=value=>{
  try{
   const url=new URL(value);
   return url.protocol==='https:'&&url.origin===value;
  }catch{return false}
 };
 const rules={
  context:schema?.['@context']==='https://schema.org',
  type:schema?.['@type']==='Hotel',
  name:filled(schema?.name),url:validOrigin(schema?.url),
  telephone:typeof schema?.telephone==='string'&&/^\+[1-9]\d{6,14}$/.test(schema.telephone),
  address:address?.['@type']==='PostalAddress',
  streetAddress:filled(address?.streetAddress),
  addressLocality:filled(address?.addressLocality),
  addressCountry:filled(address?.addressCountry)
 };
 const missing=Object.keys(rules).filter(key=>!rules[key]);
 const pages=artifacts.pages,xml=artifacts.sitemap;
 // Compare only the canonical locations produced by buildSearchArtifacts.
 const locations=typeof xml==='string'?[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]):[];
 const sitemap=rules.url&&Array.isArray(pages)&&pages.length>0&&pages.length===locations.length
  &&new Set(locations).size===pages.length&&new Set(pages.map(p=>p?.canonical)).size===pages.length
  &&pages.every(p=>p&&typeof p.slug==='string'&&/^[a-z0-9-]+$/.test(p.slug)
   &&p.canonical===schema.url+'/'+(p.slug==='home'?'':p.slug)&&locations.includes(p.canonical));
 return {...base,schema:missing.length===0,sitemap,missing};
}

const tasks={
 structure:['Complete essential pages','Website team','Add missing home, rooms or contact pages.','High','Moderate','2–4','Guests may find essential details more easily.'],
 identity:['Verify hotel facts','Owner','Confirm official name, address and contact details.','High','Low','0.5–1','Consistent details may reduce misdirected enquiries.'],
 content:['Approve page content','Owner + website team','Replace provisional copy with verified room and service information.','High','Moderate','2–4','Specific room facts may answer booking questions.'],
 domain:['Verify your domain','Owner + technical team','Confirm domain ownership and configure publication.','High','Moderate','1–2','A verified domain can support a stable public address.'],
 publication:['Publish and verify access','Technical team','Complete release checks before measuring indexability.','High','Moderate','1–2','Search engines may then be able to access the site.'],
 booking:['Connect direct reservations','Owner + reservations team','Confirm the direct flow and validate attribution.','Medium','High','4–8','Source coverage may improve if staff capture the booking channel.']
};

export function ownerActions(passport,{sample=true}={}){
 const unmet=new Map(passport.checks.filter(c=>!c.ready).map(c=>[c.id,c.detail]));
 return Object.entries(tasks).filter(([id])=>unmet.has(id)).map(([id,task])=>{
  const [title,owner,next,priority,difficulty,hours,effect]=task;
  const blocked=id==='publication'&&['structure','identity','content','domain'].some(key=>unmet.has(key));
  return {id,title,owner,next,reason:unmet.get(id),priority,difficulty,hours,effect,
   status:blocked?'Waiting for release checks':sample?'Open in sample':'Evidence needed'};
 });
}

function ledger(rows){
 return '<dl class="r7-evidence">'+rows.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>';
}
export function renderPublicationReport({search,inspection}){
 return ledger([
  ['Public access',search.indexable?'Eligible in sample':'Private preview · crawling disallowed'],
  ['Sitemap & canonical URLs',inspection.sitemap===null?'Withheld until approval':inspection.sitemap?'Canonical entries match':'Review canonical entries'],
  ['Hotel structured data',inspection.schema===null?'Awaiting verified identity and address':inspection.schema?'Local field checks passed':'Review Hotel fields'],
  ['Local search','Verify the address and international phone against the hotel profile.'],
  ['Google Business Profile','Not connected · local listing unverified'],
  ['Search Console','Not connected · indexing, clicks and queries unknown'],
  ['Core Web Vitals','No field measurements for this hotel']
 ])+'<p class="ga-note">Local checks cover the sample release policy and required Hotel fields only. A sitemap cannot establish indexing.</p>';
}
export function renderOwnerSummary({passport,distribution,observations}){
 return ledger([
  ['Publication',passport.totalChecks-passport.readyCount+' readiness checks outstanding'],
  ['Discovery',observations.length?'Evidence review required':'No observations · visibility unavailable'],
  ['Direct business',distribution.directCount+' of '+distribution.confirmedCount+' fictional bookings were direct. '+distribution.unknownCount+' had no source.'],
  ['Competitive intelligence','Share of voice needs comparable, verified hotel observations.'],
  ['Historical reports','No verified reporting periods available.']
 ])+'<a class="ga-link" href="/growth-demo?view=direct">Inspect booking sources</a>';
}
