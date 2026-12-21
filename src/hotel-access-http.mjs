import {hotelRoles} from './hotel-access.mjs';
const time=value=>new Date(value).toISOString().slice(0,16).replace('T',' ')+' UTC';
const descriptions={
 manager:'Edit the private website and manage hotel operations.',
 reception:'Manage service requests and stay access.',
 housekeeping:'Work on assigned housekeeping requests.',
 maintenance:'Work on assigned maintenance requests.'
};

export async function accessRequest({p,form,actor,csrf,call,send,redirect,failure,ui}){
 const {shell,hidden,link,submit,e,isId}=ui;
 const join='/studio/join',manage='/studio/project/'+p+'/access';
 const execute=(operation,id,input={})=>call('hotel.access.v1',id,{operation,...input});
 const page=(title,body)=>send(200,shell(title,'<p class="ga-kicker">PRIVATE HOTEL STUDIO</p><h1>'+e(title)+'</h1>'+body));
 const start=(action,op)=>'<form class="activation-form" method="post" autocomplete="off" action="'+e(action)+'">'+hidden('csrf',csrf)+hidden('operation',op);
 const confirm=label=>'<label class="activation-confirm"><input type="checkbox" name="confirm" value="yes" required>'+e(label)+'</label>';
 const invalid=()=>failure(400,'Check the team access form.');
 const exact=(...keys)=>Object.keys(form).length===keys.length+2&&keys.every(k=>Object.hasOwn(form,k));
 try{
  if(!p){
   if(!form){
    const account=await actor();
    if(!isId(account))throw Error();
    return page('Join a hotel',`<div class="activation-editor"><section class="activation-card">
      <h2>Your account ID</h2><p>Share this ID privately with the hotel owner so they can invite you.</p>
      <p><code data-account>${e(account)}</code></p>${link('/team','Your team workspace')}</section>
      <section class="activation-card"><h2>Invitation</h2><p>Review the hotel and role before accepting.</p>
      ${start(join,'inspect')}<label>Private code<input name="code" type="password" required minlength="43" maxlength="43" autocomplete="off"></label>
      ${submit('Review invitation')}</form></section></div>`);
   }
   if(form.operation==='inspect'&&exact('code')){
    const v=await execute('inspect',null,{code:form.code});
    if(!isId(v.propertyId)||!Object.hasOwn(hotelRoles,v.role))throw Error();
    return page('Review invitation',`<section class="activation-card"><h2>${e(v.name)}</h2>
     <p>${e(v.city)} · ${e(hotelRoles[v.role])}</p><p>${e(descriptions[v.role])}</p>
     <p>Accept by ${time(v.expiresAt)}. Your access continues until an owner revokes it.</p>
     ${start(join,'accept')}${hidden('code',form.code)}${hidden('propertyId',v.propertyId)}${hidden('role',v.role)}
     ${confirm('I recognize this hotel and accept the role.')}${submit('Accept invitation')}</form>${link(join,'Go back')}</section>`);
   }
   if(form.operation!=='accept'||!exact('code','propertyId','role','confirm')||!isId(form.propertyId)||form.confirm!=='yes')return invalid();
   await execute('accept',form.propertyId,{code:form.code,role:form.role,confirm:true});
   return redirect(form.role==='manager'?'/studio/project/'+form.propertyId:'/team/'+form.propertyId);
  }
  if(form){
   if(form.confirm!=='yes')return invalid();
   if(form.operation==='issue'&&exact('role','recipient','confirm')){
    if(!isId(form.recipient)||!Object.hasOwn(hotelRoles,form.role))return invalid();
    const v=await execute('issue',p,{recipient:form.recipient,role:form.role,confirm:true});
    return page('Private invitation',`<section class="activation-card"><h2>${e(hotelRoles[form.role])}</h2>
     <p>For account ${e(form.recipient)} · expires ${time(v.expiresAt)}</p>
     <p>Copy this code now. Give it directly to the intended recipient through a trusted channel. Nothing has been sent.</p>
     <p><code data-invitation>${e(v.code)}</code></p>
     <p>Ask them to choose “Join a hotel” in Studio. This code works once and only for their account.</p>
     ${link(manage,'Return to team access')}</section>`);
   }
   if(!['revoke','cancel'].includes(form.operation)||!exact('id','confirm')||!isId(form.id))return invalid();
   await execute(form.operation,p,{id:form.id,confirm:true});
   return redirect(manage);
  }
  const v=await execute('list',p);
  if(v.propertyId!==p||!Array.isArray(v.members)||!Array.isArray(v.invitations))throw Error();
  function rows(items,pending){
   return items.map(x=>`<article class="activation-card"><h3>${e(hotelRoles[x.role])}</h3>
    <p>${e(x.recipient)}</p>${pending?'<p>Expires '+time(x.expiresAt)+'</p>':''}
    ${start(manage,pending?'cancel':'revoke')}${hidden('id',x.id)}
    ${confirm(pending?'Invalidate this code.':'End access for this account.')}
    ${submit(pending?'Cancel invitation':'Revoke access')}</form></article>`).join('');
  }
  return page('Team access',`<div class="activation-editor"><section class="activation-card"><h2>${e(v.name)}</h2>
    <p>Check each person’s identity and account ID before sharing a code. The invitation expires after 24 hours. Accepted access continues until revoked.</p>
    <dl>${Object.entries(hotelRoles).map(([k,label])=>'<dt><strong>'+label+'</strong></dt><dd>'+descriptions[k]+'</dd>').join('')}</dl>
    ${link('/studio/project/'+p,'Back to hotel')}</section>
    <section class="activation-card"><h2>Invite a colleague</h2><p>They can find their ID under “Join a hotel” in Studio.</p>
    ${start(manage,'issue')}<label>Account ID<input name="recipient" maxlength="36" minlength="36" spellcheck="false" required></label>
    <label>Hotel role<select name="role" required><option value="">Choose a role</option>
    ${Object.entries(hotelRoles).map(([k,label])=>'<option value="'+k+'">'+label+'</option>').join('')}</select></label>
    ${confirm('I verified the account and role for this hotel.')}${submit('Create invitation')}</form></section></div>
    <h2>Pending invitations</h2><div class="activation-projects">${rows(v.invitations,true)||'<p>No pending invitations.</p>'}</div>
    <h2>Team members</h2><div class="activation-projects">${rows(v.members,false)||'<p>No team members yet.</p>'}</div>`);
 }catch{
  return failure(403,p?'Team access unavailable. Check for an existing invitation or role.':'Invitation unavailable. Check the account and code.');
 }
}
