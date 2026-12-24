// Presentation for the existing private stay view only. No external media or hotel assumptions.
import {e,link} from './unity-html.mjs';
import {serviceProgress} from './command-reborn.mjs';

const courtyard=`<svg class="av-courtyard" aria-hidden="true" viewBox="0 0 320 220" fill="none">
 <path fill="#e4dac4" d="M116 220V100a84 84 0 1 1 168 0v120"/>
 <circle fill="#fff6da" cx="220" cy="78" r="26"/>
 <path fill="#b3af94" d="M116 135q32-35 92-17t76-27v129H116"/>
 <path fill="#878e74" d="M116 121q32 28 80 9t88 6v84H116"/>
 <path fill="#6e775f" d="m116 220 168-76v76H116"/>
 <path fill="#d3c9ac" d="m116 220 168-76v12l-128 64"/>
 <path stroke="#ddd0ac" opacity=".8" d="M104 220V100a96 96 0 1 1 192 0v120M0 218h320M80 100h35m170 0h35"/>
 <path fill="#414d3e" d="M89 220q5-55 42-56 12-32 47-18l16 16-77 58M243 146q-18-18 1-84 21 74 4 84v16h-5zm19 3q-12-14 0-59 16 50 4 59v12h-4z"/>
</svg>`;

export function stayOverview({room,live,count,partial,subject,stage}){
 const current=live.find(t=>t.kind==='cleaning')??live[0];
 return `<div class="av-stay-lead">
   <div class="av-room-view">${courtyard}<div><p class="av-overline">Digital guest card</p><h1>Room ${e(room.label)}</h1>
   <a href="#inbox">Inbox (${count}${partial?'+':''})</a></div></div>
   <section class="av-care" aria-label="Room care">
    <p class="av-overline">Room care · ${live.length} active request${live.length===1?'':'s'}</p>
    <h2>${current?subject(current):room.dnd?'Do not disturb':'How can we help?'}</h2>
    ${current?`<p role="status">${stage(current)}</p>${serviceProgress(current.status)}`:''}
    <a class="av-privacy" href="#personal">${room.dnd?'Privacy mode is on':'Privacy mode is off'} · Personal settings</a>
    ${current?link('#live','Track requests'):link('#care','Choose a service')}
   </section>
 </div>`;
}

export function stayNavigation(services){
 return `<nav class="av-stay-nav" aria-label="Your stay">
  <a href="#card">My stay</a><a href="#care">Care</a>
  ${services?'<a href="/stay?view=services">Hotel services</a>':''}
  <a href="#live">Live</a><a href="#concierge">Concierge</a>
 </nav>`;
}
