import {mkdir, copyFile, unlink} from 'node:fs/promises';
import {join,isAbsolute} from 'node:path';
import {access,issue,receipt,validSlug} from '../src/private-collection/hotels.mjs';

const root=process.env.ATELVIAN_COLLECTION_DIR;
const [, , action,slug] = process.argv;
if (!root || !isAbsolute(root) || !slug || !validSlug(slug) ||
    !['init','issue','revoke','status'].includes(action)) {
  throw Error('Set ATELVIAN_COLLECTION_DIR to an absolute private directory. Usage: node scripts/private-collection.mjs init|issue|status|revoke SLUG');
}
const directory=join(root,slug);
if(action==='init') {
  await mkdir(root,{recursive:true,mode:0o700});
  await mkdir(directory,{mode:0o700});
  await copyFile(new URL('../src/private-collection/preview.json',import.meta.url),join(directory,'profile.json'));
} else if(action==='issue') {
  if(!process.stdout.isTTY) throw Error('Use an interactive terminal to display the one-time secret');
  console.log(`/private-collection/${slug}#key=${await issue(directory)}`);
} else if(action==='revoke') {
  await unlink(join(directory,'access.json'));
} else {
  const pass=await access(directory,Date.now());
  console.log(pass ? {expires:new Date(pass.expires),response:await receipt(pass)??'pending'} : 'closed');
}
