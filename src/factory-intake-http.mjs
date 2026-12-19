import {contentKey,categorySlots} from './factory-content.mjs';
import {commercialKey} from './factory-inventory.mjs';
import {renderIntake} from './factory-intake-view.mjs';
import {IntakeProblem} from './factory-intake.mjs';

const allowed=['csrf','stamp','action','key','value','origin','focus','source','rights','alt','confirm','name','count','guests','area','night','price','detail','terms'];
async function parse(req,csrf){
 const type=req.headers['content-type']??'';
 const format=type.split(';')[0].trim().toLowerCase(),multipart=format==='multipart/form-data';
 if(!multipart&&format!=='application/x-www-form-urlencoded')return {status:415};
 const limit=(multipart?2097152:0)+32768;
 const chunks=[];
 let size=0;
 for await(const chunk of req){
  size+=chunk.length;
  if(size>limit)return {status:413};
  chunks.push(chunk);
 }
 const body=Buffer.concat(chunks);
 const form=multipart?await new Response(body,{headers:{'Content-Type':type}}).formData():new URLSearchParams(body.toString('utf8'));
 const fields=Object.create(null);
 let file;
 for(const [k,v] of form){
  if(k==='photo'&&typeof v!=='string'&&!file){file=v;continue}
  if(!allowed.includes(k)||Object.hasOwn(fields,k)||typeof v!=='string'||v.length>4096)return {status:400};
  fields[k]=v;
 }
 if(fields.csrf!==csrf)return {status:403};
 if(file?.size>2097152)return {status:413};
 if(file?.size&&file.type!=='image/webp')return {status:415};
 return {fields,bytes:file?.size?Buffer.from(await file.arrayBuffer()):null};
}

export async function intakeRequest({req,res,parsed,session,origin,call,factoryProfiles,intake,actor,match,send,failure,shell,redirect}){
 const [,id,stamp,slot]=match;
 const post=req.method==='POST';
 if(!intake?.enabled(id))return failure(404,'Workspace unavailable.');
 if(req.method!=='GET'&&(!post||stamp))return failure(405,'Action unavailable.');
 if(post&&req.headers.origin!==origin)return failure(403,'Request not authorized.');
 try{
  let fields,bytes;
  if(post){
   let form;
   try{form=await parse(req,session.csrf)}catch{return failure(400,'Invalid form.')}
   if(form.status)return failure(form.status,form.status===413?'File too large. Use a WebP up to 2 MiB.':'Check your submission.');
   ({fields,bytes}=form);
  }
  // Check active access after receiving the upload, including slow multipart submissions.
  const projects=await call('hotel.projects');
  if(!Array.isArray(projects)||!projects.some(row=>row.id===id))return failure(403,'Project unavailable.');
  const property=await call('hotel.get',id),draft=await call('site.get',id);
  if(property?.id!==id||draft?.propertyId!==id)return failure(403,'Project unavailable.');
  const profile=await factoryProfiles?.inspect(property,draft);
  if(profile&&(profile.state!=='active'||profile.propertyId!==id))return failure(403,'Private profile unavailable.');
  if(stamp){
   const bytes=await intake.media(property,draft,profile,stamp,slot);
   if(!bytes)return send(404,'');
   res.writeHead(200,{'Content-Type':'image/webp','Cache-Control':'private, no-store','Cross-Origin-Resource-Policy':'same-origin'});
   return res.end(bytes);
  }
  const snapshot=await intake.inspect(property,draft,profile);
  const view=params=>shell('Prepare hotel profile',renderIntake({property,draft,profile,snapshot,csrf:session.csrf,versions:!!actor,...params}));
  if(!post)return send(200,view({key:parsed.searchParams.get('field')??'hero',saved:parsed.searchParams.get('updated')===String(snapshot.revision)&&snapshot.revision>0}));
  try{
   await intake.save(property,draft,profile,fields,bytes,actor?await actor():null);
   const removed=fields.action==='discard'&&commercialKey(fields.key);
   const orphan=fields.action==='discard'&&(contentKey(fields.key)||Object.hasOwn(categorySlots,fields.key));
   const target=orphan?'review':removed?(removed.kind==='room'?'room.0':'service.0.'+removed.lang):fields.key;
   return redirect(parsed.pathname+'?field='+encodeURIComponent(target)+'&updated='+(snapshot.revision+1));
  }catch(error){
   if(error instanceof IntakeProblem){
    return send(422,view({key:fields.key,error:error.message,entered:fields}));
   }
   return failure(409,'Reopen the latest proposal before saving.');
  }
 }catch(error){return failure(error instanceof IntakeProblem?400:403,'Profile workspace unavailable.')}
}
