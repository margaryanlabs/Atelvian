import {editionData} from './editions.mjs';
import {providerIconData} from './provider-icons.mjs';
import {createAssetDelivery,createPublicFileDelivery} from './asset-delivery.mjs';
import {conceptAsset} from './signature-media.mjs';
import {collectionPage} from './renaissance-design.mjs';
import {readFile} from 'node:fs/promises';
import {join,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createSessions} from '../sessions.mjs';
import {preview,hotel,access,authorized,secret,validSlug,designs} from './hotels.mjs';
import {createScenario} from './scenario.mjs';
import {base,context,gate,documentPage,action} from './ui.mjs';
import {presentation} from './chapters.mjs';
import {website} from './website.mjs';
import {owner,guest,growth} from './perspectives.mjs';
import {prepare,confirm,invitation,responseFor} from './invitation.mjs';

const assets=fileURLToPath(new URL('../../public/private-collection/',import.meta.url));
const releaseAsset=createAssetDelivery(new URL('../../public/private-collection/',import.meta.url));
const publicFile=createPublicFileDelivery(assets);
const pages={'':presentation,website,owner,guest,growth,invitation,collection:collectionPage};
const mime={js:'text/javascript',css:'text/css',woff2:'font/woff2',svg:'image/svg+xml',webp:'image/webp'};
const html='text/html; charset=utf-8';
const types=/^(?:collection\.(?:css|js)|renaissance\.css|mark\.svg|(?:cormorant-garamond|manrope)-(?:latin|cyrillic)-[45]00-(?:normal|italic)\.woff2)$/;

async function formBody(req) {
  if(req.headers['content-type']?.split(';')[0]!=='application/x-www-form-urlencoded' ||
    (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site']!=='same-origin')) return null;
  let raw='';
  for await(const chunk of req) {
    raw+=chunk;
    if(raw.length>4096) return null;
  }
  return new URLSearchParams(raw);
}

async function perform(c,form,pass) {
  const {session:s,url,lang}=c;
  switch(form.get('op')) {
    case 'inquiry':
      if(form.get('consent')!=='on') throw Error('Consent required');
      s.scenario.quote(form,true);
      return url('website',{view:'sent'},'reserve');
    case 'ask': {
      const question=form.get('question');
      s.answer=await s.scenario.ask(question,lang);
      // Keep bounded local demo history. Only the latest proposal can be rendered as actionable.
      s.dialogue=[...(s.dialogue??[]),{question:question.slice(0,180),lang,kind:s.answer.kind,answer:s.answer.kind==='answer'?s.answer.answer:undefined,service:s.answer.service}].slice(-8);
      return url('guest',{view:'concierge'},'answer');
    }
    case 'request':
      if(s.answer?.kind!=='confirmation_required'||s.answer.proposalId!==form.get('proposal'))throw Error('Latest proposal required');
      s.scenario.request(form.get('proposal'));
      delete s.answer;
      return url('guest',{view:'services'},'requests');
    case 'advance':
      s.scenario.advance(form.get('id'),Number(form.get('version')));
      return url('owner',{view:['reception','housekeeping','maintenance'].includes(form.get('returnView'))?form.get('returnView'):'reception'},'requests');
    case 'prepare':
      prepare(c,form);
      return url('invitation',{design:s.draft.design,stage:'review'});
    case 'accept':
      await confirm(c,form,pass);
      return url('invitation');
    default: throw Error('Unknown action');
  }
}

export function createCollection({root=process.env.ATELVIAN_COLLECTION_DIR,now=Date.now,max=500}={}) {
  // A rush of public previews must never exhaust the private session pool.
  const pool=()=>({sessions:createSessions({now,maxSessions:max,maxPerActor:1}),viewers:new Map()});
  const publicPool=pool(),privatePool=pool();
  const attempts=new Map();
  function expire(records,time) {
    for(const [key,value] of records) if(value.expires<=time) records.delete(key);
  }
  return async function collection(req,res) {
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
    res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; script-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    res.setHeader('Cross-Origin-Resource-Policy','same-origin');
    const send=(status,body,type=html)=>{
      res.writeHead(status,{'Content-Type':type});
      res.end(body);
    };
    const notFound=()=>send(404,'Not found','text/plain');
    const denied=()=>send(403,'Access denied','text/plain');
    const redirect=href=>{
      res.writeHead(303,{Location:href.replaceAll('&amp;','&')});
      res.end();
    };
    const file=async(path,cache=false)=>{
      try {
        const type=mime[path.split('.').pop()];
        if(cache)return await publicFile(req,res,path,type);
        send(200,await readFile(path),type);
      } catch { notFound() }
    };
    const [path,query]=req.url.split('?');
    const [first,second,...rest]=path.slice(base.length+1).split('/');
    const isPost=req.method==='POST';
    if(!isPost && req.method!=='GET') return send(405,'Method not allowed','text/plain');
    if(first==='assets') {
      if(second==='provider-icons'){
        const bytes=!isPost&&rest.length===1&&providerIconData(rest[0]);
        if(!bytes)return notFound();
        res.setHeader('Cache-Control','public, max-age=86400');
        return send(200,bytes,'image/png');
      }
      if(second==='studies'){
        const bytes=!isPost&&rest.length===1&&editionData(rest[0]);
        if(!bytes)return notFound();
        res.setHeader('Cache-Control','public, max-age=3600');
        return send(200,bytes,'image/webp');
      }
      if(second==='concept-media'){
        if(isPost||rest.length!==2)return notFound();
        const image=conceptAsset(rest[0],rest[1]);
        return image?file(image,true):notFound();
      }
      if(isPost||rest.length||!types.test(second)) return notFound();
      if(['collection.css','collection.js','renaissance.css'].includes(second)){
        try{return await releaseAsset(req,res,second,new URLSearchParams(query))}catch{return notFound()}
      }
      return file(join(assets,second),true);
    }
    const slug=first||'preview';
    const page=second||'';
    const demo=slug==='preview';
    if(!first && second!==undefined || !demo && !validSlug(slug) ||
      page!=='media' && rest.length || page==='media' && rest.length!==1 ||
      !Object.hasOwn(pages,page) && !['media','brand.css','receipt','action'].includes(page)) return notFound();
    // Public fictional media cannot depend on a viewer session. Avoid scanning session pools.
    if(demo&&!isPost&&page==='media'){
      const name=/^([a-z][a-z0-9-]{0,50})\.webp$/.exec(rest[0])?.[1];
      if(!name||!preview.media.has(name))return notFound();
      return file(join(assets,name+'.webp'),true);
    }
    const time=now();
    const {sessions,viewers}=demo?publicPool:privatePool;
    expire(publicPool.viewers,time);
    expire(privatePool.viewers,time);
    const pass=!demo && root && isAbsolute(root) ? await access(join(root,slug),time) : null;
    const cookie='pc_'+slug.replaceAll('-','_');
    const raw=req.headers.cookie?.split(';').map(x=>x.trim()).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1);
    let s;
    try { s=viewers.get(sessions.resolve(raw).userId) } catch { s=null }
    if(s && (s.slug!==slug || !demo && (!pass || s.version!==pass.hash))) s=null;
    const setCookie=(token,ttl)=>{
      res.setHeader('Set-Cookie',cookie+'='+token+'; Path='+base+(demo?'':'/'+slug)+
        '; Max-Age='+Math.floor(ttl/1000)+'; HttpOnly; SameSite=Strict'+(demo?'':'; Secure'));
    };
    const start=()=>{
      const id=secret(),ttl=Math.min(2*3600000,demo?Infinity:pass.expires-time);
      if(ttl<1000 || viewers.size>=max) return false;
      const h=demo?preview:hotel(JSON.parse(pass.raw));
      const ticket=sessions.issueVerifiedActor({userId:id},ttl);
      s={id,slug,version:pass?.hash,expires:ticket.expiresAt,h,csrf:secret(),scenario:createScenario(h,now)};
      viewers.set(id,s);
      setCookie(ticket.token,ttl);
      return true;
    };
    if(!demo && isPost && page==='') {
      expire(attempts,time);
      const ip=req.socket.remoteAddress;
      const rate=attempts.get(ip)??{count:0,expires:time+60000};
      if(rate.count>=20 || attempts.size>=1000) return send(429,'Please try later','text/plain');
      const form=await formBody(req);
      if(req.headers['sec-fetch-site']!=='same-origin' || !authorized(pass,form?.get('key'))) {
        rate.count++;
        attempts.set(ip,rate);
        return send(403,gate(true));
      }
      if(!start()) return send(503,'Session unavailable','text/plain');
      return redirect(base+'/'+slug);
    }
    if(!demo && !s) return !isPost&&Object.hasOwn(pages,page)?send(401,gate()):denied();
    const h=demo?preview:s.h;
    if(!isPost && page==='media') {
      const name=/^([a-z][a-z0-9-]{0,50})\.webp$/.exec(rest[0])?.[1];
      if(!name || !h.media.has(name)) return notFound();
      if(!demo) {
        try { return send(200,await readFile(join(pass.directory,'media',name+'.webp')),mime.webp) }
        catch(err) { if(err.code!=='ENOENT') return notFound() }
      }
      return file(join(assets,name+'.webp'),demo);
    }
    const q=new URLSearchParams(query);
    if(!isPost && page==='brand.css') {
      const d=designs.find(d=>d.collection===q.get('design'))??designs.find(d=>d.collection===h.brand.design);
      return send(200,':root{--hotel-paper:'+d.paper+';--hotel-ink:'+d.ink+';--hotel-primary:'+
        (d.collection===h.brand.design?h.brand.accent:d.primary)+';--hotel-metal:'+d.accent+'}',mime.css);
    }
    if(isPost && page!=='action' || !isPost && page==='action') return notFound();
    if(!s && (isPost || page==='receipt')) return denied();
    if(!s && !start()) return send(503,'Session unavailable','text/plain');
    const c=context({h,slug,page,q,session:s,now:time});
    if(isPost) {
      const form=await formBody(req);
      if(!form || form.get('csrf')!==s.csrf) return denied();
      if(form.get('op')==='exit') {
        sessions.revoke(raw);
        viewers.delete(s.id);
        setCookie('',0);
        return redirect(base+'/'+slug);
      }
      try { return redirect(await perform(c,form,pass)) }
      catch {
        return send(422,documentPage({lang:c.lang,title:'Review',cls:'gate',
          body:`<main class="gate-inner"><h2>${c.t('Please review this request.','Проверьте запрос.')}</h2>
          <p>${c.t('It may be incomplete, expired or already in progress.','Проверьте данные, срок действия или статус заявки.')}</p>
          ${action(c.url(),c.t('Return to presentation','К презентации'))}</main>`}));
      }
    }
    if(page==='receipt') {
      const data=await responseFor(c,pass);
      if(!data) return notFound();
      res.setHeader('Content-Disposition','attachment; filename="atelvian-response.json"');
      return send(200,JSON.stringify(data,null,2),'application/json');
    }
    return send(200,await pages[page](c,pass));
  };
}


// Only the existing public, fictional Render preview runs the release gate before
// the service entrypoint can bind its health port. Production and other services
// are deliberately excluded; the temporary pool is discarded after verification.
if(process.env.RENDER_SERVICE_ID==='srv-dcgsgis0916s7394dkh0'&&process.env.RENDER_GIT_BRANCH==='feature/private-collection'){
  const {verifySignaturePreview}=await import('./signature-smoke.mjs');
  await verifySignaturePreview(createCollection({root:''}),preview);
}
