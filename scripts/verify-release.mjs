// Local native Node release preflight. Never provisions infrastructure.
import {spawnSync} from 'node:child_process';
import {readdirSync} from 'node:fs';
import {verifyLocalQR} from '../src/physical-entry.mjs';
const paths=['src','test'].flatMap(dir=>readdirSync(dir).filter(p=>p.endsWith('.mjs')).map(p=>dir+'/'+p));
for(const path of paths){const r=spawnSync(process.execPath,['--check',path],{stdio:'inherit'});if(r.status!==0)process.exit(1)}
if(!verifyLocalQR())throw Error('QR reference mismatch');
console.log('Syntax and QR reference checks passed. Running native Node tests.');
const result=spawnSync(process.execPath,['--test'],{stdio:'inherit'});if(result.status!==0)process.exit(1);
console.log('Local JavaScript checks passed. PostgreSQL, browser, live identity and deployment acceptance remain separate gates.');
