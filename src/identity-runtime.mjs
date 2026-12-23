import {presentationGuard} from './presentation-budget.mjs';
import {createLeadIntake} from './lead-intake.mjs';
import {createPresentationStore} from './presentation-store.mjs';
import {randomUUID} from 'node:crypto';
import {createPersistentApplication} from './persistent-application.mjs';
import {createPrivateStudio} from './private-studio.mjs';
import {createUnity} from './unity-workspace.mjs';
import {createSessionCookies} from './session-cookies.mjs';
import {createSupabaseIdentity} from './supabase-identity.mjs';
import {createAccountHandler} from './account-access.mjs';
import {createServer} from './server.mjs';
// Explicit integration candidate. Caller provisions trusted pools, HTTPS and durable abuse controls.
// No listener or infrastructure. Presentation intake is independently opt-in.
export function presentationIntake(pools,origin,options){
 if(options===null)return null;
 const {intakePool,commercialPool,identityPool,foundationPool,operationsPool,inboxEnabled}=pools;
 if(inboxEnabled!==true||!intakePool||!commercialPool||
  [identityPool,foundationPool,operationsPool,commercialPool].includes(intakePool))
  throw Error('Separate intake pool and private inbox required');
 const {budgetPool}=pools;
 if([identityPool,foundationPool,operationsPool,commercialPool,intakePool].includes(budgetPool))
  throw Error('Separate budget pool required');
 const {attemptsPerMinute,privacyApproved,privacyPage}=options;
 const allowRequest=presentationGuard(budgetPool,attemptsPerMinute,options.allowRequest);
 return createLeadIntake({origin,store:createPresentationStore(intakePool),allowRequest,privacyPage,privacyApproved});
}
export function composeIdentityRuntime({pools,createClient,supabaseUrl,publishableKey,origin,sessionKey,allowAttempt,growthEvidence=null,factoryProfiles=null,factoryIntake=null,factoryAdoption=null,factoryPublishing=null,inquiryRehearsals=[],presentation=null,runtimeMode='development-preview'}={}){
 const leadIntake=presentationIntake(pools,origin,presentation);
 const application=createPersistentApplication(pools),cookies=createSessionCookies({key:sessionKey});
 const provider=createSupabaseIdentity({createClient,url:supabaseUrl,publishableKey,origin});
 return composeBrowser({application,provider,cookies,origin,allowAttempt,factoryPublishing,factoryProfiles,factoryIntake,factoryAdoption,growthEvidence,inquiryRehearsals,runtimeMode,leadIntake});
}
export function composeBrowser({application,provider,cookies,origin,allowAttempt,factoryPublishing,factoryProfiles,factoryIntake,factoryAdoption=null,growthEvidence=null,inquiryRehearsals=[],runtimeMode,leadIntake,founderOnly=false}){
 const account=createAccountHandler({application,provider,cookies,origin,allowAttempt,factoryPublishing,founderOnly});
 const privateStudio=createPrivateStudio({application,origin,teamEnabled:true,resolveSession:cookies.resolveStaffSession,newRequestId:randomUUID,growthEvidence,factoryProfiles,factoryIntake,factoryAdoption,factoryPublishing,inquiryRehearsals});
 const unity=createUnity({application,origin,factoryPublishing,resolveStaffSession:cookies.resolveStaffSession,resolveGuestSession:cookies.resolveGuestSession});
 // Do not mount internal bearer API on the public browser host.
 return createServer({account,privateStudio,unity,runtimeMode,leadIntake});
}
