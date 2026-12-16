// Shared fictional service catalog for isolated guest and staff replays.
export const sampleServices=Object.freeze([
 {key:'breakfast',name:'Breakfast for two',category:'dining',unitPrice:4500},
 {key:'transfer',name:'Airport transfer',category:'transfer',unitPrice:6500},
 {key:'late_checkout',name:'Late checkout request',category:'late_checkout',unitPrice:3500}
].map(Object.freeze));
