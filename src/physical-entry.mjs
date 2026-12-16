import {qrSvg,qrMatrix} from './qr.mjs';
// Fixed local specimen. Do not derive origin from request Host or user input.
export const demoEntry='http://127.0.0.1:3000/guest-entry';
export function renderGuestEntry(){
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>ATELVIAN · Guest entry</title><link rel="stylesheet" href="/styles.css"></head><body class="guest-entry"><main><p class="eyebrow">ATELVIAN / GUEST ENTRY SPECIMEN</p><h1>Welcome to your stay.</h1><p>A permanent QR identifies an entry page, not a guest or room session. At a live hotel, reception must verify your stay and issue a separate one-time code.</p><p>No live pairing endpoint or hotel is connected to this public specimen.</p><section class="mj-entry-boundary" aria-label="Entry and access distinction"><h2>Public entry is not private access.</h2><ol><li><strong>Public QR</strong><p>Opens this demonstration page. It does not identify a room or guest.</p></li><li><strong>Verified stay</strong><p>Requires reception verification in a connected hotel.</p></li><li><strong>Private credential</strong><p>A separate time-limited credential would grant authorized stay access. No credential is issued here.</p></li></ol></section><a class="cta" href="/guest-demo">Explore synthetic guest experience</a></main></body></html>'
}
// Independent reference vector generated with Python qrcode v3-L, mask 0, byte mode.
const reference="11111110001000100011001111111 10000010010001000011101000001 10111010100100010001001011101 10111010010011001010001011101 10111010010011001001101011101 10000010001110111111001000001 11111110101010101010101111111 00000000100100010111000000000 11101111100010001100011000100 01001001010111011100011101001 11100011001110111000110010111 11011100011011101111011101010 10011011001100111100001101011 11111001111100110110001101101 00111111100001000110101000011 01001101101100010111010011010 01000010111010010100001000011 01100100000111001110011100101 10100010000110101000010101011 01011001010011100100011001010 10101111110100100110111110000 00000000100100101000100010111 11111110110001001001101011011 10000010111100011111100011000 10111010101010000100111111001 10111010001111001101110011011 10111010100110101000010011101 10000010101011101110110111010 11111110111100111100111011011";
export function verifyLocalQR(){return qrMatrix(demoEntry).map(row=>row.join('')).join(' ')===reference}
export function physicalSpecimen(){
 if(!verifyLocalQR())throw Error('QR verification failed');
 return {filename:'atelvian-local-entry-qr.svg',svg:qrSvg(demoEntry)}
}

// S07: explicit, bounded public preview destination. No credentials, room IDs or Host-derived URL.
// Independently generated reference: Python qrcode, version 3-L, byte mode, mask 0.
export const publicPreviewEntry='https://atelvian-magnum-rc01.onrender.com/guest-entry';
const publicReference='11111110000100010111001111111 10000010011100011111101000001 10111010101100100000001011101 10111010001000010001101011101 10111010000101110111001011101 10000010000110110111001000001 11111110101010101010101111111 00000000110111011110100000000 11101111110011001101111000100 01111100001011001110101001001 01100011101001101110011010111 01011001011111101100111010010 01101110101111011100111001011 10000001010000001100111001001 11011011100011000110000111011 11000001110111111111000001010 00001010011001001110111001011 00101001100010001110111001101 10000111000000001010001010011 01100100101001100101100001010 10110010100001100111111110000 00000000100010001111100010111 11111110111001001011101011011 10000010111111101110100011000 10111010110011011110111110011 10111010000011001000000010101 10111010101001000101000111001 10000010111111101101101000010 11111110100001011100100010011';
export function verifyPublicPreviewQR(){return qrMatrix(publicPreviewEntry).map(row=>row.join('')).join(' ')===publicReference}
export function publicPreviewSpecimen(){
 if(!verifyPublicPreviewQR())throw Error('Public preview QR verification failed');
 return {filename:'atelvian-public-preview-entry.svg',svg:qrSvg(publicPreviewEntry)};
}
