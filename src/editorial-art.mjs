import {editionURL} from './private-collection/editions.mjs';
// Only approved fictional studies, independent of uploaded property media.
export function hotelStudy(collection,slot,priority=false){
 const src=editionURL(collection+'.webp');
 if(!src||!/^[a-zA-Z-]+$/.test(slot))return '';
 return `<figure class="royale-photo" data-media-key="${slot}"><img src="${src}" width="1000" height="750" alt="" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async"><figcaption>ATELVIAN · Concept study</figcaption></figure>`;
}
