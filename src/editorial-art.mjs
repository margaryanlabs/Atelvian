import {editionURL} from './private-collection/editions.mjs';
// Only approved fictional studies, independent of uploaded property media.
export function hotelStudy(collection,slot,priority=false){
 const src=editionURL(collection+'.webp');
 if(!src||!/^[a-zA-Z-]+$/.test(slot))return '';
 return `<figure class="royale-photo" data-media-key="${slot}"><img src="${src}" width="756" height="500" alt="" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async"><figcaption>Editorial inspiration · ATELVIAN</figcaption></figure>`;
}
