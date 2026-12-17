import test from 'node:test';
import assert from 'node:assert/strict';
import {selectedCollection,collectionFromQuery,collectionPath} from '../src/private-world.mjs';
import {renderWelcome} from '../src/welcome-experience.mjs';
import {renderProjects} from '../src/private-studio.mjs';
import {createAccountHandler,identityClosed} from '../src/account-access.mjs';
test('only allowlisted design preferences and fixed paths cross account boundary',()=>{
 assert.equal(selectedCollection('heritage'),'heritage');assert.equal(selectedCollection('__proto__'),null);
 assert.equal(collectionFromQuery(new URLSearchParams('collection=heritage&collection=signature')),null);
 assert.equal(collectionPath('/studio','https://evil.example'),'/studio');
 assert.throws(()=>collectionPath('https://evil.example','heritage'));
 const query='intent=create&kind=boutique&size=medium&goal=design&collection=heritage';
 assert.match(renderWelcome(query,{accountEnabled:true}),/\/account\/register\?collection=heritage/);
 assert.doesNotMatch(renderWelcome(query),/\/account\/register/);
 assert.match(renderWelcome(query),/\/composer-demo\?collection=heritage/);
 assert.match(identityClosed('heritage'),/\/welcome\?collection=heritage/);
 assert.match(renderProjects([],'csrf','request','heritage'),/<option value="heritage" selected>/);
});
test('password and provider callback carry only the sealed collection preference',async()=>{
 const now=()=>1000,raw='a'.repeat(43),actor={userId:'sample'},state={form:{csrf:'b'.repeat(43),collection:'heritage'},flow:{collection:'coastal','atl-provider-code-verifier':'fixture'}};
 const cookies={read:(_req,kind)=>state[kind],set:(kind,value)=>{state[kind]=value;return kind+'=fixture'},clear:k=>k+'=',resolveStaffSession:()=>null};
 const application={mode:'persistent_candidate',issueVerifiedActor:async()=>({token:raw,expiresAt:100000}),revokeSession:async()=>{},resolveGuest:async()=>null};
 const provider={password:async()=>({actor}),google:async()=>({url:'https://provider.example/auth/v1/authorize',flow:{'atl-provider-code-verifier':'fixture'}}),exchange:async()=>({actor})};
 const handler=createAccountHandler({application,provider,cookies,origin:'https://example.test',allowAttempt:async()=>true,now});
 const invoke=async(method,url,fields={})=>{
  const req={method,url,headers:{host:'example.test',origin:'https://example.test','content-type':'application/x-www-form-urlencoded'},async *[Symbol.asyncIterator](){yield Buffer.from(new URLSearchParams(fields).toString())}};
  const res={setHeader(){},writeHead(status,headers){this.status=status;this.headers=headers},end(body){this.body=body}};await handler(req,res);return res;
 };
 const p=await invoke('POST','/account/login',{csrf:state.form.csrf,email:'sample@example.test',password:'sample-pass',collection:'imperial'});
 assert.equal(p.headers.Location,'/studio?collection=heritage');
 const g=await invoke('GET','/account/callback?code=example123');assert.equal(g.headers.Location,'/studio?collection=coastal');
 await invoke('POST','/account/google',{csrf:state.form.csrf,collection:'imperial'});assert.equal(state.flow.collection,'heritage');
});
