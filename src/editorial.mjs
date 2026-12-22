// Served as part of the existing stylesheets, including isolated hotel routes.
// No additional client JavaScript, font origins or CSP changes.
import {readFile} from 'node:fs/promises';
export const designSheet = name => readFile(new URL('../public/'+name+'.css',import.meta.url),'utf8');
export const foundation = await designSheet('editorial');
export function portico(){
 return '<svg class="atl-portico" aria-hidden="true" width="36" height="42" viewBox="0 0 36 42" fill="none" stroke="currentColor" stroke-width="1.25"><path d="M2 38V18a16 16 0 1 1 32 0v20M6 38V18a12 12 0 0 1 24 0v20M0 38h36M8 38l10-25 10 25M12 29h12"/><path d="M18 13l9 25" stroke-width="3"/></svg>';
}
