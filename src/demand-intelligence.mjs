import villa from './private-collection/preview.json' with {type:'json'};
import {discoveryStory} from './discovery-story.mjs';

const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Original Lake Como illustration. The commercial page cannot request
// assets from the separate Private Collection host.
function lakeside(){
 const trees=[[60,266,1.1],[101,288,.86],[141,308,.65],[433,234,1.34],[483,275,.94],[515,213,1.52],[550,274,1.04],[585,245,1.27]];
 const windows=[195,231,267,321,357,393];
 return `<svg class="av-lake" viewBox="0 0 620 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
   <linearGradient id="av-dusk" x2="0" y2="1"><stop stop-color="#9caeac"/><stop offset=".57" stop-color="#ffdbad"/><stop offset="1" stop-color="#f0b583"/></linearGradient>
   <linearGradient id="av-water" x2=".3" y2="1"><stop stop-color="#b7b99f"/><stop offset=".44" stop-color="#486e69"/><stop offset="1" stop-color="#1d3937"/></linearGradient>
   <linearGradient id="av-plaster"><stop stop-color="#c58d60"/><stop offset="1" stop-color="#f6d299"/></linearGradient>
   <path id="av-cypress" d="M-2 120V93Q-16 91 -10 52L-6 22 0 0Q6 12 11 56T2 93V120Z"/>
   <g id="av-villa">
    <path d="M155 360V224H411V360Z" fill="url(#av-plaster)"/>
    <path d="M411 224L448 246V360H411Z" fill="#775942"/>
    <path d="M145 225L181 194H400L454 246 411 225Z" fill="#835141"/>
    <path d="M155 225H411V232H155Z M155 283H411V287H155Z" fill="#9c704b"/>
    ${windows.map(x=>`<path d="M${x} 241h12v28h-12z M${x-2} 340v-29a8 8 0 1 1 16 0v29z" fill="#414134"/><path stroke="#e5bc82" stroke-width="1.6" d="M${x+6} 241v28m0 32v39m-8-26h16"/>`).join('')}
    <path d="M277 359V208L299 190 322 208V359Z" fill="#f5d099"/>
    <path d="M273 210L299 186 326 210Z" fill="#8a5740"/>
    <path d="M289 352V308a10 10 0 1 1 20 0V352M292 269V235h14v34" fill="#594833"/>
    <path d="M276 273h47v7h-47zM275 352h50v6h-50z" fill="#fff0ce"/>
   </g>
  </defs>
  <path fill="url(#av-dusk)" d="M0 0h620v385H0z"/>
  <circle cx="181" cy="143" r="45" fill="#ffedc5"/>
  <path fill="#a19e8e" d="M0 190L61 206 137 169 172 201 252 171 298 192 389 120 417 133 447 116 485 147 620 77V363H0Z"/>
  <path fill="#797f72" d="M0 187L102 241 191 229 241 265 317 237 404 203 471 153 532 167 620 112V365H0Z"/>
  <path fill="#505e51" d="M0 267L67 271 177 312 339 266 458 257 554 204 620 145V365H0Z"/>
  <path fill="url(#av-water)" d="M0 362H620V640H0Z"/>
  <use href="#av-villa"/>
  <g class="av-bearing" fill="none" stroke="#fff5cc">
   <path d="M-30 334Q65 61 300 258T660 108" stroke-width="2.5" pathLength="1"/>
   <circle cx="300" cy="258" r="58" stroke-dasharray="2 6" stroke-width="3"/>
   <circle cx="300" cy="258" r="43" stroke-width="1.6"/>
   <path d="M300 187v41m0 61v40m-72-71h41m62 0h41" stroke-width="2"/>
  </g>
  <g fill="#293f33">${trees.map(([x,y,s])=>`<use href="#av-cypress" transform="translate(${x} ${y}) scale(${s})"/>`).join('')}</g>
  <path fill="#293f33" d="M77 361q22-34 95-17t110-3v19h36v-15q50 9 93-2t80-13l129-35v86Z"/>
  <path fill="#ae9674" d="M100 361h520v16z"/>
  <g opacity=".17" transform="translate(0 732) scale(1 -1)"><use href="#av-villa"/></g>
  <g fill="none" stroke="#ffdfae" stroke-width="1.4">${Array.from({length:48},(_,i)=>`<path opacity=".${i%5+1}" d="M${i*139%610} ${368+i*73%264}h${i*29%87+8}"/>`).join('')}</g>
  <path fill="#29332d" d="M620 496L382 445H338L620 550ZM359 423h6v41h-6zM423 436h7v48h-7zM532 456h9v70h-9z"/>
  <path stroke="#c1a57c" fill="none" d="M338 445H382L620 496M338 445L620 541"/>
 </svg>`;
}

export function renderDemandIntelligence(){
 const {frames}=discoveryStory(en=>en),{discovery:d,rooms,brand}=villa;
 const copy=[
  [d.query.en,d.title.en,d.description.en],
  ['AI summary',d.answer.en,'Illustrative source · '+d.source.en],
  ['A guest asks',d.query.en,d.answer.en],
  ['Reading the sources',d.source.en,d.answer.en+' See the room guide for '+rooms[0].name+'.'],
  ['Local discovery',villa.city+' · '+villa.location.en,'The lakeside location, a private jetty and a direct route to the hotel website.'],
  [villa.name,brand.headline.en,brand.story.en],
  ['Direct request',rooms[0].name,rooms[0].description.en+' The guest can request dates directly. No live availability or payment.']
 ];
 const names=frames.slice(0,4).map(([name])=>name).concat(['Maps','Website','Request']);
 const choices=frames.map(([name],i)=>`<label><input type="radio" name="av-film" id="av-frame-${i}" aria-label="${escape(name)}"${i===0?' checked':''}><span><small>0${i+1}</small>${names[i]}</span></label>`).join('');
 // Seven line engravings follow the original simulation clock.
 const marks=[
  'M11 17a10 10 0 1 0 20 0a10 10 0 1 0-20 0M28 24l8 8M48 13h69m-69 10h44',
  'M9 21Q23 19 24 4Q26 19 39 21Q26 22 24 36Q23 22 9 21M46 5v12m-6-6h12M62 13h56m-56 11h40',
  'M8 7h66v20H29l-12 8v-8H8zM17 16h41M84 17h33v17H93l-7 4v-4h-2z',
  'M15 3h28v32H15zM21 12h16m-16 7h12M51 31h24m-6-6 6 6-6 6M83 3h28v32H83zM89 12h15m-15 7h11',
  'M10 30Q32 3 59 23T115 8M75 18a10 10 0 1 0-20 0q0 6 10 16q10-10 10-16M62 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  'M23 4h78v32H23zM23 12h78M32 8h5M46 36V25a8 8 0 0 1 16 0V36M72 22h18m-18 6h13',
  'M5 29L95 5 74 36 52 25 95 5 37 21 5 29M52 25l-3 11 12-8'
 ];
 const interactions=[
  ['Google Search','Show hotel details',d.description.en,'View the hotel website',5],
  ['AI Overview','Check the source',d.source.en,'Inspect the source page',5],
  ['ChatGPT','Which room should I ask about?',rooms[0].description.en,'Ask about dates',6],
  ['Perplexity','Read source 01',d.source.en,'Explore local context',4],
  ['Maps','Explore this location',villa.location.en,'Open the property',5],
  [villa.name,'Compare this room',rooms[0].description.en,'Request a stay',6],
  ['Direct enquiry','What happens next?','The hotel would review the dates and reply. No enquiry has been sent.','Repeat the search',0]
 ];
 const detail=([label,summary,text,next,index],i)=>`<header>${escape(label)}<span>Simulation</span></header>
  ${i===4?'<svg class="fp-map" aria-label="Illustrative shoreline" role="img" viewBox="0 0 300 80"><path fill="#afced5" d="M0 32Q78 98 154 42T300 46V80H0Z"/><path fill="none" stroke="#fff" stroke-width="5" d="M0 16Q80 84 150 28T300 31M64 0L90 46M179 0l30 43"/><path fill="#a43729" d="M110 53q-24-32 0-32t0 32"/><circle cx="110" cy="33" r="4" fill="white"/></svg>':''}
  <details><summary>${summary}</summary><p>${escape(text)}</p></details>
  <button type="button" data-channel="${index}">${next}</button>`;
 const scenes=frames.map(([name],i)=>`<article class="av-shot">
   <div class="fp-interface">${detail(interactions[i],i)}</div>
   <svg class="av-signature-stroke" viewBox="0 0 124 40" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.5" d="${marks[i]}" pathLength="1"/></svg>
   <small>0${i+1} / 07 &nbsp; · &nbsp; ${escape(name)}</small>
   <p>${escape(copy[i][0])}</p><h3>${escape(copy[i][1])}</h3><p>${escape(copy[i][2])}</p>
  </article>`).join('');
 // Two equivalent animation names let Replay restart immediately, even
 // while paused. Native radios keep the manual and timed modes exclusive.
 const control=(id,label)=>`<label class="av-${id}"><input type="radio" name="av-film" id="av-${id}" aria-label="${label}"><span>${label}</span></label>`;
 return `<div class="fp-light" data-film="horizon"><h3>Don’t just exist.<br>Be discovered.</h3></div>
 <div class="sc-search"><small>AURORA / SEO &nbsp; + &nbsp; HORIZON / GEO</small>
  <p>People no longer just search.</p><em>Search.</em> <em>Ask.</em> <em>Discover.</em></div>
 <fieldset class="av-film">
  <legend>Villa Aurelia · Discovery simulation</legend>
  <div class="av-channels">${choices}</div>
  <div class="av-transport">
   <span>Simulation · Not live search</span>
   <div>${control('run','Play')}${control('pause','Pause')}${control('resume','Resume')}${control('repeat','Replay')}${control('hold','Pause')}${control('continue','Resume')}${control('restart','Replay')}</div>
  </div>
  <div class="av-screen">
   <div class="av-story">${scenes}</div>
   <div class="av-print-lake">${lakeside()}<div><strong>${escape(villa.name)}</strong><small>${escape(villa.location.en)} · Fictional hotel</small></div></div>
  </div>
 </fieldset>
 <dl class="av-readiness">
  <div><dt>SEO</dt><dd>Search engines use clear page titles and room descriptions to understand your hotel.</dd></div>
  <div><dt>GEO</dt><dd>Generative engines can draw on your published facts when answering a guest’s question.</dd></div>
  <div><dt>Local discovery</dt><dd>A consistent address helps travellers connect a place on the map to your own website.</dd></div>
 </dl>
 <p class="av-limits">Illustrative journey only. No live searches, rankings, AI citations or endorsements.</p>`;
}
