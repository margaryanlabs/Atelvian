import {readFileSync} from 'node:fs';
// CSP-safe, same-origin stylesheet rules built exclusively from authored design profiles.
// No query/request values can reach CSS. Keep the existing style-src 'self' policy.
import {themeManifest,primaryForeground} from './theme-manifest.mjs';
export {paletteContrast,primaryForeground} from './theme-manifest.mjs';

const roles=['paper','ink','primary','accent'];
const tokens=(prefix,p)=>roles.map(k=>'--mj-'+prefix+'-'+k+':'+p[k]).join(';')+';--mj-'+prefix+'-on-primary:'+primaryForeground(p);
const cinematicCSS=readFileSync(new URL('../public/signature-scenes.css',import.meta.url),'utf8');
const signatureCSS=readFileSync(new URL('../public/signature.css',import.meta.url),'utf8');
export function studioThemeCSS(){
 return signatureCSS+'\n'+cinematicCSS+'\n'+themeManifest.collections.map(({id,palette:p,composition:w})=>{
  return [
   '.activation-workspace .activation-preview.'+id+'{'+tokens('canvas',p)+'}',
   '.activation-workspace .sb-stream.'+id+'{'+tokens('canvas',p)+'}',
   '.im-full-studio .studio-hotel.'+id+'{'+tokens('canvas',p)+'}',
   '.sovereign .im-web-property-'+id+'{'+tokens('web',p)+'}',
   '.sovereign #world-'+id+'{'+tokens('world',p)+';--mj-world-cover:'+w.cover+';--mj-world-interior:'+w.interior+';--mj-world-focal:'+w.focal+';--mj-world-columns:'+w.columns+'}'
  ].join('\n');
 }).join('\n');
}

export function websiteThemeCSS(){
 return themeManifest.collections.map(({id,palette:p,composition:w})=>{
  return 'body.'+id+'{'+tokens('canvas',p)+';--cover:'+w.cover+';--interior:'+w.interior+';--columns:'+w.columns+'}';
 }).join('\n');
}
