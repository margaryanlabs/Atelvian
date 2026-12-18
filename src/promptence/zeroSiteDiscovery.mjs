// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/zeroSiteDiscovery.ts · Regenerate via scripts/import-promptence.mjs
import { robotsAllows } from "./crawlerSecurity.mjs";
function isInDomain(candidate, domain) {
    try {
        const url = new URL(candidate);
        const host = url.hostname.toLowerCase().replace(/\.$/, "").replace(/^www\./, "");
        const normalized = domain.toLowerCase().replace(/\.$/, "").replace(/^www\./, "");
        return url.protocol === "https:" && (!url.port || url.port === "443") && !url.username && !url.password && (host === normalized || host.endsWith("." + normalized));
    } catch  {
        return false;
    }
}
export function parseZeroRobots(text, robotsUrl, domain) {
    if (text === null) {
        return {
            url: robotsUrl,
            state: "not_found",
            homepageAllowed: null,
            declaredSitemaps: [],
            notes: [
                "robots.txt returned 404. No crawler directives were observed."
            ]
        };
    }
    if (/^\s*<(?:!doctype\s+html|html\b)/i.test(text)) {
        throw new Error("robots.txt returned HTML instead of crawler rules");
    }
    const declaredSitemaps = new Set();
    for (const line of text.split(/\r?\n/).slice(0, 5000)){
        const match = line.match(/^\s*sitemap\s*:\s*(https:\/\/[^\s#]+)\s*(?:#.*)?$/i);
        if (!match) continue;
        const value = match[1]?.trim();
        if (value && isInDomain(value, domain) && new URL(value).host === new URL(robotsUrl).host) declaredSitemaps.add(value);
        if (declaredSitemaps.size >= 3) break;
    }
    return {
        url: robotsUrl,
        state: "observed",
        homepageAllowed: robotsAllows(text, "/"),
        declaredSitemaps: [
            ...declaredSitemaps
        ],
        notes: [
            "Crawler rules evaluated for Promptence-EvidenceCrawler, not Googlebot.",
            "Robots allow/disallow is not proof that a page is indexed by search engines.",
            "Sitemap declarations outside the company domain are not fetched."
        ]
    };
}
export function parseZeroSitemap(xml, requestedUrl, domain) {
    if (/<!doctype\b|<!entity\b/i.test(xml)) {
        return {
            url: requestedUrl,
            state: "invalid",
            type: null,
            listedEntries: 0,
            sameDomainSample: [],
            notes: [
                "Sitemap DTD/entities are not parsed."
            ]
        };
    }
    const isIndex = /<sitemapindex(?:\s[^>]*)?>/i.test(xml);
    const isUrlset = /<urlset(?:\s[^>]*)?>/i.test(xml);
    if (!isIndex && !isUrlset) {
        return {
            url: requestedUrl,
            state: "invalid",
            type: null,
            listedEntries: 0,
            sameDomainSample: [],
            notes: [
                "Document is not a recognisable uncompressed XML sitemap or sitemap index."
            ]
        };
    }
    const type = isIndex ? "sitemapindex" : "urlset";
    const fragments = xml.matchAll(isIndex ? /<sitemap(?:\s[^>]*)?>([\s\S]*?)<\/sitemap>/gi : /<url(?:\s[^>]*)?>([\s\S]*?)<\/url>/gi);
    let listedEntries = 0;
    const sample = [];
    for (const match of fragments){
        if (listedEntries >= 2000) break;
        listedEntries += 1;
        const found = match[1]?.match(/<loc(?:\s[^>]*)?>([\s\S]*?)<\/loc>/i)?.[1]?.trim();
        if (!found) continue;
        const value = found.replace(/&amp;/gi, "&");
        if (value.length <= 500 && isInDomain(value, domain) && sample.length < 10) {
            sample.push(value);
        }
    }
    return {
        url: requestedUrl,
        state: "observed",
        type,
        listedEntries,
        sameDomainSample: sample,
        notes: [
            "Only the retrieved XML document is inspected; nested sitemap indexes are not crawled.",
            "Entry count is capped at 2,000 and does not prove indexing or crawl completeness.",
            "URLs outside the company domain are excluded from the sample."
        ]
    };
}
export function emptyZeroSitemap(url, reason) {
    return {
        url,
        state: reason,
        type: null,
        listedEntries: 0,
        sameDomainSample: [],
        notes: [
            reason === "not_found" ? "No sitemap was found at the tested location." : "Sitemap was not requested because robots policy or source availability prevented the check."
        ]
    };
}
