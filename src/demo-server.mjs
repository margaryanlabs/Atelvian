import {createServer} from './server.mjs';
import {createImperialHandler} from './imperial.mjs';
const port=Number(process.env.PORT??3000);
// Explicit local-only runner. Never bind this role-switching simulation publicly.
createServer({imperial:createImperialHandler()}).listen(port,'127.0.0.1',()=>console.log('ATELVIAN local lab: http://127.0.0.1:'+port+'/imperial'));
