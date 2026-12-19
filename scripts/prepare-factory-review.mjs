// Print a pending review to stdout. No file overwrite, grant or automatic approval.
import {prepareReview} from '../src/factory-profiles.mjs';
const [, ,slug,propertyId]=process.argv;
try{
 const result=await prepareReview(process.env.ATELVIAN_COLLECTION_DIR,slug,propertyId);
 process.stdout.write(JSON.stringify(result,null,2)+'\n');
}catch{
 process.stderr.write('Cannot prepare review. Check the private directory, slug, profile and property ID.\n');
 process.exitCode=1;
}
