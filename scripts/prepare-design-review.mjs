// Emit a pending operator record only. Never overwrite an existing authorization.
import {prepareDesignReview} from '../src/factory-profiles.mjs';
try{
 const [slug,propertyId,collection]=process.argv.slice(2);
 const result=await prepareDesignReview(process.env.ATELVIAN_COLLECTION_DIR,slug,propertyId,collection);
 process.stdout.write(JSON.stringify(result,null,2)+'\n');
}catch{
 process.stderr.write('Cannot prepare design review. Check the private profile, review and target collection.\n');
 process.exitCode=1;
}
