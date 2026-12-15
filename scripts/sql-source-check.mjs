// Narrow lexical regression guard for our untagged PL/pgSQL migration convention.
// This is not a SQL parser and cannot substitute for executing PostgreSQL.
import {readFileSync,readdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export function checkSqlSource(source,path='SQL source'){
 const lines=String(source).split(/\r?\n/);
 for(let i=0;i<lines.length;i++){
  const line=lines[i];
  if(/^\s*--/.test(line))continue;
  if(/\bas\s+\$\s*(?:--.*)?$/i.test(line)||/\bend\s+\$;\s*(?:--.*)?$/i.test(line))throw Error(path+':'+(i+1)+': single-dollar function delimiter');
 }
 const count=(String(source).match(/\$\$/g)??[]).length;
 if(count%2!==0)throw Error(path+': unmatched double-dollar delimiter');
 return true;
}
export function verifySqlSources(root=new URL('../database/',import.meta.url)){
 let count=0;
 for(const dir of ['migrations','tests']){
  const base=new URL(dir+'/',root),files=readdirSync(base).filter(x=>x.endsWith('.sql')).sort();
  if(!files.length)throw Error('Missing SQL files: '+dir);
  for(const file of files){checkSqlSource(readFileSync(new URL(file,base),'utf8'),dir+'/'+file);count++}
 }
 return count;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log('SQL delimiter guard passed for '+verifySqlSources()+' files; PostgreSQL execution still required.');
