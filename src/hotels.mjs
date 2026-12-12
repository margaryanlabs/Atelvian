import {collections,collectionIds} from './collections.mjs';
// Synthetic public fixture data only. No private guest records.
export const hotels = Object.freeze([
  Object.freeze({id:'demo-ivory',slug:'ivory-house',name:'Ivory House',city:'Tbilisi',style:'signature',tagline:'A quieter way to arrive.',rooms:Object.freeze([{name:'Courtyard Room',description:'A calm retreat inspired by warm stone and natural textures.'},{name:'Signature Suite',description:'Generous space for slow mornings.'}])}),
  Object.freeze({id:'demo-metro',slug:'metro-residence',name:'Metro Residence',city:'Yerevan',style:'metropolitan',tagline:'A different rhythm of the city.',rooms:Object.freeze([{name:'City Studio',description:'A contemporary space for urban stays.'}])})
,
  Object.freeze({id:'demo-heritage',slug:'heritage-court',name:'Heritage Court',city:'Tbilisi',style:'heritage',tagline:'History, quietly renewed.',rooms:Object.freeze([{name:'Heritage Room',description:'A fictional design concept inspired by classical architecture.'}])}),
  ...collections.slice(3).map(c=>Object.freeze({id:'demo-'+c.id,slug:c.slug,name:c.hotel,city:c.city,style:c.id,tagline:c.tagline,rooms:Object.freeze([{name:'Concept room',description:c.description}])}))
]);
export function findPublicHotel(slug) {
  return hotels.find(h=>h.slug===slug) ?? null;
}
export function validateSiteSpec(h) {
  if (!h || typeof h !== 'object') throw new TypeError('SiteSpec required');
  for (const field of ['id','slug','name','city','tagline']) if (typeof h[field]!=='string' || !h[field].trim()) throw new TypeError('Invalid '+field);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(h.slug)) throw new TypeError('Invalid slug');
  if (!collectionIds.includes(h.style)) throw new TypeError('Unknown collection');
  if (!Array.isArray(h.rooms) || h.rooms.some(r=>!r || typeof r.name!=='string' || !r.name.trim() || typeof r.description!=='string')) throw new TypeError('Invalid room list');
  return h;
}
