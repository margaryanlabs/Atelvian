import {readFile} from 'node:fs/promises';
import {createClient} from '@supabase/supabase-js';
import {createFounderSetupServer} from '../src/founder-setup-server.mjs';
const env=process.env;
try{
 if(env.ATELVIAN_SETUP_APPROVAL!=='FOUNDER_IDENTITY_ONLY'||env.RENDER_GIT_BRANCH!=='feature/production-finalization-identity-20261222'||
 !/^atelvian-founder(?:-[a-z0-9]+)?\.onrender\.com$/.test(env.RENDER_EXTERNAL_HOSTNAME??'')||env.ATELVIAN_SUPABASE_URL!=='https://hoiklwslvmxyeaarzgvd.supabase.co'||
 env.NODE_TLS_REJECT_UNAUTHORIZED==='0')throw Error('Configuration refused');
 const port=Number(env.PORT);if(!Number.isInteger(port)||port<1||port>65535)throw Error('Port refused');
 const origin='https://'+env.RENDER_EXTERNAL_HOSTNAME;
 // Only public browser design assets, no hotel data or provider service key.
 const css=await readFile(new URL('../public/styles.css',import.meta.url),'utf8')+'\n'+await readFile(new URL('../public/founder-setup.css',import.meta.url),'utf8');
 const server=createFounderSetupServer({createClient,origin,sessionKey:env.ATELVIAN_SESSION_KEY,css,supabaseUrl:env.ATELVIAN_SUPABASE_URL,publishableKey:env.ATELVIAN_SUPABASE_PUBLISHABLE_KEY});
 server.listen(port,'0.0.0.0',()=>console.log('Founder identity setup listening; application access disabled'));
}catch{console.error('Founder identity setup startup refused');process.exitCode=1;}
