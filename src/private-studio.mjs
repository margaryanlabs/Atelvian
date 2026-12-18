import {collections} from './collections.mjs';
import {selectedCollection,collectionFromQuery} from './private-world.mjs';
import {royalePhoto,royaleDirection} from './collections-royale.mjs';
import {applyPageEdit,normalizeSiteSpec} from './site-spec.mjs';
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isId=x=>typeof x==='string'&&uuid.test(x);
const hidden=(n,v)=>'<input type="hidden" name="'+e(n)+'" value="'+e(v)+'">';
const link=(u,t)=>'<a class="ga-link" href="'+e(u)+'">'+e(t)+' ↗</a>';
const submit=t=>'<button class="ga-button" type="submit">'+e(t)+' ↗</button>';
const shell=(title,body)=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+e(title)+' · ATELVIAN</title><link rel="stylesheet" href="/styles.css"></head><body class="grand-arrival activation-workspace"><header class="activation-header"><a class="ga-wordmark" href="/studio">ATELVIAN<span>PRIVATE HOTEL STUDIO</span></a>'+link('/studio','Your hotels')+'</header><main><section class="activation-shell">'+body+'</section></main><footer>ATELVIAN · Private workspace · Publication is not enabled.</footer></body></html>';
export function activationClosed(){return shell('Private studio','<p class="ga-kicker">YOUR DIGITAL HOTEL</p><h1>Your private workspace.</h1><p>Verified account access is required. Account connection is not enabled in this environment.</p>'+link('/welcome','Explore a concept'))}
const options=(xs,value)=>xs.map(([v,n])=>'<option value="'+e(v)+'"'+(v===value?' selected':'')+'>'+e(n)+'</option>').join('');
const input=(n,t,max)=>'<label>'+e(t)+'<input name="'+e(n)+'" required maxlength="'+max+'"></label>';
export function renderProjects(rows,csrf,requestKey,collection=null){
 const direction=selectedCollection(collection)??'signature';
 const cards=rows.map(p=>'<article class="activation-card"><p class="ga-index">PRIVATE HOTEL</p><h2>'+e(p.name)+'</h2><p>'+e(p.city)+' · '+e(p.roomCount)+' rooms</p>'+link('/studio/project/'+p.id,'Open studio')+'</article>').join('');
 return shell('Your hotels','<p class="ga-kicker">WELCOME TO YOUR WORKSPACE</p><h1>Your hotels.</h1><div class="activation-projects">'+(cards||'<p>Your first private hotel concept starts here.</p>')+'</div><section class="activation-card"><h2>Create your digital hotel.</h2><p>Create a private draft. This does not publish a website or start a paid subscription.</p><div class="identity-selection">'+(collection?'Your selected direction: '+e(collections.find(c=>c.id===direction).name):'Choose your creative direction below.')+'</div><form method="post" action="/studio/create" class="activation-form">'+hidden('csrf',csrf)+hidden('requestKey',requestKey)+input('name','Hotel name',160)+input('city','City',160)+input('country','Country code (e.g. GE)',2)+input('currency','Currency code (e.g. GEL)',3)+input('timezone','Time zone (e.g. Asia/Tbilisi)',160)+'<label>Rooms<input type="number" name="roomCount" min="1" max="10000" required></label><label>Language<select name="locale">'+options([['en','English'],['ru','Русский'],['ka','ქართული'],['hy','Հայերեն']],'en')+'</select></label><label>Creative direction<select name="collection">'+options(collections.map(c=>[c.id,c.name]),direction)+'</select></label><label class="activation-confirm"><input type="checkbox" name="confirm" value="yes" required> Create a private project for this property.</label>'+submit('Create private hotel')+'</form></section>');
}
export function renderProject(hotel,draft,csrf,slug='home'){
 const spec=normalizeSiteSpec(draft),page=spec.pages.find(p=>p.slug===slug)??spec.pages[0],p=hotel.id,base='/studio/project/'+p;
 const pages='<nav class="activation-pages" aria-label="Website pages">'+spec.pages.map(x=>'<a href="'+e(base+'?page='+encodeURIComponent(x.slug))+'"'+(x.slug===page.slug?' aria-current="page"':'')+'>'+e(x.title)+'</a>').join('')+'</nav>';
 return shell(hotel.dna.name,'<p class="ga-kicker">YOUR PRIVATE HOTEL · VERSION '+e(draft.version)+'</p><h1>'+e(hotel.dna.name)+'</h1><p>'+e(hotel.dna.city)+' · '+e(hotel.dna.roomCount)+' rooms · Private draft</p>'+link('/team/'+p,'Open hotel operations')+pages+'<div class="activation-editor"><section class="activation-card"><h2>Refine your page.</h2><form method="post" action="'+e(base+'/save')+'" class="activation-form">'+hidden('csrf',csrf)+hidden('version',draft.version)+hidden('page',page.slug)+'<label>Heading<input name="title" required maxlength="160" value="'+e(page.title)+'"></label><label>Page content<textarea name="body" required maxlength="5000" rows="7">'+e(page.body)+'</textarea></label><label>Composition<select name="layout">'+options([['editorial','Editorial'],['immersive','Immersive'],['gallery','Gallery']],page.layout)+'</select></label>'+submit('Save private draft')+'</form></section><article class="activation-preview '+e(spec.collection)+'"><p class="ga-index">'+e(hotel.dna.name)+' · PRIVATE PREVIEW</p>'+royalePhoto(royaleDirection(spec.collection).hero,{width:1000})+'<h2>'+e(page.title)+'</h2><p>'+e(page.body)+'</p></article></div><section class="activation-card"><h2>Before going live.</h2><p>Verify ownership, hotel facts, booking settings, domain and approved publication. Your draft is not publicly accessible.</p></section>');
}
export function parseCreation(f){
 if(f.confirm!=='yes'||!isId(f.requestKey)||!collections.some(c=>c.id===f.collection))throw Error('Invalid creation');
 return {requestKey:f.requestKey,confirmDraft:true,collection:f.collection,dna:{name:f.name,city:f.city,country:f.country,currency:f.currency,timezone:f.timezone,roomCount:Number(f.roomCount),locale:f.locale}};
}
export function parseEdit(f,current){
 if(!/^[1-9]\d{0,9}$/.test(f.version??'')||Number(f.version)!==current.version||typeof f.title!=='string'||typeof f.body!=='string'||!['editorial','immersive','gallery'].includes(f.layout))throw Error('Version or edit conflict');
 return {version:current.version,spec:applyPageEdit(current,f.page,{title:f.title,body:f.body,layout:f.layout})};
}
export function createPrivateStudio({application,resolveSession,origin,newRequestId}={}){
 if(application?.mode!=='persistent_candidate'||typeof application.execute!=='function'||typeof resolveSession!=='function'||typeof newRequestId!=='function')throw Error('Verified persistent studio dependencies required');
 const u=new URL(origin);if(u.protocol!=='https:'||u.origin!==origin)throw Error('HTTPS origin required');
 const validSession=s=>s&&typeof s.raw==='string'&&/^[A-Za-z0-9_-]{43}$/.test(s.raw)&&typeof s.csrf==='string'&&/^[A-Za-z0-9_-]{32,128}$/.test(s.csrf);
 return async function studio(req,res){
  // Chromium suppresses Origin on form POST under no-referrer. Allow only
  // same-origin referrers here. The POST still requires the exact HTTPS origin.
  const send=(status,body)=>{res.writeHead(status,{'Referrer-Policy':'same-origin','Content-Type':'text/html; charset=utf-8'});res.end(body)};
  const redirect=path=>{res.writeHead(303,{Location:path});res.end()};
  const failure=(status,title)=>send(status,shell(title,'<h1>'+e(title)+'</h1><p>Return to your workspace to check the current state before trying again.</p>'+link('/studio','Your hotels')));
  if(req.headers.host!==u.host||req.headers['sec-fetch-site']==='cross-site')return failure(403,'Access unavailable.');
  let session;
  try{session=await resolveSession(req)}catch{return failure(503,'Account connection unavailable.')}
  if(!validSession(session))return send(401,activationClosed());
  const call=(action,propertyId=null,input={})=>application.execute(session.raw,{action,propertyId,input});
  const parsed=new URL(req.url,origin),path=parsed.pathname,project=/^\/studio\/project\/([0-9a-f-]{36})(\/save)?$/i.exec(path);
  if(req.method==='GET'){
   try{
    if(path==='/studio'){const rows=await call('hotel.projects');if(!Array.isArray(rows)||rows.some(x=>!isId(x.id)))throw Error('Invalid projects');return send(200,renderProjects(rows,session.csrf,newRequestId(),collectionFromQuery(parsed.searchParams)))}
    if(project&&!project[2]&&isId(project[1])){const p=project[1],hotel=await call('hotel.get',p),draft=await call('site.get',p);if(hotel?.id!==p||draft?.propertyId!==p)throw Error('Access denied');return send(200,renderProject(hotel,draft,session.csrf,parsed.searchParams.get('page')))}
    return failure(404,'Page not found.');
   }catch{return failure(403,'Project unavailable.')}
  }
  if(req.method!=='POST'||(path!=='/studio/create'&&!(project?.[2]&&isId(project[1]))))return failure(405,'Action unavailable.');
  if(req.headers.origin!==origin)return failure(403,'Request not authorized.');
  if((req.headers['content-type']??'').split(';')[0]!=='application/x-www-form-urlencoded')return failure(415,'Use the studio form.');
  try{
   let n=0;const chunks=[];for await(const chunk of req){n+=chunk.length;if(n>32768)return failure(413,'Request too large.');chunks.push(chunk)}
   const q=new URLSearchParams(Buffer.concat(chunks).toString('utf8')),keys=[...q.keys()];if(keys.length!==new Set(keys).size)return failure(400,'Invalid form.');
   const f=Object.fromEntries(q);if(f.csrf!==session.csrf)return failure(403,'Request not authorized.');
   if(path==='/studio/create'){
    const r=await call('hotel.onboard',null,parseCreation(f));if(!isId(r?.property?.id)||r.state!=='private_draft')throw Error('Creation not confirmed');
    return redirect('/studio/project/'+r.property.id);
   }
   const p=project[1],current=await call('site.get',p);if(current?.propertyId!==p)throw Error('Access denied');
   const edit=parseEdit(f,current),saved=await call('site.save',p,edit);
   if(saved?.propertyId!==p||saved.version!==edit.version+1)throw Error('Save not confirmed');
   return redirect('/studio/project/'+p+'?page='+encodeURIComponent(f.page));
  }catch{return failure(409,'Your change could not be saved.')}
 };
}
