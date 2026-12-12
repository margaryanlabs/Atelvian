import {renderFlagship} from './experience.mjs';
import {validateSiteSpec} from './hotels.mjs';
export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
const e=escapeHtml;
function page(title,body,theme='brand') {
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+e(title)+'</title><link rel="stylesheet" href="/styles.css"></head><body class="'+e(theme)+'">'+body+'</body></html>';
}
export function renderLanding(query='') { return renderFlagship(query); }
export function renderHotel(spec) {
  const h=validateSiteSpec(spec);
  return page(h.name+' — Concept preview','<header><a href="/" class="wordmark">ATELVIAN / CONCEPT</a><span>FICTIONAL HOTEL</span></header><main><section class="hotel-hero"><p class="eyebrow">'+e(h.city)+'</p><h1>'+e(h.name)+'</h1><p class="lead">'+e(h.tagline)+'</p><div class="architecture" aria-hidden="true"><div></div></div></section><section><p class="eyebrow">ACCOMMODATION</p><h2>Find your space.</h2><div class="pillars">'+h.rooms.map(r=>'<article><h3>'+e(r.name)+'</h3><p>'+e(r.description)+'</p></article>').join('')+'</div><p>Design preview only. No real reservations or payments.</p></section></main><footer>ATELVIAN · Synthetic reference property</footer>',h.style);
}

export function renderWorkspaceDemo(){
 return page('ATELVIAN — Workspace concept','<header><a href="/" class="wordmark">ATELVIAN</a><span>WORKSPACE / DEMO</span></header><main class="workspace"><section><p class="eyebrow">OWNER COMMAND · FICTIONAL DATA</p><h1>Today, at your hotel.</h1><p class="lead">Ivory House — private draft, not published.</p><div class="pillars"><article><h3>01 · Verify details</h3><p>Confirm identity, rooms and policies before publication.</p></article><article><h3>02 · Configure booking</h3><p>No reservation provider connected.</p></article><article><h3>03 · Review website</h3><p><a href="/demo/ivory-house">Open design concept →</a></p></article></div></section><section><p class="eyebrow">FOUNDER SALES STUDIO · READ-ONLY CONCEPT</p><h2>From discovery to activation.</h2><div class="pillars"><article><h3>Discovery</h3><p>Example property: Heritage Court.</p></article><article><h3>Preview</h3><p><a href="/demo/heritage-court">Explore fictional concept →</a></p></article><article><h3>Claim</h3><p>Owner identity verification required. Not active in this demo.</p></article></div></section></main><footer>ATELVIAN · Synthetic demo, no live customer data</footer>');
}
