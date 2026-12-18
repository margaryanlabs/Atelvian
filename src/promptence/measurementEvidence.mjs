// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/measurementEvidence.ts · Regenerate via scripts/import-promptence.mjs
const normalized = (value)=>value.normalize("NFKD").replace(/\p{M}/gu, "").toLocaleLowerCase("en").replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/g, " ");
const usableAliases = (candidate)=>[
        candidate.name,
        ...candidate.aliases ?? []
    ].filter((value)=>Boolean(value?.trim())).map(normalized).filter((value, index, all)=>value.length >= 3 && all.indexOf(value) === index);
export function entityMentioned(answer, candidate) {
    const haystack = ` ${normalized(answer)} `;
    return usableAliases(candidate).some((alias)=>` ${haystack}`.includes(` ${alias} `));
}
export function entityListPosition(answer, candidate) {
    let implicitPosition = 0;
    for (const line of answer.split(/\r?\n/)){
        const explicit = line.match(/^\s*(?:#{1,4}\s*)?(\d{1,2})[.)]\s+/);
        const bullet = /^\s*(?:[-*•]|#{1,4})\s+/.test(line);
        if (!explicit && !bullet) continue;
        implicitPosition += 1;
        if (!entityMentioned(line, candidate)) continue;
        return explicit?.[1] ? Number(explicit[1]) : implicitPosition;
    }
    return null;
}
export function normalizedDomain(value) {
    if (!value?.trim()) return null;
    try {
        const url = new URL(value.includes("://") ? value : `https://${value}`);
        return url.hostname.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
    } catch  {
        return null;
    }
}
export function citationMatchesDomain(citationUrl, targetDomain) {
    const expected = normalizedDomain(targetDomain);
    if (!expected) return false;
    try {
        const observed = new URL(citationUrl).hostname.toLowerCase().replace(/^www\./, "");
        return observed === expected || observed.endsWith(`.${expected}`);
    } catch  {
        return false;
    }
}
export function domainAliases(domain) {
    const value = normalizedDomain(domain);
    if (!value) return [];
    const label = value.split(".").at(0);
    return [
        value,
        label
    ].filter((item)=>Boolean(item));
}
