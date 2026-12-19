import {readinessMeter} from './command-reborn.mjs';
import {renderGrowthJourney} from './magnum-growth-evidence.mjs';

// Original architectural vignette. Pure linework, independent of report data.
function arcade(){
 const bay=x=>`<g transform="translate(${x} 0)">
  <path d="M0 173V75a33 33 0 0 1 66 0v98M5 173V75a28 28 0 0 1 56 0v98M11 173V75a22 22 0 0 1 44 0v98M11 75h44M11 80h44M33 53v120M13 65l20 10 20-10M17 59l16 16 16-16M27 54l6 21 6-21M16 85h12v64H16zM38 85h12v64H38zM16 155h12v14H16zM38 155h12v14H38z"/>
  <path d="M-12 173V82h8v91M-15 77h14v5h-14zM-16 74H0M-15 168h14v5h-14zM-8 85v79M-8 36v33"/>
 </g>`;
 return `<svg class="observatory-arcade" viewBox="0 0 400 192" fill="none" stroke="currentColor" stroke-width=".85" aria-hidden="true" focusable="false">
  <path d="M0 173h400M0 177h400M0 183h400M0 190h400M0 35h400M0 31h400M0 24h400M0 21h400M0 17h400"/>
  ${[7,89,171,253,335].map(bay).join('')}
 </svg>`;
}

export function renderOverview(p){
 const pending=p.totalChecks-p.readyCount;
 return `<div class="growth-hero observatory">
   <div><p class="ga-kicker">Hotel AI Passport</p>
     <h2>Start with the hotel’s identity.</h2>
     <p>Confirm the address and contact details before publishing. ${pending} checks remain across ${p.audit.pageCount} sample pages and the hotel profile.</p>
     <a class="ga-button" href="/growth-demo?view=report">Review your action plan</a>
   </div>
   <div class="growth-passport"><span>Structural readiness</span>
     <strong>${p.readyCount}<small> / ${p.totalChecks}</small></strong>
     ${readinessMeter(p.readyCount,p.totalChecks)}${arcade()}
   </div>
 </div>${renderGrowthJourney(p)}`;
}
