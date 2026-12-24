import {monogram,signatureMeta} from './signature-brand.mjs';
import {publicPlans} from './public-offers.mjs';
import {collections} from './collections.mjs';
import {collectionPath} from './private-world.mjs';
import {royalePhoto,royaleDirection} from './collections-royale.mjs';
const e=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const choices={
 intent:[['create','Create my digital hotel','Start with a new identity and website.'],['transform','Transform my existing website','Discover a different creative direction.'],['connect','Connect my hotel','Explore booking, operations and guest services.']],
 kind:[['boutique','Boutique hotel','Distinctive design and personal service.'],['guesthouse','Guesthouse','Simple setup and direct relationships.'],['aparthotel','Aparthotel','Flexible stays and convenient services.'],['resort','Villa or resort','Experiences and additional revenue.']],
 size:[['small','1–10 rooms','A compact independent property.'],['medium','11–40 rooms','A starting point for implementation consultation.'],['large','41–100 rooms','A larger property; scope requires consultation.'],['custom','100+ rooms','Individual consultation required.']],
 goal:[['bookings','More direct bookings','Own your guest relationships.'],['design','Exceptional digital presence','Create a distinctive hotel identity.'],['guest','Better guest experience','Make services easier to access.'],['growth','Search and AI discovery','Build a more discoverable presence.']]
};
const selection=(q,key)=>choices[key].some(x=>x[0]===q.get(key))?q.get(key):null;
export function welcomeState(query=''){
 const q=new URLSearchParams(query),state=Object.fromEntries(Object.keys(choices).map(k=>[k,selection(q,k)]));
 const collection=collections.find(c=>c.id===q.get('collection'))??null;
 const keys=Object.keys(choices),missing=keys.find(k=>!state[k]);
 return {state,collection,step:missing??(!collection?'collection':'review'),complete:!missing&&!!collection};
}
const link=(url,label,cls='ga-button')=>'<a class="'+cls+'" href="'+e(url)+'">'+e(label)+' <span aria-hidden="true">→</span></a>';
const url=(state,change={})=>'/welcome?'+new URLSearchParams(Object.fromEntries(Object.entries({...state,...change}).filter(([,v])=>v!=null))).toString();
const title={intent:'What would you like to create?',kind:'What makes your hotel unique?',size:'How many rooms?',goal:'What matters most to you?',collection:'Choose your creative direction.',review:'Your digital hotel, imagined.'};
const shell=(heading,body)=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+e(heading)+' · ATELVIAN</title><link rel="stylesheet" href="/styles.css">'+signatureMeta+'</head><body class="grand-arrival welcome-page"><header class="ga-header"><a class="ga-wordmark" href="/">'+monogram+'ATELVIAN</a><a class="ga-link" href="/experience">Explore the platform →</a></header><main><section class="welcome-shell">'+body+'</section></main><footer class="ga-footer">ATELVIAN · A Markarian Technologies company.</footer></body></html>';
export function renderWelcome(query='',{accountEnabled=false,presentationEnabled=false}={}){
 const w=welcomeState(query),keys=[...Object.keys(choices),'collection','review'],i=keys.indexOf(w.step),state={...w.state,collection:w.collection?.id};
 const steps=['Direction','Property','Scale','Goals','Design','Preview'];
 const progress='<div class="ux-journey-progress"><div class="ux-journey-heading"><strong>Step '+(i+1)+' of '+steps.length+'</strong><span>'+steps[i]+'</span></div><ol class="welcome-progress" aria-label="Your concept journey">'+steps.map((n,j)=>'<li'+(i===j?' aria-current="step"':'')+(j<i?' data-complete="true"':'')+'><span class="ux-progress-number" aria-hidden="true">'+String(j+1).padStart(2,'0')+'</span><span class="ux-progress-label">'+n+'</span></li>').join('')+'</ol></div>';
 const designUrl=w.complete?'/composer-demo?collection='+encodeURIComponent(w.collection.id):'';
 const introductions={intent:'Start with a direction. Your concept needs no contact details, card or account.',kind:'Choose the kind of property you welcome guests to.',size:'Select your approximate room count.',goal:'What would make the biggest difference to your hotel?',collection:'Explore twelve editorial concepts and choose the one closest to your vision.',review:'Your selections are ready. Explore the reference design or compare membership options.'};
 let content='';
 if(choices[w.step])content='<div class="welcome-options">'+choices[w.step].map(([id,n,copy])=>'<a class="ux-option" href="'+e(url(state,{[w.step]:id}))+'"><div><h2>'+e(n)+'</h2><p>'+e(copy)+'</p></div><span class="welcome-arrow" aria-hidden="true">→</span></a>').join('')+'</div>';
 if(w.step==='collection')content='<div class="welcome-collections">'+collections.map(c=>'<a href="'+e(url(state,{collection:c.id}))+'">'+royalePhoto(royaleDirection(c.id).hero,{width:800,credit:false})+'<div><h2>'+e(c.name)+'</h2><p>'+e(c.description)+'</p><span class="ux-collection-action">Choose direction <span aria-hidden="true">→</span></span></div></a>').join('')+'</div>';
 if(w.complete){
  const plan=w.state.size==='custom'?'Individual consultation':publicPlans.find(p=>p.id===({small:'starter',medium:'professional',large:'signature'}[w.state.size])).name+' · pricing on request';
  const primary=accountEnabled?link(collectionPath('/account/register',w.collection.id),'Create my private account'):link(designUrl,'Explore your design concept');
  const secondaries=accountEnabled?link(designUrl,'Explore your design concept','ga-button ga-secondary')+link(collectionPath('/account/login',w.collection.id),'Sign in','ga-link'):link('/pricing','Compare membership','ga-button ga-secondary');
  const membership=accountEnabled?link('/pricing','Compare membership','ga-link'):'';
  const presentation=link('/request-demo',presentationEnabled?'Request a personal presentation':'Learn about personal presentations','ga-link');
  const availability=accountEnabled?'':'<p class="ux-preview-notice">Account creation is not available in this preview. You can continue without an account.</p>';
  content='<div class="welcome-review"><article class="welcome-concept">'+royalePhoto(royaleDirection(w.collection.id).hero,{width:1000,eager:true})+'<div><p class="ga-index">YOUR CREATIVE DIRECTION</p><h2>'+e(w.collection.name)+'</h2><p>'+e(w.collection.description)+'</p></div></article><aside><p class="ga-index">YOUR DIGITAL HOTEL PLAN</p><h2>Designed around your goals.</h2><dl>'+Object.keys(choices).map(k=>'<div><dt>'+e({intent:'Journey',kind:'Property',size:'Rooms',goal:'Priority'}[k])+'</dt><dd>'+e(choices[k].find(x=>x[0]===w.state[k])[1])+'</dd></div>').join('')+'<div class="ux-recommended-plan"><dt>Suggested membership</dt><dd>'+e(plan)+'</dd></div></dl><div class="ux-review-actions">'+primary+secondaries+'<div class="ux-review-links">'+membership+presentation+'</div></div>'+availability+'<p class="ga-note">This is a concept recommendation, not an account, saved project, live AI generation or subscription.</p></aside></div>';

 }
 const back=i>0?link(url(state,Object.fromEntries(keys.slice(i-1).filter(k=>k!=='review').map(k=>[k,null]))),'Previous step','ga-link'):'';
 return shell('Welcome Studio','<div class="ux-wizard" data-journey-step="'+e(w.step)+'"><p class="ga-kicker">WELCOME STUDIO</p>'+progress+'<h1>'+e(title[w.step])+'</h1><p class="welcome-lead">'+e(introductions[w.step])+'</p>'+content+'<nav class="welcome-bottom" aria-label="Concept navigation">'+back+link('/welcome','Start again','ga-link')+'</nav></div>');
}
export function renderRequestPage({enabled=false,status='',token=''}={}){
 let body='<div class="av-invite-intro"><div class="av-seal">'+monogram+'</div>'+'<p class="ga-kicker">ATELVIAN / PRIVATE INVITATION</p><h1>Discover what your hotel could become.</h1><p class="welcome-lead">A personal presentation of your potential website, direct booking experience and intelligent guest services.</p></div>';
 if(status==='received')return shell('Presentation request','<div class="welcome-receipt"><p class="ga-kicker">REQUEST RECEIVED</p><h1>Thank you for your interest.</h1><p>Your request has been saved for review. No account or subscription has been created.</p>'+link('/experience','Explore the platform')+'</div>');
 if(!enabled)return shell('Private presentation',body+'<div class="welcome-request"><h2>Explore before we meet.</h2><p>Personal consultation requests are not open in this preview. Discover the platform and prepare your concept without sharing contact details.</p>'+link('/welcome','Create a concept')+' '+link('/experience','Explore the experience','ga-link')+'</div>');
 body+='<div class="welcome-request">'+(status?'<p class="reserve-alert" role="alert">'+e(status)+'</p>':'')+'<form method="post" action="/request-demo" class="welcome-form"><input type="hidden" name="requestId" value="'+e(token)+'"><label>Your name<input name="name" required maxlength="100" autocomplete="name"></label><label>Hotel name<input name="hotel" required maxlength="160" autocomplete="organization"></label><label>Work email<input type="email" name="email" required maxlength="254" autocomplete="email"></label><label>Number of rooms<select name="size">'+choices.size.map(([id,n])=>'<option value="'+id+'">'+e(n)+'</option>').join('')+'</select></label><label>Primary interest<select name="goal">'+choices.goal.map(([id,n])=>'<option value="'+id+'">'+e(n)+'</option>').join('')+'</select></label><label class="welcome-consent"><input type="checkbox" name="consent" value="yes" required> I agree to be contacted about this specific presentation request.</label><p class="ga-note">Your contact details are used to handle this request, not to create a subscription. See the <a href="/request-privacy">request privacy information</a>.</p><button class="ga-button">Request a presentation →</button></form></div>';
 return shell('Private presentation',body);
}
export function renderRequestPrivacy(){
 return shell('Presentation request privacy','<p class="ga-kicker">REQUEST PRIVACY</p><h1>Your information, respected.</h1><p>Presentation requests contain your name, hotel, email, approximate room count and chosen interest. They must be handled only for the requested consultation under the operator’s approved privacy and retention policy.</p><p>This development preview does not accept personal information by default. A live operator must supply approved privacy terms, a contact for privacy requests, and a retention and deletion process before enabling intake.</p>'+link('/request-demo','Return to presentation request'));
}
