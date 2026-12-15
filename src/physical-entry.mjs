import {qrSvg,qrMatrix} from './qr.mjs';
// Fixed local specimen. Do not derive origin from request Host or user input.
export const demoEntry='http://127.0.0.1:3000/guest-entry';
export function renderGuestEntry(){
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>ATELVIAN · Guest entry</title><link rel="stylesheet" href="/styles.css"></head><body class="guest-entry"><main><p class="eyebrow">ATELVIAN / GUEST ENTRY SPECIMEN</p><h1>Welcome to your stay.</h1><p>A permanent QR identifies an entry page, not a guest or room session. At a live hotel, reception must verify your stay and issue a separate one-time code.</p><p>No live pairing endpoint or hotel is connected to this public specimen.</p><a class="cta" href="/guest-demo">Explore synthetic guest experience</a></main></body></html>'
}
// Independent reference vector generated with Python qrcode v3-L, mask 0, byte mode.
const reference="11111110001000100011001111111 10000010010001000011101000001 10111010100100010001001011101 10111010010011001010001011101 10111010010011001001101011101 10000010001110111111001000001 11111110101010101010101111111 00000000100100010111000000000 11101111100010001100011000100 01001001010111011100011101001 11100011001110111000110010111 11011100011011101111011101010 10011011001100111100001101011 11111001111100110110001101101 00111111100001000110101000011 01001101101100010111010011010 01000010111010010100001000011 01100100000111001110011100101 10100010000110101000010101011 01011001010011100100011001010 10101111110100100110111110000 00000000100100101000100010111 11111110110001001001101011011 10000010111100011111100011000 10111010101010000100111111001 10111010001111001101110011011 10111010100110101000010011101 10000010101011101110110111010 11111110111100111100111011011";
export function verifyLocalQR(){return qrMatrix(demoEntry).map(row=>row.join('')).join(' ')===reference}
export function physicalSpecimen(){
 if(!verifyLocalQR())throw Error('QR verification failed');
 return {filename:'atelvian-local-entry-qr.svg',svg:qrSvg(demoEntry)}
}
