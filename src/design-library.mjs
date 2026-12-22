// Stable IDs are persisted in the private SiteSpec. "editorial" is the
// original dynamic collection default, "split" pins the editorial treatment.
export const openings=Object.freeze({
 split:'Editorial split',reverse:'Image first',panorama:'Panorama',gallery:'Gallery',immersive:'Immersive',
 terrace:'Terrace',arch:'Archway',dusk:'After light',folio:'Folio',diptych:'Diptych',horizon:'Horizon',salon:'Salon'
});
export const navigation=Object.freeze({
 inline:'Inline',menu:'Menu',centered:'Centered',index:'Numbered index',rail:'Side directory',priority:'Key pages'
});
// Each edition pairs a room list with the corresponding G11 photo sequence.
export const roomEditions=Object.freeze({
 portraits:'Room portraits',atlas:'Travel atlas',salon:'Grand salon',
 catalogue:'Room catalogue',panorama:'Panorama album',notebook:'Field notebook'
});
export const editions=Object.freeze({classic:'Classic',journal:'Hotel Journal',...roomEditions});
export const needsEditionGrant=({selected,current})=>!!selected.edition&&selected.edition!==current.edition;
export const layoutNames=Object.freeze({editorial:'Collection default',...openings});
export const navigationNames=Object.freeze({auto:'Automatic',...navigation});
export const originalLayouts=Object.freeze(['editorial','immersive','gallery']);
export const pairedOpening=layout=>layout==='gallery'||layout==='diptych';
export const openingName=layout=>layout==='type-only'?'Text only':openings[layout==='editorial'?'split':layout];
export const known=(catalog,key)=>typeof key==='string'&&Object.hasOwn(catalog,key);
export function resolveNavigation(requested,pages,label){
 if(requested!==undefined&&!known(navigationNames,requested))throw Error('Invalid navigation');
 if(!requested||requested==='auto'||requested==='inline')
  return pages.length>5||pages.some(p=>label(p).length>25)?'menu':'inline';
 if(requested==='centered'&&(pages.length>8||pages.some(p=>label(p).length>32)))return 'menu';
 return requested;
}
