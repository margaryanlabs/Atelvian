import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {brotliCompress,gzip,constants} from 'node:zlib';
import {promisify} from 'node:util';

const br=promisify(brotliCompress),gz=promisify(gzip);
const mutable=new Set(['collection.css','renaissance.css','collection.js']);
const sha=body=>createHash('sha256').update(body).digest('hex');
export function preferredEncoding(header=''){
 const qualities=new Map();
 for(const part of String(header).toLowerCase().split(',')){
   const [name,...params]=part.trim().split(';');
   if(!name)continue;
   const q=params.find(p=>p.trim().startsWith('q='));
   const value=q?Number(q.trim().slice(2)):1;
   qualities.set(name,Number.isFinite(value)&&value>=0&&value<=1?value:0);
 }
 const quality=name=>qualities.get(name)??qualities.get('*')??0;
 const identity=qualities.get('identity')??(qualities.get('*')===0?0:1);
 const choices=[['br',quality('br')],['gzip',quality('gzip')],['identity',identity]].filter(([,q])=>q>0);
 return choices.sort((a,b)=>b[1]-a[1])[0]?.[0]??null;
}
// Only three explicitly allowlisted public release files are retained in memory.
// No private HTML, profile, media, receipt or session-specific response enters this cache.
export function createAssetDelivery(directory,read=readFile){
 const cache=new Map();
 async function load(name){
   if(!mutable.has(name))throw Error('Unknown release asset');
   if(!cache.has(name)){
     const pending=(async()=>{
       const raw=await read(new URL(name,directory));
       const version=sha(raw).slice(0,16);
       return {version,raw,variants:new Map()};
     })();
     cache.set(name,pending);
     pending.catch(()=>cache.delete(name));
   }
   return cache.get(name);
 }
 async function variant(asset,encoding){
   if(encoding==='identity')return asset.raw;
   if(!asset.variants.has(encoding)){
     const pending=encoding==='br'?br(asset.raw,{params:{[constants.BROTLI_PARAM_QUALITY]:5}}):gz(asset.raw,{level:6});
     asset.variants.set(encoding,pending);
     pending.catch(()=>asset.variants.delete(encoding));
   }
   return asset.variants.get(encoding);
 }
 return async function releaseAsset(req,res,name,query){
   const encoding=preferredEncoding(req.headers['accept-encoding']);
   res.setHeader('Vary','Accept-Encoding');
   if(!encoding){res.writeHead(406);res.end();return}
   const asset=await load(name);
   const etag='"'+asset.version+'-'+encoding+'"';
   res.setHeader('ETag',etag);
   res.setHeader('Cache-Control',query.get('v')===asset.version?'public, max-age=31536000, immutable':'public, no-cache');
   res.setHeader('Content-Type',name.endsWith('.js')?'text/javascript; charset=utf-8':'text/css; charset=utf-8');
   if(encoding!=='identity')res.setHeader('Content-Encoding',encoding);
   if(String(req.headers['if-none-match']??'').split(',').some(v=>v.trim()==='*'||v.trim().replace(/^W\//,'')===etag)){
     res.writeHead(304);res.end();return;
   }
   const body=await variant(asset,encoding);
   res.setHeader('Content-Length',body.length);
   res.writeHead(200);res.end(body);
 };
}

// Called only after the public asset/media allowlists have accepted the path.
// Never use this for private hotel files or session-specific responses.
export function sendPublicFile(req,res,body,type){
 const etag='"'+sha(body)+'"';
 res.setHeader('Cache-Control','public, max-age=3600');
 res.setHeader('ETag',etag);
 res.setHeader('Content-Type',type);
 if(String(req.headers['if-none-match']??'').split(',').some(v=>v.trim()==='*'||v.trim().replace(/^W\//,'')===etag)){
   res.writeHead(304);res.end();return;
 }
 res.setHeader('Content-Length',body.length);
 res.writeHead(200);res.end(body);
}
