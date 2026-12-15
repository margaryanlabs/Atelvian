// QR Model 2, version 3, error correction L, byte mode, mask 0.
// Deliberately bounded to short ASCII public destinations (53 bytes).
export function qrMatrix(value){
 if(typeof value!=='string'||! /^[\x20-\x7e]{1,53}$/.test(value))throw Error('QR requires 1–53 ASCII bytes');
 const bits=[],put=(n,k)=>{for(let i=k-1;i>=0;i--)bits.push((n>>>i)&1)};
 put(4,4);put(value.length,8);for(const c of value)put(c.charCodeAt(0),8);
 put(0,Math.min(4,440-bits.length));while(bits.length%8)bits.push(0);
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((n,b)=>n*2+b,0));
 for(let i=0;data.length<55;i++)data.push(i%2?17:236);
 const mul=(a,b)=>{let r=0;while(b){if(b&1)r^=a;b>>>=1;a<<=1;if(a&256)a^=285}return r};
 let gen=[1],root=1;for(let i=0;i<15;i++){const next=Array(gen.length+1).fill(0);gen.forEach((g,j)=>{next[j]^=g;next[j+1]^=mul(g,root)});gen=next;root=mul(root,2)}
 const rem=[...data,...Array(15).fill(0)];for(let i=0;i<data.length;i++){const factor=rem[i];for(let j=0;j<gen.length;j++)rem[i+j]^=mul(gen[j],factor)}
 const code=[...data,...rem.slice(55)],n=29,m=Array.from({length:n},()=>Array(n).fill(null));
 const set=(x,y,v)=>{if(x>=0&&y>=0&&x<n&&y<n)m[y][x]=v?1:0};
 for(const [cx,cy] of [[3,3],[25,3],[3,25]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy));set(cx+dx,cy+dy,d!==2&&d!==4)}
 for(let i=8;i<n-8;i++){set(i,6,i%2===0);set(6,i,i%2===0)}
 for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(22+dx,22+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);
 const fmt=0x77c4,fb=i=>(fmt>>>i)&1;
 for(let i=0;i<6;i++)set(8,i,fb(i));set(8,7,fb(6));set(8,8,fb(7));set(7,8,fb(8));for(let i=9;i<15;i++)set(14-i,8,fb(i));
 for(let i=0;i<8;i++)set(n-1-i,8,fb(i));for(let i=8;i<15;i++)set(8,n-15+i,fb(i));set(8,n-8,1);
 let pos=0;for(let right=n-1;right>=1;right-=2){if(right===6)right=5;const up=((right+1)&2)===0;for(let vert=0;vert<n;vert++){const y=up?n-1-vert:vert;for(let j=0;j<2;j++){const x=right-j;if(m[y][x]!==null)continue;const bit=pos<code.length*8?(code[pos>>>3]>>>(7-(pos&7)))&1:0;pos++;set(x,y,bit^((x+y)%2===0?1:0))}}}
 return m;
}
export function qrSvg(value){const m=qrMatrix(value);let path='';m.forEach((row,y)=>row.forEach((v,x)=>{if(v)path+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'}));return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 37 37" shape-rendering="crispEdges" role="img" aria-label="Public guest entry QR"><rect width="37" height="37" fill="#fff"/><path fill="#000" d="'+path+'"/></svg>'}
