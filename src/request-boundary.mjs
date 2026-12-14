// Final HTTP safety boundary. A failed render must not terminate the Node process.
// No exception messages, request body, credentials, or customer data in the response.
export function protectRequest(handler){
 if(typeof handler!=='function')throw new TypeError('Request handler required');
 return async (req,res)=>{
  try{await handler(req,res)}catch{
   if(res.destroyed||res.writableEnded)return;
   if(res.headersSent){res.destroy();return}
   res.writeHead(500,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'});
   res.end('This experience is temporarily unavailable.');
  }
 };
}
