import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {composeTour} from './cinematic.mjs';
import {profilePicture} from './factory-profile-view.mjs';
import {e,link} from './factory-revenue-format.mjs';

export const cinemaCSS=await readFile(new URL('../public/cinema.css',import.meta.url));
export const cinemaPlayer=await readFile(new URL('../public/cinema.js',import.meta.url));
const integrity='sha256-'+createHash('sha256').update(cinemaPlayer).digest('base64');
export const cinemaPolicy=`default-src 'none'; script-src '${integrity}'; style-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`;
const number=n=>String(n).padStart(2,'0');
const icon=path=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="${path}"/></svg>`;

function scene(frame,profile){
 const {key,lang,layout,slots,title,copy,kicker,href,action}=frame;
 const cover=slots.map(slot=>profilePicture(profile,slot,{lazy:key!=='website'})).join('');
 return `<article id="film-${key}" class="shot" data-layout="${layout}" aria-labelledby="title-${key}">
  ${cover?`<div class="visual">${cover}</div>`:''}
  <div class="caption" lang="${e(lang)}">
   <p class="eyebrow">${e(kicker)}</p>
   <h2 id="title-${key}">${e(title)}</h2>
   ${copy?`<p class="excerpt">${e(copy)}</p>`:''}
   <div lang="en">${link(href,action)}</div>
  </div>
 </article>`;
}

export function renderCinema(v,profile){
 const {frames,name,version,theme,back}=composeTour(v,profile);
 const chapters=frames.map((f,i)=>`<a href="#film-${f.key}"><span class="index">${number(i+1)}</span>
 <span>${e(f.label)}</span><i aria-hidden="true"></i></a>`).join('');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
 <title>${e(name)} · Cinema · ARCHITECT</title>
 <link rel="stylesheet" href="/studio/website.css"><link rel="stylesheet" href="/studio/cinema.css">
 <script defer src="/studio/cinema.js" integrity="${integrity}"></script></head>
 <body class="cinema ${theme.id}" data-family="${theme.composition.family}">
 <a class="skip" href="#chapters">Skip to chapters</a>
 <header><a class="return" href="${e(back)}">${icon('M21 12H3m7-7-7 7 7 7')}<span>Architect</span></a>
 <h1>ATELVIAN<span class="sr"> · ${e(name)} · Cinema</span></h1>
 <button type="button" id="expand" hidden>${icon('M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6')}<span>Full screen</span></button></header>
 <main><div class="film">${frames.map(f=>scene(f,profile)).join('')}</div>
 <div class="controls">
 <button type="button" id="play" hidden><span class="symbol" aria-hidden="true"></span><span>Play tour</span></button>
 <nav aria-label="Tour chapters" id="chapters">${chapters}</nav>
 <span class="sr" id="status" role="status"></span></div></main>
 <footer><span>${e(theme.name)} · ${e(theme.materials)}</span><span>Private preview · V${version}</span></footer>
 </body></html>`;
}
