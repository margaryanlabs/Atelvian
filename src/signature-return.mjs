// Public, fictional Ivory House study. This renderer has no guest identifier,
// issue date, entitlement, membership lookup or session dependency.
import {royalePhoto} from './collections-royale.mjs';

const image=key=>royalePhoto(key,{describe:true,credit:false});
export const ivoryArch=`<svg viewBox="0 0 72 76" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4">
 <path d="M7 70V34a29 29 0 0 1 58 0v36H7Zm6 0V34a23 23 0 0 1 46 0v36M2 70h68M36 5v65M7 34h58"/>
 <path d="M24 70V35a12 12 0 1 1 24 0v35M15 14l21 20 21-20"/>
</svg>`;

export function renderPrivilegeCard(){
 return `<div class="av-card">
  <div class="av-card-head">${ivoryArch}<span>Ivory House</span></div>
  <div class="av-card-base"><span>Guest privileges</span><small>Demo</small></div>
 </div>`;
}

const frames=[
 ['welcome','Welcome','Welcome to Ivory House.','A room, a quiet arrival and a direct line to your hosts. Explore care and concierge during the sample stay.','suite','farewell','See the farewell'],
 ['farewell','Farewell','Until we meet again.','Thank you for staying with us. Take a little of Ivory House with you.','quietCourt','card','View my privileges'],
 ['card','Card','A personal invitation.','A study for a hotel privilege card. No membership has been issued or saved.',null,'privileges','Explore privileges'],
 ['privileges','Privileges','Member privileges.','There are no active offers in this demo. Ask the hotel about any benefits and their terms before your next stay.',null,'return','Plan a return'],
 ['return','Return','Welcome back.','Explore dates for another stay at Ivory House. The booking preview uses sample rooms and rates. No member price applies.','lounge','collection','My hotel collection'],
 ['collection','Collection','My hotel collection.','One fictional hotel in this preview. Your card would belong to this hotel alone.',null,'privileges','View Ivory House privileges']
];
export function renderReturnJourney(){
 const choices=frames.map(([id,label],i)=>`<input type="radio" name="av-return" id="av-step-${id}" aria-label="${label}" aria-controls="av-view-${id}"${i===0?' checked':''}>`).join('');
 const tabs=frames.map(([id,label])=>`<label for="av-step-${id}">${label}</label>`).join('');
 const views=frames.map(([id,label,title,body,key,next,action],i)=>`<article class="av-visit av-visit-${id}" id="av-view-${id}">
  <div class="av-visit-art">${key?image(key):`<div class="av-letter">${id==='card'?'<span class="av-envelope"></span>':''}${renderPrivilegeCard()}</div>`}</div>
  <div class="av-visit-copy"><small>0${i+1} / 06 &nbsp; · &nbsp; ${label}</small>
   <h4>${title}</h4><p>${body}</p>
   ${id==='return'?'<a class="ga-button" href="/booking-demo">Request your next stay →</a>':''}
   <label for="av-step-${next}">${action} →</label>
  </div>
 </article>`).join('');
 return `<section id="membership-card" aria-labelledby="av-return-title">
  <header><p>Guest membership &amp; return</p><h3 id="av-return-title">The art of returning.</h3></header>
  <fieldset class="av-return">
   <legend>Ivory House · Guest journey demo</legend>
   ${choices}<div class="av-return-tabs">${tabs}</div>${views}
  </fieldset>
 </section>`;
}

export function renderDirectStory(){
 return `<div class="av-direct">
  <div>${image('warmDining')}</div>
  <article><small>Ivory House · Demo enquiry</small>
   <blockquote>“Could we return for two nights and arrange breakfast at the hotel?”</blockquote>
   <p>Guests can explore rooms, ask about services and come back to the hotel for their next stay.</p>
   <a class="ga-button" href="/booking-demo">Explore a direct request →</a>
   <a class="ga-link" href="/guest-demo?view=dining&amp;item=breakfast">View sample breakfast →</a>
  </article>
 </div>
 <div class="av-direct-end"><h3>The stay ends. <em>The relationship continues.</em></h3>
  <a class="ga-link" href="#membership-card">Explore the return journey ↑</a>
  <p class="ga-note">Sample enquiry only. No availability, reservation or payment is confirmed.</p>
 </div>`;
}
