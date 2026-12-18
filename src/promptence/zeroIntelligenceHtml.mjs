// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/zeroIntelligenceHtml.ts · Regenerate via scripts/import-promptence.mjs
function attribute(tag, name) {
    const pattern = new RegExp("(?:\\s|^)" + name + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))", "i");
    const match = tag.match(pattern);
    return match ? (match[1] ?? match[2] ?? match[3] ?? "").trim() : null;
}
function cleanText(text) {
    return text.replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/\s+/g, " ").trim().slice(0, 500);
}
function parseJsonLdTypes(node, types, level = 0) {
    if (level > 10 || !node || typeof node !== "object") return;
    if (Array.isArray(node)) {
        for (const value of node.slice(0, 50))parseJsonLdTypes(value, types, level + 1);
        return;
    }
    const item = node;
    const declared = item["@type"];
    for (const type of Array.isArray(declared) ? declared : [
        declared
    ]){
        if (typeof type === "string" && type.length <= 120) types.add(type);
    }
    if (item["@graph"]) parseJsonLdTypes(item["@graph"], types, level + 1);
}
export function analyzeZeroHtml(html) {
    if (html.length > 820_000) throw new Error("HTML evidence exceeds analysis limit");
    const observations = [];
    const recommendations = [];
    const tagPattern = (name)=>new RegExp("<" + name + "\\b[^>]*>", "gi");
    const meta = [
        ...html.matchAll(tagPattern("meta"))
    ].slice(0, 300).map((x)=>x[0]);
    const links = [
        ...html.matchAll(tagPattern("link"))
    ].slice(0, 300).map((x)=>x[0]);
    const lookupMeta = (key)=>meta.find((t)=>(attribute(t, "name") || attribute(t, "property") || "").toLowerCase() === key);
    const lookupLink = (rel)=>links.find((t)=>(attribute(t, "rel") || "").toLowerCase().split(/\s+/).includes(rel));
    const title = cleanText(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "") || null;
    const description = lookupMeta("description") ? cleanText(attribute(lookupMeta("description"), "content") || "") : null;
    const canonicalTag = lookupLink("canonical");
    const canonical = canonicalTag ? attribute(canonicalTag, "href")?.slice(0, 300) || null : null;
    const htmlTag = html.match(/<html\b[^>]*>/i)?.[0] || "";
    const lang = attribute(htmlTag, "lang");
    const h1 = cleanText(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || "") || null;
    const robotsTag = lookupMeta("robots");
    const robots = robotsTag ? attribute(robotsTag, "content") || "" : null;
    const noindex = robots ? /(?:^|[,\s])noindex(?:$|[,\s])/i.test(robots) : false;
    const jsonLdTypes = new Set();
    const jsonLd = [
        ...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)
    ].slice(0, 100);
    for (const script of jsonLd){
        if (!/application\/ld\+json/i.test(attribute("<script" + script[1] + ">", "type") || "")) continue;
        if (script[2].length > 60_000) continue;
        try {
            parseJsonLdTypes(JSON.parse(script[2]), jsonLdTypes);
        } catch  {}
    }
    function add(key, value, note, action) {
        const observed = Array.isArray(value) ? value.length > 0 : Boolean(value);
        observations.push({
            key,
            status: observed ? "observed" : "not_observed",
            value,
            note
        });
        if (!observed && action) recommendations.push({
            issue: key,
            action,
            evidenceKey: key
        });
    }
    add("html_title", title, "HTML <title> from server response", "Add a specific human-readable HTML title.");
    add("meta_description", description, "HTML meta description from server response", "Add a concise meta description for search previews.");
    add("primary_h1", h1, "First HTML h1 (client-rendered headings may be absent)", "Add a clear primary heading in the initial HTML.");
    add("html_lang", lang, "HTML language tag", "Specify the page language via <html lang>.");
    add("canonical", canonical, "Observed canonical href; target not verified", "Set the canonical URL where appropriate.");
    add("robots_meta", robots, "Observed robots meta; absence does not mean indexable");
    add("noindex_in_meta", noindex, robots ? "Explicit noindex in HTML robots directive" : "No robots meta found; HTTP headers and robots.txt not checked");
    add("json_ld_types", [
        ...jsonLdTypes
    ].slice(0, 30), "JSON-LD @type names parsed from the initial HTML only", "Consider adding relevant valid schema.org JSON-LD if appropriate.");
    add("og_title", lookupMeta("og:title") ? attribute(lookupMeta("og:title"), "content")?.slice(0, 300) || null : null, "HTML Open Graph title", "Add og:title for rich link previews.");
    add("og_description", lookupMeta("og:description") ? attribute(lookupMeta("og:description"), "content")?.slice(0, 300) || null : null, "HTML Open Graph description");
    return {
        kind: "first_party_html_observations",
        methodology: "static_html_single_page",
        observations,
        recommendations,
        limitations: [
            "Checks only the fetched homepage HTML, not rendered JavaScript or the full website.",
            "Does not fetch robots.txt, sitemap.xml, external citations or GSC/GA4.",
            "Missing HTML signals are not proof of incorrect SEO, AI visibility, rankings or lost revenue.",
            "Detected JSON-LD type names are not a schema validity or Google eligibility test."
        ]
    };
}
