import {stayWorker} from './stay-pwa.mjs';
import {renderBookingDemo} from './experience.mjs';
import {activationClosed} from './private-studio.mjs';
import {unityClosed} from './unity-workspace.mjs';
import {identityClosed} from './account-access.mjs';
import {collectionFromQuery} from './private-world.mjs';
import {guestExperiencePage} from './guest-experience-adapter.mjs';
import {staffExperiencePage} from './staff-experience-adapter.mjs';
import {renderGrowthExperience} from './growth-experience.mjs';
import {renderCommercialPage} from './commercial-experience.mjs';
import http from 'node:http';
import {protectRequest} from './request-boundary.mjs';
import {randomUUID} from 'node:crypto';
import {renderWelcome,renderRequestPage,renderRequestPrivacy} from './welcome-experience.mjs';
import {handleLeadRequest} from './lead-intake.mjs';
import {renderGuestEntry,physicalSpecimen,publicPreviewSpecimen} from './physical-entry.mjs';
import {brandAsset,renderBrandStudio} from './brand-studio.mjs';
import {handleInternalAPI} from './internal-api.mjs';
import {readFile} from 'node:fs/promises';
import {findPublicHotel} from './hotels.mjs';
import {renderLanding,renderHotel} from './render.mjs';
import {createOwnerExperience} from './owner-experience.mjs';
import {renderComposerDemo} from './site-preview.mjs';
import {studioThemeCSS} from './studio-theme-css.mjs';
import {foundation,designSheet} from './editorial.mjs';
import {editionData} from './private-collection/editions.mjs';
const editorialCSS=[foundation,await designSheet('flagship'),await designSheet('workspaces'),await designSheet('guest'),await designSheet('collections')].join('\n');
const css=(await readFile(new URL('../public/styles.css',import.meta.url),'utf8'))+'\n'+(await readFile(new URL('../public/ux-refinement.css',import.meta.url),'utf8'))+'\n'+studioThemeCSS()+'\n'+editorialCSS;
export function createServer({application=null,imperial=null,leadIntake=null,privateStudio=null,unity=null,account=null,runtimeMode='development-preview'}={}) {
 if(!['development-preview','isolated-staging'].includes(runtimeMode))throw Error('Unsupported runtime mode');
 const ownerExperience=createOwnerExperience();
 return http.createServer(protectRequest(async (req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; img-src 'self' https://images.unsplash.com; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  res.setHeader('X-Robots-Tag','noindex, nofollow');
  res.setHeader('Cache-Control','no-store');
  // Chromium omits the usable Origin on native form posts under no-referrer.
  // Keep the exact HTTPS Origin gate for both initial and retry submissions.
  const intakeForm=leadIntake&&(req.url??'').split('?')[0]==='/request-demo';
  res.setHeader('Referrer-Policy',intakeForm?'same-origin':'no-referrer');
  const send=(status,type,body)=>{res.writeHead(status,{'Content-Type':type});res.end(body)};
  if(/^\/account(?:\/|\?|$)/.test(req.url??''))return account?await account(req,res).catch(()=>{if(!res.headersSent)send(503,'text/html; charset=utf-8',identityClosed());else res.destroy()}):send(503,'text/html; charset=utf-8',identityClosed(collectionFromQuery(new URLSearchParams((req.url??'').split('?').slice(1).join('?')))));
  if(/^\/imperial(?:\/action)?(?:\?|$)/.test(req.url??''))return imperial?await imperial(req,res).catch(()=>{if(!res.headersSent)send(500,'text/plain; charset=utf-8','Demo unavailable');else res.end()}):send(404,'text/plain; charset=utf-8','Not found');
  if(/^\/(?:team(?:\/|\?|$)|stay(?:\?|$))/.test(req.url??''))return unity?await unity(req,res).catch(()=>{if(!res.headersSent)send(503,'text/html; charset=utf-8',unityClosed());else res.destroy()}):send(503,'text/html; charset=utf-8',unityClosed());
  if(/^\/studio(?:\/|\?|$)/.test(req.url??''))return privateStudio?await privateStudio(req,res).catch(()=>{if(!res.headersSent)send(503,'text/html; charset=utf-8',activationClosed());else res.destroy()}):send(503,'text/html; charset=utf-8',activationClosed());
  if((req.url??'/')==='/internal/action')return await handleInternalAPI(req,res,application);
  if(req.url==='/request-demo'&&req.method==='POST')return await handleLeadRequest(req,res,leadIntake).catch(()=>{if(!res.headersSent)send(503,'text/html; charset=utf-8',renderRequestPage());else res.end()});
  if(req.method!=='GET') return send(405,'text/plain; charset=utf-8','Method not allowed');
  const path=(req.url??'/').split('?')[0];
  if(unity&&req.url==='/stay-worker.js'){
   res.setHeader('Service-Worker-Allowed','/stay');
   res.setHeader('Content-Security-Policy',"default-src 'none'; connect-src 'self'");
   return send(200,'text/javascript; charset=utf-8',stayWorker);
  }
  if(unity&&['/stay-192.png','/stay-512.png'].includes(path))
   return send(200,'image/png',await readFile(new URL('../public'+path,import.meta.url)));
  if(unity&&path==='/stay.webmanifest')return send(200,'application/manifest+json',JSON.stringify({
   name:'ATELVIAN Guest',short_name:'My stay',id:'/stay',start_url:'/stay',scope:'/stay',display:'standalone',
   background_color:'#f5f1e8',theme_color:'#142e29',icons:[{src:'/stay-192.png',sizes:'192x192',type:'image/png'},
    {src:'/stay-512.png',sizes:'512x512',type:'image/png'},{src:'/stay-icon.svg',sizes:'any',type:'image/svg+xml'}]
  }));
  if(unity&&path==='/stay-icon.svg')return send(200,'image/svg+xml','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" fill="#142e29"/><path fill="#f5f1e8" fill-rule="evenodd" d="M25 103L61 24H66L103 103H88L78 80H43L33 103ZM47 71H74L60 40Z"/></svg>');
  if(path==='/health')return send(200,'application/json',JSON.stringify({status:'ok',mode:runtimeMode,...(runtimeMode==='isolated-staging'?{productionReady:false}: {})}));
  // Same reviewed public artwork when the collection router isn't mounted.
  if(path.startsWith('/private-collection/assets/studies/')){
   const art=editionData(path.slice('/private-collection/assets/studies/'.length));
   return art?send(200,'image/webp',art):send(404,'text/plain','Not found');
  }
  if(path==='/styles.css')return send(200,'text/css; charset=utf-8',css);
  if(path==='/guest-entry')return send(200,'text/html; charset=utf-8',renderGuestEntry());
  if(path==='/brand-assets/local-entry-qr.svg'){try{const a=physicalSpecimen();res.setHeader('Content-Disposition','attachment; filename="'+a.filename+'"');return send(200,'image/svg+xml; charset=utf-8',a.svg)}catch{return send(503,'text/plain; charset=utf-8','QR verification unavailable')}}
  if(path==='/brand-assets/public-preview-entry-qr.svg'){try{const a=publicPreviewSpecimen();res.setHeader('Content-Disposition','attachment; filename="'+a.filename+'"');return send(200,'image/svg+xml; charset=utf-8',a.svg)}catch{return send(503,'text/plain; charset=utf-8','QR verification unavailable')}}
  if(path==='/brand-demo')return send(200,'text/html; charset=utf-8',renderBrandStudio((req.url??'').split('?').slice(1).join('?')));
  const asset=/^\/brand-assets\/([a-z-]+)\/([a-z-]+)\.svg$/.exec(path);
  if(asset){try{const a=brandAsset(asset[1],asset[2]);res.setHeader('Content-Disposition','attachment; filename="'+a.filename+'"');return send(200,'image/svg+xml; charset=utf-8',a.svg)}catch{return send(404,'text/plain; charset=utf-8','Not found')}}
  if(path==='/composer-demo')return send(200,'text/html; charset=utf-8',renderComposerDemo((req.url??'').split('?').slice(1).join('?'),{accountEnabled:!!account}));
  if(path==='/workspace-demo')return await ownerExperience.page((req.url??'').split('?').slice(1).join('?')).then(result=>send(result.status,'text/html; charset=utf-8',result.html));
  const query=(req.url??'').split('?').slice(1).join('?');
  if(path==='/welcome')return send(200,'text/html; charset=utf-8',renderWelcome(query,{accountEnabled:!!account,presentationEnabled:!!leadIntake}));
  if(path==='/request-demo')return send(200,'text/html; charset=utf-8',renderRequestPage({enabled:!!leadIntake,token:randomUUID()}));
  if(path==='/request-privacy')return send(200,'text/html; charset=utf-8',leadIntake?leadIntake.privacyPage():renderRequestPrivacy());
  if(path==='/growth-demo')return send(200,'text/html; charset=utf-8',renderGrowthExperience(query));
  if(path==='/staff-demo'){const result=staffExperiencePage(query);return send(result.status,'text/html; charset=utf-8',result.html)}
  if(path==='/guest-demo')return await guestExperiencePage(query).then(result=>send(result.status,'text/html; charset=utf-8',result.html));
  if(path==='/booking-demo')return send(200,'text/html; charset=utf-8',renderBookingDemo(query));
  if(path==='/pricing'||path==='/experience')return send(200,'text/html; charset=utf-8',renderCommercialPage(path,query,{accountEnabled:!!account}));
  if(path==='/')return send(200,'text/html; charset=utf-8',renderLanding(query,{accountEnabled:!!account}));
  const match=/^\/demo\/([a-z0-9-]+)$/.exec(path);
  if(match){const hotel=findPublicHotel(match[1]);if(hotel)return send(200,'text/html; charset=utf-8',renderHotel(hotel,query));}
  return send(404,'text/plain; charset=utf-8','Not found');
 }));
}
if(process.argv[1] && import.meta.url===new URL('file://'+process.argv[1]).href){
 const port=Number(process.env.PORT??3000);
 createServer().listen(port,'0.0.0.0',()=>console.log('ATELVIAN development preview on port '+port));
}
