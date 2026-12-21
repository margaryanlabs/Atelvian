// Native release preflight. No infrastructure or dependency installation.
import {spawnSync} from 'node:child_process';
import {readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join,relative} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
if(Number(process.versions.node.split('.')[0])<22)throw Error('Node 22+ required');
function files(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(join(dir,e.name)):e.isFile()&&(e.name.endsWith('.mjs')||e.name.endsWith('.cjs'))?[join(dir,e.name)]:[])}
const paths=['src','test','scripts'].flatMap(dir=>files(join(root,dir))).sort();
function run(args,label,timeout){
 const r=spawnSync(process.execPath,args,{cwd:root,stdio:'inherit',timeout,killSignal:'SIGKILL'});
 if(r.status!==0||r.error||r.signal){console.error('FAILED: '+label);process.exit(1)}
}
for(const path of paths)run(['--check',path],'syntax '+relative(root,path),15000);
const {verifySqlSources}=await import('./sql-source-check.mjs');
console.log('SQL delimiter guard passed for '+verifySqlSources()+' source files.');
const {verifyLocalQR}=await import('../src/physical-entry.mjs');
if(!verifyLocalQR())throw Error('QR reference mismatch');
console.log('Syntax passed for '+paths.length+' modules; local QR reference matched.');
run(['--test','--test-timeout=30000'],'native Node suite',180000);
console.log('Native JavaScript checks passed. Live PostgreSQL, browser, identity, dependency lock and deployment remain separate acceptance gates.');
