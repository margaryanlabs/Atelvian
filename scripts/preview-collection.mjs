// Local review of the fictional collection only. Never load private profiles.
import {createServer} from 'node:http';
import {createCollection} from '../src/private-collection/http.mjs';

const collection=createCollection({root:''});
createServer(async(req,res)=>{
  if(req.url==='/')return res.writeHead(302,{Location:'/private-collection/preview'}).end();
  if(!req.url.startsWith('/private-collection/'))return res.writeHead(404).end();
  try{
    await collection(req,res);
  }catch(error){
    console.error(error.name);
    if(!res.headersSent)res.writeHead(500);
    res.end();
  }
}).listen(Number(process.argv[2]||3000),process.argv[3]||'127.0.0.1');
