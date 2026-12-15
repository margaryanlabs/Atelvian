// Temporary dependency-resolution stage. Only public npm lock metadata is emitted.
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const dir=mkdtempSync(join(tmpdir(),'atl-lock-'));
try {
 const manifest=JSON.parse(readFileSync(new URL('../runtime-deps/package.json',import.meta.url),'utf8'));
 writeFileSync(join(dir,'package.json'),JSON.stringify(manifest));
 const run=spawnSync('npm',['install','--package-lock-only','--ignore-scripts','--no-audit','--no-fund','--registry=https://registry.npmjs.org','--fetch-retries=0','--fetch-timeout=20000'],{cwd:dir,stdio:'inherit',timeout:90000});
 if(run.status!==0||run.error)throw Error('npm lock resolution failed');
 const lock=JSON.parse(readFileSync(join(dir,'package-lock.json'),'utf8'));
 for(const [name,p] of Object.entries(lock.packages)){
  if(!name)continue;
  if(!p.resolved?.startsWith('https://registry.npmjs.org/')||!/^sha512-[A-Za-z0-9+/=]+$/.test(p.integrity??'')||p.link)throw Error('Unreviewed dependency source');
 }
 const bytes=Buffer.from(JSON.stringify(lock,null,2)+'\n');
 const encoded=bytes.toString('base64');
 const parts=encoded.match(/.{1,800}/g);
 console.log('ATL_LOCK_SHA256 '+createHash('sha256').update(bytes).digest('hex')+' '+parts.length);
 parts.forEach((part,i)=>console.log('ATL_LOCK_PART '+String(i+1).padStart(3,'0')+' '+part));
} finally {rmSync(dir,{recursive:true,force:true});}
