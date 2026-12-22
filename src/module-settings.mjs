import {readFile} from 'node:fs/promises';
import {modules} from './module-controls.mjs';
import {e,hidden} from './factory-revenue-format.mjs';

export const settingsCSS=await readFile(new URL('../public/module-settings.css',import.meta.url));
const layers={hotel:'Hotel',platform:'Platform'};
const plans={preview:'Preview',starter:'Starter',professional:'Professional',intelligence:'Intelligence'};
const requires={commerce:'operations',growth:'website'};
const ids=Object.keys(modules);
const list=items=>items.map(k=>modules[k]).join(', ')||'None';
const confirm=label=>`<label class="confirm"><input type="checkbox" required name="confirm" value="yes">${label}</label>`;
const layout=(title,body)=>`<!doctype html><html lang="en"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
 <title>${e(title)} · ATELVIAN</title><link rel="stylesheet" href="/studio/modules.css"></head>
 <body><header><span>ATELVIAN</span><a href="/studio">← Your hotels</a></header>
 <main>${body}</main></body></html>`;
const lookup=()=>layout('Platform settings',`<p class="kicker">Founder workspace</p><h1>Platform settings</h1>
 <p>Use the property ID supplied by the authorized owner. Only enrolled properties have a plan record.</p>
 <form class="lookup" action="/studio/platform" method="get"><label>Property ID<input required type="text" name="hotel" maxlength="36"></label>
 <button>Review plan</button></form>`);

const time=value=>new Date(value).toISOString().slice(0,16).replace('T',' ');
const portfolioForm=(properties,csrf,view)=>` <section><h2>Check owner records</h2><p>Enter up to 20 property IDs supplied by authorized owners, one per line.
 Only matching terms appear. This check leaves plans unchanged.</p>
 <form method="post" action="/studio/platform?deadlines=${view}">${hidden('csrf',csrf)}
 <label class="portfolio">Property IDs<textarea name="properties" rows="3" required maxlength="800" spellcheck="false" autocomplete="off">${e(properties.join('\n'))}</textarea></label>
 <button>${view==='week'?'Check deadlines':'Check inactive terms'}</button></form></section>
`;

function inactiveReview({at,trial,active,suspended,matches},properties,csrf){
 const labels={trial:'Expired trial',active:'Expired active term',suspended:'Suspended'};
 const remaining={trial,active,suspended};
 if(!Object.values(remaining).every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Invalid counts');
 const seen=new Set();
 const results=matches.map(({position,state,expires})=>{
  const id=properties[position-1];
  if(!Number.isInteger(position)||!id||seen.has(position)||!Object.hasOwn(labels,state)||--remaining[state]<0||
   !Number.isFinite(Date.parse(expires))||(state!=='suspended'&&Date.parse(expires)>Date.parse(at)))throw Error('Invalid term');
  seen.add(position);
  return `<div class="module"><div><h3>${labels[state]}</h3>
   <p>Property ${position} · ${e(id)}</p><p>${state==='suspended'?'Scheduled end':'Ended'} · ${time(expires)} UTC</p>
   <p>${state==='suspended'?'Verify the suspension decision before discussing access.':'Check the latest agreement and owner approval before a new term.'}</p></div>
   <a href="/studio/platform?hotel=${e(id)}">Review plan ${position} →</a></div>`;
 }).join('');
 return layout('Inactive terms',`<a href="/studio/command">← Founder Command</a>
 <p class="kicker">Platform settings · ${time(at)} UTC</p><h1>Inactive terms</h1>
 <p>Suspensions stay separate after the scheduled end. Reviewing a term leaves access and billing unchanged.</p>
 <dl><div><dt>Expired trials</dt><dd>${trial}</dd></div><div><dt>Expired active terms</dt><dd>${active}</dd></div>
 <div><dt>Suspended</dt><dd>${suspended}</dd></div></dl>
 ${properties.length?`<section><h2>Property check</h2><p>${matches.length} of ${properties.length} supplied IDs have inactive terms.
 Check the current plan and its history before any decision.</p>${results}</section>`:''}
 ${portfolioForm(properties,csrf,'inactive')}
 <a href="/studio/platform?deadlines=week">Review upcoming deadlines →</a>`);
}

function deadlineReview({at,until,days,matches},properties,csrf){
 const total=key=>days.reduce((sum,d)=>sum+d[key],0);
 const results=matches.map(({position,state,expires})=>{
  const id=properties[position-1];
  if(!Number.isInteger(position)||!id||!['trial','active'].includes(state))throw Error('Invalid match');
  return `<div class="module"><div><h3>${state==='trial'?'Trial':'Active'} · ${time(expires)} UTC</h3>
   <p>Property ${position} · ${e(id)}</p></div><a href="/studio/platform?hotel=${e(id)}">Review plan ${position} →</a></div>`;
 }).join('');
 return layout('Upcoming deadlines',`<a href="/studio/command">← Founder Command</a>
 <p class="kicker">Platform settings · Seven days</p><h1>Upcoming deadlines</h1>
 <p>From ${time(at)} to ${time(until)} UTC. Each enrolled property counts once. Suspended and expired terms are excluded.</p>
 <dl><div><dt>Trial</dt><dd>${e(total('trial'))}</dd></div><div><dt>Active</dt><dd>${e(total('active'))}</dd></div>
 <div><dt>Next deadline date</dt><dd>${e(days[0]?.day??'None')}</dd></div></dl>
 ${properties.length?`<section><h2>Property check</h2><p>${matches.length} of ${properties.length} supplied IDs have a deadline in this window.
 Open the current plan before any decision. Trial extensions require separate owner approval.</p>${results}</section>`:''}
 ${portfolioForm(properties,csrf,'week')}
 <section><h2>All deadlines by UTC date</h2>${days.map(d=>`<div class="module"><h3>${e(d.day)}</h3>
 <p>Trial · ${e(d.trial)} &nbsp; Active · ${e(d.active)}</p></div>`).join('')||'<p>No terms expire in this window.</p>'}</section>`);
}

function reason(data,key){
 if(!data.term.included.includes(key))return 'Outside plan';
 const disabled=Object.keys(layers).filter(layer=>data[layer].includes(key));
 if(disabled.length)return disabled.map(k=>layers[k]).join(' + ')+' restriction';
 if(!data.features.includes(key))return requires[key]?'Requires '+modules[requires[key]]:'Unavailable';
 return ['trial','active'].includes(data.term.state)?'Included':'Term inactive';
}

function trial(data,action,fields){
 if(data.term.state==='trial')return `<section><h2>Trial controls</h2>
 <details class="extension"><summary>Extend this trial</summary>
 <p>Keep the existing plan and restrictions. Verify the new end date with the owner. The revised term requires a new activation review.</p>
 <form action="${action}" method="post">${fields}${hidden('operation','extend')}
 <label>New end date · 00:00 UTC<input required type="date" name="until"></label>
 <label>Approval reference (UUID)<input name="evidence" type="text" required maxlength="36" autocomplete="off"></label>
 ${confirm('The owner approved this extension.')}<button>Extend trial</button></form></details>
 <p>Suspending the trial blocks new operations gated by this term. Existing stays remain accessible. Resuming requires a separate platform decision.</p>
 <form class="trial" action="${action}" method="post">${fields}${hidden('operation','suspend')}
 <label>Approval reference (UUID)<input type="text" name="evidence" required maxlength="36" autocomplete="off"></label>
 ${confirm('I confirm suspension for this property.')}<button>Suspend trial</button></form></section>`;
 if(data.planVersion!==0)return '';
 return `<section><h2>Private trial</h2><p>Choose a MERIDIAN access tier for an approved evaluation. These internal limits are separate from the public price list. No charge, renewal or public release.</p>
 <form class="trial" action="${action}" method="post">${fields}${hidden('operation','trial')}
 <label>Evaluation plan<select required name="plan"><option value="">Choose a tier</option>
 ${Object.entries(data.trials).map(([key,rooms])=>`<option value="${key}">${plans[key]} · ${rooms} rooms</option>`).join('')}</select></label>
 <label>End date · 00:00 UTC<input required type="date" name="until"></label>
 <label>Approval reference (UUID)<input type="text" name="evidence" required maxlength="36" autocomplete="off"></label>
 ${confirm('I verified the owner authorization, capacity and evaluation period.')}<button>Assign trial</button></form></section>`;
}

export function renderSettings({id,layer,data,csrf,name,writable}){
 const platform=layer==='platform';
 const action=platform?'/studio/platform?hotel='+id:'/studio/project/'+id+'/modules';
 const {term,version,planVersion,history}=data;
 const fields=hidden('csrf',csrf)+hidden('property',id)+hidden('scope',layer)+hidden('version',version)+hidden('planVersion',planVersion);
 const canEdit=writable&&planVersion>0;
 const expiry=term.expiresAt?new Date(term.expiresAt).toISOString().slice(0,16).replace('T',' ')+' UTC':'No assigned term';
 const changes=history.filter(h=>h.layer===layer&&h.version<version).concat({version:0,disabled:[]})
  .filter(h=>h.version<version&&ids.some(k=>h.disabled.includes(k)!==data[layer].includes(k)));
 const rows=ids.map(key=>`<div class="module"><div><h3>${modules[key]}</h3><p>${reason(data,key)}</p></div>
 ${canEdit?`<label><input type="checkbox" name="${key}" value="off"${data[layer].includes(key)?' checked':''}>Restrict ${modules[key]}</label>`:''}</div>`).join('');
 return layout('Plan and modules',`<p class="kicker">${layers[layer]} settings · ${writable?'Private controls':'Read only'}</p>
 <h1>${platform?'Plan and modules':e(name)}</h1><p class="identifier">Property ID · ${e(id)}</p>
 <dl><div><dt>Access tier · V${planVersion}</dt><dd>${plans[term.plan]}</dd></div>
 <div><dt>Term · ${e(term.state)}</dt><dd>${expiry}</dd></div>
 <div><dt>Room limit</dt><dd>${term.rooms||'Preview'}</dd></div></dl>
 ${platform?trial(data,action,fields):''}
 ${platform&&data.termHistory?.length?`<section><h2>Plan history</h2>
 <p>Up to 20 decisions, newest first. Dates are in UTC. No payment is implied.</p>
 <ol>${data.termHistory.map(entry=>`<li>V${e(entry.version)} · ${e(plans[entry.plan])} · ${e(entry.state)} ·
 ${e(new Date(entry.created_at).toISOString().slice(0,10))} to ${e(new Date(entry.expires_at).toISOString().slice(0,10))}</li>`).join('')}</ol></section>`:''}
 <section><h2>Module settings</h2><p>Configuration V${version}. Access also requires a valid term, capacity and the right role.
 Commerce depends on Operations. Growth Intelligence depends on Website.</p>
 <p>Hotel restrictions · ${list(data.hotel)}<br>Platform restrictions · ${list(data.platform)}</p>
 ${canEdit?`<form action="${action}" method="post">${fields}${hidden('operation','set')}${rows}
 <p>Clearing a restriction affects only the ${layer} settings. Changes may invalidate earlier activation checks.</p>
 ${confirm('I reviewed these restrictions and their dependencies.')}<button>Save ${layer} settings</button></form>`:rows}</section>
 <section><h2>Setting history</h2><p>Latest 50 changes. Restoring a version adds an entry to your layer. The current plan stays in place.</p>
 ${history.length?`<ol>${history.map(h=>`<li>V${h.version} · ${layers[h.layer]} · Restricted · ${list(h.disabled)}</li>`).join('')}</ol>`:'<p>No changes recorded.</p>'}
 ${canEdit&&changes.length?`<form action="${action}" method="post">${fields}${hidden('operation','restore')}
 <label>Earlier ${layer} restrictions<select name="restore">${changes.map(h=>`<option value="${h.version}">V${h.version} · ${list(h.disabled)}</option>`).join('')}</select></label>
 ${confirm('Restore only these restrictions.')}<button>Restore settings</button></form>`:''}</section>`);
}

export function settingsDecision(form,data,layer,now=Date.now()){
 const {version,planVersion,confirm,operation}=form;
 const exact=keys=>Object.keys(form).every(k=>['csrf','version','planVersion','confirm','operation',...keys].includes(k));
 if(confirm!=='yes'||version!==String(data.version)||planVersion!==String(data.planVersion))return null;
 if(['trial','suspend','extend'].includes(operation)){
  const {plan,until,evidence}=form;
  if(layer!=='platform'||!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(evidence)||!/[a-f1-9]/i.test(evidence))return null;
  if(operation==='suspend'){
   const expiresAt=Date.parse(data.term.expiresAt);
   if(!exact(['evidence'])||data.term.state!=='trial'||!(expiresAt>now))return null;
   return {expectedVersion:data.planVersion,state:'suspended',plan:data.term.plan,expiresAt,evidenceRef:evidence};
  }
  const extending=operation==='extend';
  if(extending){
   if(data.term.state!=='trial'||!data.planVersion||!exact(['until','evidence'])||!Object.hasOwn(data.trials,data.term.plan))return null;
  }else if(data.planVersion!==0||!exact(['plan','until','evidence'])||!Object.hasOwn(data.trials,plan))return null;
  if(!/^\d{4}-\d\d-\d\d$/.test(until))return null;
  const expiresAt=Date.parse(until+'T00:00:00Z');
  if(!Number.isFinite(expiresAt)||new Date(expiresAt).toISOString().slice(0,10)!==until||
    expiresAt<=now||expiresAt>now+366*86400000)return null;
  if(extending){
   const prior=Date.parse(data.term.expiresAt);
   if(!(prior>now&&prior<expiresAt))return null;
  }
  return {expectedVersion:data.planVersion,state:'trial',plan:extending?data.term.plan:plan,expiresAt,evidenceRef:evidence,
   ...(extending?{extendPolicy:data.version}:{})};
 }
 if(!data.planVersion)return null;
 const decision={expectedVersion:data.version,planVersion:data.planVersion,confirm:true};
 if(operation==='set'&&exact(ids)&&ids.every(k=>!Object.hasOwn(form,k)||form[k]==='off'))
  return {...decision,disabled:ids.filter(k=>form[k]==='off')};
 if(operation==='restore'&&exact(['restore'])&&/^(0|[1-9]\d{0,9})$/.test(form.restore)){
  const restore=Number(form.restore);
  if(restore<data.version&&(!restore||data.history.some(h=>h.version===restore&&h.layer===layer)))return {...decision,restore};
 }
 return null;
}

export async function settingsRequest({call,command=false,id,platform,params,csrf,form,send,failure,redirect,res,isId}){
 res.setHeader('Cache-Control','private, no-store');
 res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
 const invalid=()=>failure(400,'Check the settings and confirmation.');
 const denied=()=>failure(403,'Plan settings unavailable.');
 const stale=()=>failure(409,'Reopen the current plan and settings.');
 const layer=platform?'platform':'hotel',action=platform?'founder.modules.v1':'hotel.modules.v1';
 try{
  if(platform){
   if(await call('founder.settings_access')!==true)return denied();
   const review=params.get('deadlines');
   if(command&&params.size===1&&['week','inactive'].includes(review)){
    if(form&&(form.csrf!==csrf||typeof form.properties!=='string'||Object.keys(form).length!==2))return invalid();
    const properties=form?form.properties.trim().split(/\r?\n/).map(s=>s.trim().toLowerCase()):[];
    if(properties.length>20||properties.some(id=>!isId(id))||new Set(properties).size!==properties.length)
     return failure(400,'Use up to 20 distinct property IDs, one per line.');
    if(review==='inactive')return send(200,inactiveReview(await call('founder.inactive.v1',null,{properties}),properties,csrf));
    const report=await call('founder.deadlines.v1',null,{properties});
    return send(200,deadlineReview(report,properties,csrf));
   }
   if(!params.size&&!form)return send(200,lookup());
   id=params.get('hotel');
   if(params.size!==1||!isId(id))return invalid();
  }else if(params.size||!isId(id))return invalid();
  const writable=platform||await call('owner.access',id)===true;
  if(form&&!writable)return denied();
  if(!platform&&!form){
   const billing=await call('billing.get',id);
   if(billing?.enrolled===false)return send(200,layout('Private preview',`<p class="kicker">Private preview</p>
    <h1>Plan and modules</h1><p>The owner can register this hotel from Activation after completing the approved profile.</p>
    <a href="/studio/project/${id}">Open Studio →</a>`));
  }
  const data=await call(action,id);
  if(!form){
   const name=platform?null:(await call('hotel.get',id)).dna.name;
   return send(200,renderSettings({id,layer,data,csrf,name,writable}));
  }
  if(form.csrf!==csrf||form.property!==id||form.scope!==layer)return denied();
  const {property,scope,...payload}=form;
  if(form.version!==String(data.version)||form.planVersion!==String(data.planVersion))return stale();
  const input=settingsDecision(payload,data,layer);
  if(!input)return invalid();
  const result=await call(input.state?'founder.entitlement':action,id,input);
  if(result.version!==(input.state?data.planVersion:data.version)+1)throw Error();
  return redirect(platform?'/studio/platform?hotel='+id:'/studio/project/'+id+'/modules');
 }catch(error){
  if(error.message==='version conflict')return stale();
  if(error.message==='no change')return failure(400,'Choose a different setting before saving.');
  return denied();
 }
}
