export const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const link=(url,label)=>`<a class="destination" href="${e(url)}">${e(label)}<span class="arrow" aria-hidden="true"></span></a>`;
export const list=items=>`<dl>${items.map(([k,v])=>`<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join('')}</dl>`;
export const hidden=(name,value)=>`<input type="hidden" name="${name}" value="${e(value)}">`;
export const percent=n=>n==null?'Unavailable':(n*100).toFixed(2)+'%';
const twoPlaces=new Intl.NumberFormat('en',{useGrouping:false,minimumFractionDigits:2,maximumFractionDigits:2});
// Normalize floating point noise at half-cent boundaries for presentation only.
export const shownAmount=n=>{
 const value=Math.abs(n)<1e12?Number(n.toPrecision(15)):n;
 return twoPlaces.format(Math.abs(value)<.005?0:value);
};
export const major=(amount,currency)=>amount==null?'Unavailable':currency+' '+shownAmount(amount);
