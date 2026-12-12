import {validateSiteSpec} from './hotels.mjs';
export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
const e=escapeHtml;
function page(title,body,theme='brand') {
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+e(title)+'</title><link rel="stylesheet" href="/styles.css"></head><body class="'+e(theme)+'">'+body+'</body></html>';
}
export function renderLanding() {
  return page('ATELVIAN — The Intelligence of Hospitality', '<header><a class="wordmark" href="/">ATELVIAN</a><span>GENESIS / 001</span></header><main><section class="hero"><div><p class="eyebrow">THE INTELLIGENCE OF HOSPITALITY</p><h1>Your entire digital hotel.<br>One conversation.</h1><p class="lead">Create your digital presence. Transform guest service. Grow direct revenue.</p><a class="cta" href="#collections">Explore concept previews</a></div><div class="architecture" aria-hidden="true"><div></div></div></section><section class="pillars"><article><p class="eyebrow">01 / CREATE</p><h2>Make it yours.</h2><p>Hotel DNA, website collections and brand.</p></article><article><p class="eyebrow">02 / OPERATE</p><h2>Care in every detail.</h2><p>Guest requests and staff workflows — planned.</p></article><article><p class="eyebrow">03 / GROW</p><h2>Own your future.</h2><p>Direct bookings and growth intelligence — planned.</p></article></section><section id="collections"><p class="eyebrow">REFERENCE COLLECTIONS</p><h2>Two identities. One engine.</h2><p>Fictional hotels, local concept previews only.</p><div class="previews"><a href="/demo/ivory-house">Signature / Ivory House →</a><a href="/demo/metro-residence">Metropolitan / Metro Residence →</a></div></section></main><footer>ATELVIAN · Markarian Technologies · Development preview</footer>');
}
export function renderHotel(spec) {
  const h=validateSiteSpec(spec);
  return page(h.name+' — Concept preview','<header><a href="/" class="wordmark">ATELVIAN / CONCEPT</a><span>FICTIONAL HOTEL</span></header><main><section class="hotel-hero"><p class="eyebrow">'+e(h.city)+'</p><h1>'+e(h.name)+'</h1><p class="lead">'+e(h.tagline)+'</p><div class="architecture" aria-hidden="true"><div></div></div></section><section><p class="eyebrow">ACCOMMODATION</p><h2>Find your space.</h2><div class="pillars">'+h.rooms.map(r=>'<article><h3>'+e(r.name)+'</h3><p>'+e(r.description)+'</p></article>').join('')+'</div><p>Design preview only. No real reservations or payments.</p></section></main><footer>ATELVIAN · Synthetic reference property</footer>',h.style);
}
