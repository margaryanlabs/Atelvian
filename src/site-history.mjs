// Compare saved SiteSpecs only. No profile, operator evidence or resolved media.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {normalizeSiteSpec} from './site-spec.mjs';

export const historySize=8;
export const siteVersion=n=>Number.isInteger(n)&&n>=1&&n<2147483647;
const check=x=>{if(!x)throw Error('Invalid site history')};
export function historyWindow(version,page){
 check(siteVersion(version)&&siteVersion(page));
 const last=version-(page-1)*historySize;
 check(last>0);
 return {first:Math.max(1,last-historySize+1),last,pages:Math.ceil(version/historySize)};
}
export function siteTimeline(id,version,page,rows){
 const {first,last,pages}=historyWindow(version,page);
 check(id&&Array.isArray(rows)&&rows.length===last-first+1);
 const entries=rows.map((r,i)=>{
  check(r.propertyId===id&&r.version===last-i&&typeof r.title==='string'&&r.title.length<=160&&
   typeof r.collection==='string'&&Number.isInteger(r.count)&&r.count>0&&r.count<=30&&
   (r.at===null||typeof r.at==='string'&&Number.isFinite(Date.parse(r.at))));
  return {version:r.version,at:r.at,title:r.title,collection:r.collection,count:r.count};
 });
 return {propertyId:id,version,page,pages,entries};
}
function snapshot(row,id,version){
 check(row?.propertyId===id&&row.version===version);
 const spec=normalizeSiteSpec(row.spec);
 // A future format must never silently lose fields during a restore.
 check(isDeepStrictEqual(spec,row.spec));
 return spec;
}
function align(current,source,key){
 const before=new Map(current.map((x,i)=>[x[key],{value:x,position:i+1}]));
 const after=new Map(source.map((x,i)=>[x[key],{value:x,position:i+1}]));
 return [...new Set([...after.keys(),...before.keys()])].map(id=>{
  const a=before.get(id),b=after.get(id);
  return {id,current:a?.value??null,source:b?.value??null,from:a?.position??null,to:b?.position??null};
 });
}
export function compareSites(id,version,source,rows){
 check(id&&siteVersion(version)&&siteVersion(source)&&source<version&&Array.isArray(rows)&&rows.length===2);
 const current=snapshot(rows[0],id,version),selected=snapshot(rows[1],id,source);
 const pages=align(current.pages,selected.pages,'slug').map(pair=>{
  const {current:a,source:b,from,to}=pair;
  const changes=[];
  if(!a||!b)changes.push(b?'Added':'Removed');
  else{
   if(from!==to)changes.push('Position');
   if(a.title!==b.title)changes.push('Heading');
   if(a.body!==b.body)changes.push('Text');
   if(a.layout!==b.layout)changes.push('Layout');
   if(!isDeepStrictEqual(a.sections,b.sections))changes.push('Sections');
  }
  const sections=align(a?.sections??[],b?.sections??[],'id').filter(s=>
   s.from!==s.to||!isDeepStrictEqual(s.current,s.source));
  return {...pair,changes,sections};
 });
 const count=pages.filter(p=>p.changes.length).length;
 const changed=count>0||current.collection!==selected.collection||current.navigation!==selected.navigation||current.edition!==selected.edition;
 const stamp=createHash('sha256').update(JSON.stringify(['site-restore-v1',id,version,current,source,selected])).digest('hex');
 return {propertyId:id,version,source,current,selected,pages,count,changed,stamp};
}
