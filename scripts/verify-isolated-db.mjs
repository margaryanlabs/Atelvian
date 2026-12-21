// Fresh local Docker cluster only. No host mounts, network, published ports or pulls.
import {spawnSync} from 'node:child_process';
import {checkSqlSource} from './sql-source-check.mjs';
import {readFileSync,readdirSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';
const root=new URL('../',import.meta.url),db='atelvian_test_isolated';
const image='postgres:16';
function docker(args,{input,timeout=60000}={}){
 const r=spawnSync('docker',['--context','default',...args],{input,timeout,encoding:'utf8',maxBuffer:8*1024*1024});
 if(r.error||r.signal||r.status!==0)throw Error('Docker command failed: '+args[0]+(r.stderr?'\n'+r.stderr.slice(0,4000):''));
 return (r.stdout??'').trim();
}
function entries(dir){return readdirSync(new URL(dir+'/',root)).filter(x=>/^\d+_[a-z0-9_]+\.sql$/.test(x)).sort().map(x=>dir+'/'+x)}
export async function verifyIsolatedDB({env=process.env,run=docker,list=entries,read=p=>readFileSync(new URL(p,root)),pause=delay,name='atelvian-qa-'+randomUUID(),log=console.log,afterFixtures=null}={}){
 if(env.ATELVIAN_CONFIRM_DISPOSABLE!=='YES_DISPOSABLE')throw Error('Disposable confirmation required');
 if(!/^atelvian-qa-[a-z0-9-]{12,64}$/.test(name))throw Error('Invalid isolated container name');
 const endpoint=run(['context','inspect','default','--format','{{.Endpoints.docker.Host}}']);
 if(!/^unix:\/\/\/[^\r\n]+$/.test(endpoint)&&endpoint!=='npipe:////./pipe/docker_engine')throw Error('Local Docker endpoint required');
 const imageId=run(['image','inspect',image,'--format','{{.Id}}']);
 if(!/^sha256:[0-9a-f]{64}$/.test(imageId))throw Error('Reviewed local postgres:16 image required');
 const migrations=list('database/migrations'),fixtures=list('database/tests');
 if(!migrations.length||!fixtures.length)throw Error('Migration and fixture files required');
 for(const path of [...migrations,...fixtures])checkSqlSource(read(path),path);
 log('Local image: '+imageId);
 let id;
 try{
  id=run(['run','--pull=never','--rm','-d','--network','none','--name',name,'-e','POSTGRES_HOST_AUTH_METHOD=trust','-e','POSTGRES_DB='+db,imageId],{timeout:60000});
  if(!/^[0-9a-f]{64}$/.test(id))throw Error('Container identity not confirmed');
  let ready=false;
  for(let i=0;i<45;i++){
   try{run(['exec',id,'sh','-c','[ "$(cat /proc/1/comm)" = postgres ] && pg_isready -U postgres -d '+db],{timeout:5000});ready=true;break}catch{await pause(1000)}
  }
  if(!ready)throw Error('Disposable PostgreSQL did not become ready');
  const psql=['exec','-i',id,'psql','-X','-U','postgres','-d',db,'-v','ON_ERROR_STOP=1'];
  const check=run([...psql,'-At','-c',"select current_database()='atelvian_test_isolated' and current_setting('server_version_num')::int>=150000 and not exists(select 1 from pg_namespace where nspname='atl_private') and not exists(select 1 from pg_roles where rolname ~ '^atl_')"]);
  if(check!=='t')throw Error('Fresh isolated database required');
  for(const path of [...migrations,...fixtures]){
   log('Verifying '+path);
   run([...psql,'-f','-'],{input:read(path),timeout:60000});
  }
  if(afterFixtures)await afterFixtures({id,db});
  return {migrations:migrations.length,fixtures:fixtures.length,imageId};
 }finally{
  // Forced removal must also dispose of the image-provided anonymous PGDATA volume.
  if(/^[0-9a-f]{64}$/.test(id??''))run(['rm','-f','--volumes',id],{timeout:30000});
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 verifyIsolatedDB().then(r=>console.log('Passed '+r.migrations+' migrations and '+r.fixtures+' fixtures; concurrency, restore and deployment remain separate.')).catch(e=>{console.error(e.message);process.exitCode=1});
}
