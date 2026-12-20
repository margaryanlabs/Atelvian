import {randomUUID} from 'node:crypto';
import {createPersistentApplication} from './persistent-application.mjs';
import {createPrivateStudio} from './private-studio.mjs';
import {createUnity} from './unity-workspace.mjs';
import {createSessionCookies} from './session-cookies.mjs';
import {createSupabaseIdentity} from './supabase-identity.mjs';
import {createAccountHandler} from './account-access.mjs';
import {createServer} from './server.mjs';
// Explicit integration candidate. Caller provisions trusted pools, HTTPS and durable abuse controls.
// Does not listen, install SDKs, provision infrastructure, or enable lead intake.
export function composeIdentityRuntime({pools,createClient,supabaseUrl,publishableKey,origin,sessionKey,allowAttempt,growthEvidence=null,factoryProfiles=null,factoryIntake=null,factoryAdoption=null,factoryPublishing=null,runtimeMode='development-preview'}={}){
 const application=createPersistentApplication(pools),cookies=createSessionCookies({key:sessionKey});
 const provider=createSupabaseIdentity({createClient,url:supabaseUrl,publishableKey,origin});
 const account=createAccountHandler({application,provider,cookies,origin,allowAttempt});
 const privateStudio=createPrivateStudio({application,origin,teamEnabled:true,resolveSession:cookies.resolveStaffSession,newRequestId:randomUUID,growthEvidence,factoryProfiles,factoryIntake,factoryAdoption,factoryPublishing});
 const unity=createUnity({application,origin,resolveStaffSession:cookies.resolveStaffSession,resolveGuestSession:cookies.resolveGuestSession});
 // Do not mount internal bearer API on the public browser host.
 return createServer({account,privateStudio,unity,runtimeMode});
}
