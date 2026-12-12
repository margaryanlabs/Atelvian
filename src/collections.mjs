// Initial reference styles, not owner-accepted production collections.
export const collections=Object.freeze([
 {id:'signature',name:'Signature',slug:'ivory-house',hotel:'Ivory House',city:'Tbilisi',tagline:'A quieter way to arrive.',description:'Intimate spaces, editorial restraint and warm natural materials.'},
 {id:'metropolitan',name:'Metropolitan',slug:'metro-residence',hotel:'Metro Residence',city:'Yerevan',tagline:'A different rhythm of the city.',description:'Bold geometry, urban rhythm and crisp typography.'},
 {id:'heritage',name:'Heritage',slug:'heritage-court',hotel:'Heritage Court',city:'Tbilisi',tagline:'History, quietly renewed.',description:'Symmetry, classical proportions and a sense of history.'},
 {id:'mediterranean',name:'Mediterranean',slug:'casa-luce',hotel:'Casa Luce',city:'Fictional coastal concept',tagline:'Days filled with light.',description:'Open courtyards, terracotta and generous sunlit space.'},
 {id:'alpine',name:'Alpine',slug:'north-ridge',hotel:'North Ridge',city:'Fictional mountain concept',tagline:'Closer to the quiet.',description:'Grounded silhouettes, timber tones and mountain atmosphere.'},
 {id:'nordic',name:'Nordic',slug:'forma-house',hotel:'Forma House',city:'Fictional city concept',tagline:'Less, but considered.',description:'Precise grids, calm neutrals and functional simplicity.'}
].map(Object.freeze));
export const collectionIds=Object.freeze(collections.map(c=>c.id));
