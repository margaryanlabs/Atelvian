// Explicitly injected application only. No public login/issuance endpoint.
export async function handleInternalAPI(req,res,application){
 const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
 if(!application)return send(404,{error:'not_found'});
 if(req.method!=='POST')return send(405,{error:'method_not_allowed'});
 if(req.headers.origin||req.headers['sec-fetch-site']==='cross-site')return send(403,{error:'forbidden'});
 const match=/^Bearer ([A-Za-z0-9_-]{32,128})$/.exec(req.headers.authorization??'');if(!match)return send(401,{error:'unauthorized'});
 if((req.headers['content-type']??'').split(';')[0].trim()!=='application/json')return send(415,{error:'unsupported_media_type'});
 let size=0;const chunks=[];
 try{
  for await(const chunk of req){size+=chunk.length;if(size>16384){send(413,{error:'payload_too_large'});return}chunks.push(chunk)}
  const payload=JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if(!payload||typeof payload!=='object'||Array.isArray(payload))return send(400,{error:'invalid_request'});
  const result=await application.execute(match[1],payload);return send(200,{result});
 }catch(e){return send(e.message==='Access denied'?403:400,{error:'request_rejected'})}
}
