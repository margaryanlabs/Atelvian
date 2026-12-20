// Print pending per-language grants only. Never issue access or approve terms.
import {prepareOfferReview} from '../src/factory-profiles.mjs';
const [,,slug,propertyId]=process.argv;
try{
 const pending=await prepareOfferReview(process.env.ATELVIAN_COLLECTION_DIR,slug,propertyId);
 process.stdout.write(JSON.stringify(pending,null,2)+'\n');
}catch{
 process.stderr.write('Check the private directory, active profile, property ID and explicit commercial prices.\n');
 process.exitCode=1;
}
