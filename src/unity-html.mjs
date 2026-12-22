export const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isId=x=>typeof x==='string'&&uuid.test(x);
export const hidden=(k,v)=>'<input type="hidden" name="'+e(k)+'" value="'+e(v)+'">';
export const form=(path,csrf,action,fields,label,extra='')=>'<form method="post" action="'+e(path)+'">'+hidden('csrf',csrf)+hidden('action',action)+Object.entries(fields).map(([k,v])=>hidden(k,v)).join('')+extra+'<button type="submit" class="ga-button">'+e(label)+(path==='/stay'?' →':'')+'</button></form>';
export const link=(u,t)=>'<a class="ga-link" href="'+e(u)+'">'+e(t)+' →</a>';
export const page=(title,body,guest=false)=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+e(title)+'</title>'+(guest?'<link rel="manifest" href="/stay.webmanifest"><meta name="theme-color" content="#142e29">':'')+'<link rel="stylesheet" href="/styles.css"></head><body class="grand-arrival unity-workspace" data-space="'+(guest?'guest':'team')+'"><header class="unity-header"><strong>'+ (guest?'YOUR GUEST EXPERIENCE':'ATELVIAN · HOTEL COMMAND')+'</strong>'+(guest?'':link('/team','Your team'))+'</header><main><section class="unity-shell">'+body+'</section></main><footer>Powered by ATELVIAN · Private workspace</footer></body></html>';
export const version=v=>{if(typeof v!=='string'||! /^[1-9]\d{0,9}$/.test(v)||Number(v)>2147483647)throw Error('Invalid version');return Number(v)};
export const ref=id=>id.slice(0,8).toUpperCase();
