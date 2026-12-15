// Non-sensitive design preference only. Never an authorization grant or arbitrary redirect.
import {collectionIds} from './collections.mjs';
export function selectedCollection(value){return typeof value==='string'&&collectionIds.includes(value)?value:null}
export function collectionFromQuery(params){const values=params.getAll('collection');return values.length===1?selectedCollection(values[0]):null}
export function collectionPath(path,value){
 if(!['/welcome','/account/login','/account/register','/studio'].includes(path))throw Error('Unsupported continuation');
 const c=selectedCollection(value);return path+(c?'?collection='+encodeURIComponent(c):'');
}
