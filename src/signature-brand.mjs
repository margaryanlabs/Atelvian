// The inner arch echoes a doorway. The mark inherits its foreground from the surface.
const aperture = 'M2 41h6L24 5l16 36h6M12 41l12-28 12 28M17 41v-8a7 7 0 0 1 14 0v8';
export const monogram = `<svg class="av-mark" viewBox="0 0 48 48" width="36" height="36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="${aperture}"/></svg>`;
export const signatureMeta = '<meta name="theme-color" content="#F7F4EF"><link rel="icon" type="image/svg+xml" href="/brand-assets/atelvian/mark.svg"><meta property="og:image" content="/brand-assets/atelvian/social.svg"><meta property="og:image:alt" content="ATELVIAN — The Intelligence of Hospitality">';

export function signatureArtwork(kind) {
 const svg = (w,h,content)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="ATELVIAN"><rect width="100%" height="100%" fill="#22251F"/>${content}</svg>`;
 const mark = '<path fill="none" stroke="#F7F4EF" stroke-width="2" d="'+aperture+'"/>';
 if(kind==='mark')return {filename:'atelvian-mark.svg',svg:svg(56,56,'<g transform="translate(4 4)">'+mark+'</g>')};
 if(kind==='social')return {filename:'atelvian-social.svg',svg:svg(1200,630,`
  <path d="M90 315h125M985 315h125M255 630V370a345 335 0 0 1 690 0v260" fill="none" stroke="#A6A98F" opacity=".55"/>
  <g transform="translate(540 126) scale(2.5)">${mark}</g>
  <g text-anchor="middle" fill="#F7F4EF"><text x="608" y="365" font-family="Georgia,serif" font-size="104" letter-spacing="16">ATELVIAN</text>
  <text x="600" y="442" font-family="Arial,sans-serif" font-size="24" letter-spacing="3">The Intelligence of Hospitality</text></g>`)};
 throw Error('Unknown brand asset');
}
