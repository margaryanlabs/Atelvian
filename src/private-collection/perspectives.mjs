import {growthPage} from './renaissance-commercial.mjs';
import {ownerOS} from './renaissance-owner.mjs';
import {guestOS} from './renaissance-guest.mjs';
import {e,action,hidden,submit,shell,icon} from './ui.mjs';
import {passport} from './hotels.mjs';
import {economics} from './scenario.mjs';
import {discovery,growthChecks} from './chapters.mjs';

function heading({photo,h},label,title,bg) {
  return `<section class="feature">${photo(bg,'','backdrop',true)}<div><span class="eyebrow ruled">${e(h.name)} · ${label}</span><h1>${title}</h1></div></section>`;
}
export function guest(c) { return guestOS(c); }

export function owner(c) { return ownerOS(c); }

export function growth(c) { return growthPage(c); }
