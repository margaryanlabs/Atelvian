// Localized property copy has its own review scope. Do not infer permission
// from a room rate, service menu, website description or discovery answer.
export const terms=Object.freeze({included:'Included',extra:'Extra charge',request:'Ask the hotel'});
export const contentLocales=['en','ru'];
export const categorySlots=Object.freeze(Object.fromEntries(Array.from({length:40},(_,i)=>['category-'+i,'Room photo '+(i+1)])));
export function contentKey(key){
 if(typeof key!=='string')return null;
 const match=/^(story|(?:roomcopy|amenity)\.(?:[0-9]|[1-3][0-9]))\.(en|ru)$/.exec(key);
 if(!match)return null;
 const [kind,i]=match[1].split('.');
 return {kind,index:i===undefined?null:Number(i),lang:match[2],group:match[1]};
}
const categoryIndex=key=>key.startsWith('category-')?Number(key.slice(9)):contentKey(key)?.index;
export function categoryName(key,model){
 const i=categoryIndex(key);
 return model.rooms.find(r=>r.index===i)?.value.name;
}
export function contentRows(profile,model,facts){
 const approved=Object.fromEntries(Object.entries(profile?.content??{}).filter(([k,v])=>
  contentKey(k)&&(contentKey(k).kind!=='roomcopy'||v.category===categoryName(k,model))));
 const proposed=Object.fromEntries(Object.entries(facts).filter(([key])=>contentKey(key)));
 const effective={...approved,...proposed};
 const indexes=new Set(Object.keys(effective).map(contentKey).filter(x=>x.kind==='amenity').map(x=>x.index));
 for(let i=0;i<40;i++)if(!indexes.has(i)){indexes.add(i);break}
 return {approved,proposed,effective,amenitySlots:[...indexes].sort((a,b)=>a-b)};
}
export function contentIssues(property,profile,model,snapshot){
 const {proposed,effective}=contentRows(profile,model,snapshot.facts);
 const required=profile?.languages??[property.dna.locale];
 const issues=[];
 for(const group of new Set(Object.keys(proposed).map(k=>contentKey(k).group))){
  const title=group==='story'?'Hotel story':(group.startsWith('roomcopy')?'Room description ':'Amenity ')+(Number(group.split('.')[1])+1);
  for(const lang of required)if(!effective[group+'.'+lang])issues.push(title+' needs '+lang.toUpperCase()+' copy.');
  if(group.startsWith('amenity')){
   const values=contentLocales.map(lang=>effective[group+'.'+lang]).filter(Boolean);
   if(new Set(values.map(v=>v.terms)).size!==1)issues.push(title+' needs matching terms in both languages.');
  }
 }
 const names=new Set();
 for(const [key,row] of Object.entries(proposed)){
  const item=contentKey(key);
  if(item.kind==='amenity'){
   const name=item.lang+':'+row.name.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
   if(names.has(name))issues.push('Use a distinct amenity name for each entry in '+item.lang.toUpperCase()+'.');
   names.add(name);
  }
 }
 for(const [key,row] of Object.entries({...proposed,...snapshot.photos})){
  if(!Object.hasOwn(categorySlots,key)&&contentKey(key)?.kind!=='roomcopy')continue;
  if(!row.category||row.category!==categoryName(key,model))issues.push('Recheck or discard the material for '+row.category+' before handoff.');
 }
 return issues;
}
export function projectContent(profile,model,facts){
 const {effective,proposed}=contentRows(profile,model,facts);
 const result={};
 for(const [key,row] of Object.entries(effective)){
  const {kind}=contentKey(key);
  result[key]={value:row.value,source:row.source,changed:Object.hasOwn(proposed,key),approved:false,
   ...(kind==='amenity'?{name:row.name,terms:row.terms}:{}),...(kind==='roomcopy'?{category:row.category}:{})};
 }
 return Object.keys(result).length?{content:result}:{};
}
export function contentTitle(key,row){
 const {kind,lang}=contentKey(key);
 return (kind==='amenity'?row.name:kind==='story'?'Hotel story':row.category)+' · '+lang.toUpperCase();
}
const russianTerms={included:'Включено в проживание',extra:'За дополнительную плату',request:'Уточните в отеле'};
export const contentText=(row,lang)=>row.terms?(lang==='ru'?russianTerms:terms)[row.terms]+' · '+row.value:row.value;
