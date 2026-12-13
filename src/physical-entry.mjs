import {qrSvg} from './qr.mjs';
// Fixed local specimen. Do not derive origin from request Host or user input.
export const demoEntry='http://127.0.0.1:3000/guest-entry';
export function renderGuestEntry(){
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>ATELVIAN · Guest entry</title><link rel="stylesheet" href="/styles.css"></head><body class="guest-entry"><main><p class="eyebrow">ATELVIAN / GUEST ENTRY SPECIMEN</p><h1>Welcome to your stay.</h1><p>A permanent QR identifies an entry page, not a guest or room session. At a live hotel, reception must verify your stay and issue a separate one-time code.</p><p>No live pairing endpoint or hotel is connected to this public specimen.</p><a class="cta" href="/guest-demo">Explore synthetic guest experience</a></main></body></html>'
}
export function physicalSpecimen(){
 return {filename:'atelvian-local-entry-qr.svg',svg:qrSvg(demoEntry)}
}
