// Reused from #28 signature-media.mjs at 16b02f0. Header inspection only.
export function webpSize(b){
 if(b.length<30||b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WEBP'||b.readUInt32LE(4)+8!==b.length)return null;
 const tag=b.toString('ascii',12,16),len=b.readUInt32LE(16);
 if(len>b.length-20)return null;
 if(tag==='VP8X'&&len>=10&&!(b[20]&2))return [1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)];
 if(tag==='VP8L'&&len>=5&&b[20]===47){const v=b.readUInt32LE(21);return [(v&16383)+1,((v>>>14)&16383)+1]}
 if(tag==='VP8 '&&len>=10&&b[23]===157&&b[24]===1&&b[25]===42)return [b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];
 return null;
}
