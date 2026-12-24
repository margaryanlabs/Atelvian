// Only the public landing document opts into this exact executable.
// Never derive a file path, a CSP source or a script body from request data.
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
const at=name=>new URL('../public/signature/'+name,import.meta.url);
const runtime=Buffer.concat([await readFile(at('runtime.js')),Buffer.from('\nmountSignature(document);\n')]);
const integrity='sha384-'+createHash('sha384').update(runtime).digest('base64');
const films=['linen','threshold','loggia','stay','horizon'];
const assets=new Map([
 ['/signature/runtime.js',['text/javascript; charset=utf-8',runtime]],
 ['/signature/flagship.css',['text/css; charset=utf-8',await readFile(at('flagship.css'))]],
 ...films.map(k=>['/signature/'+k+'.mp4',['video/mp4',at(k+'.mp4')]]),
 ...[...films,'blue-hour','suite','terrace'].map(k=>['/signature/'+k+'.webp',['image/webp',at(k+'.webp')]])
]);

export function flagshipDocument(res,html){
 const policy=res.getHeader('Content-Security-Policy');
 res.setHeader('Content-Security-Policy',policy+"; script-src '"+integrity+"'; script-src-attr 'none'; worker-src 'none'; media-src 'self'");
 return html.replace('</head>',`<link rel="stylesheet" href="/signature/flagship.css"><script type="module" src="/signature/runtime.js" integrity="${integrity}"></script></head>`);
}

export async function serveFlagshipAsset(req,res){
 const asset=assets.get(req.url);
 if(!asset||!['GET','HEAD'].includes(req.method))return false;
 const [type,source]=asset;
 const bytes=Buffer.isBuffer(source)?source:await readFile(source);
 res.setHeader('Content-Type',type);
 res.setHeader('Cross-Origin-Resource-Policy','same-origin');
 res.setHeader('Cache-Control','private, max-age=0, must-revalidate');
 let start=0,end=bytes.length-1;
 if(type==='video/mp4'){
  res.setHeader('Accept-Ranges','bytes');
  const range=req.headers.range;
  if(range&&req.method==='GET'){
   const match=/^bytes=(\d{0,12})-(\d{0,12})$/.exec(range);
   if(match?.[1]){
    start=Number(match[1]);
    if(match[2])end=Math.min(end,Number(match[2]));
   }else if(match?.[2])start=Math.max(0,bytes.length-Number(match[2]));
   else start=bytes.length;
   if(start>end){
    res.writeHead(416,{'Content-Range':'bytes */'+bytes.length});
    res.end();
    return true;
   }
   res.statusCode=206;
   res.setHeader('Content-Range',`bytes ${start}-${end}/${bytes.length}`);
  }
 }
 res.setHeader('Content-Length',end-start+1);
 res.end(req.method==='HEAD'?undefined:bytes.subarray(start,end+1));
 return true;
}
