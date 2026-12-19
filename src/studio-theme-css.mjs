// CSP-safe, same-origin stylesheet rules built exclusively from authored design profiles.
// No query/request values can reach CSS. Keep the existing style-src 'self' policy.
import {collections} from './collections.mjs';
import {designProfile} from './design-engine.mjs';
import {worldComposition} from './renaissance-worlds.mjs';

const roles=['paper','ink','primary','accent'];
const luminance=hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0);
export const paletteContrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
export const primaryForeground=p=>paletteContrast(p.paper,p.primary)>=4.5?p.paper:paletteContrast('#ffffff',p.primary)>=4.5?'#ffffff':'#101412';
const tokens=(prefix,p)=>roles.map(k=>'--mj-'+prefix+'-'+k+':'+p[k]).join(';')+';--mj-'+prefix+'-on-primary:'+primaryForeground(p);
export function studioThemeCSS(){
 return collections.map(({id})=>{
  const p=designProfile(id),w=worldComposition(id);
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
 return collections.map(({id})=>{
  const w=worldComposition(id);
  return 'body.'+id+'{'+tokens('canvas',designProfile(id))+';--cover:'+w.cover+';--interior:'+w.interior+';--columns:'+w.columns+'}';
 }).join('\n');
}
