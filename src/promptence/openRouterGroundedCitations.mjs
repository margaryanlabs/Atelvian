// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/providers/openRouterGroundedCitations.ts · Regenerate via scripts/import-promptence.mjs
function record(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value) ? value : null;
}
function sourceUrl(value) {
    if (typeof value !== "string" || value.length > 4096) return null;
    try {
        const url = new URL(value);
        if (url.protocol !== "http:" && url.protocol !== "https:") return null;
        if (!url.hostname || url.username || url.password) return null;
        const hostname = url.hostname.toLowerCase();
        if (hostname === "localhost" || hostname.endsWith(".localhost") || hostname.endsWith(".local")) return null;
        return url.href;
    } catch  {
        return null;
    }
}
function asCitation(input) {
    if (typeof input === "string") {
        const url = sourceUrl(input);
        return url ? {
            url,
            title: null
        } : null;
    }
    const item = record(input);
    if (item?.["type"] && item["type"] !== "url_citation") return null;
    const nested = record(item?.["url_citation"]);
    const url = sourceUrl(nested?.["url"] ?? item?.["url"]);
    if (!url) return null;
    const title = nested?.["title"] ?? item?.["title"];
    return {
        url,
        title: typeof title === "string" && title.trim() ? title.trim().slice(0, 300) : null
    };
}
export function extractOpenRouterCitations(raw, model) {
    const payload = record(raw);
    const choices = Array.isArray(payload?.["choices"]) ? payload["choices"] : [];
    const message = record(record(choices[0])?.["message"]);
    const annotations = Array.isArray(message?.["annotations"]) ? message["annotations"] : [];
    const sources = [
        ...annotations
    ];
    if (model.startsWith("perplexity/sonar")) {
        if (Array.isArray(payload?.["citations"])) sources.push(...payload["citations"]);
        if (Array.isArray(message?.["citations"])) sources.push(...message["citations"]);
    }
    const seen = new Set();
    const result = [];
    for (const item of sources){
        const source = asCitation(item);
        if (!source || seen.has(source.url)) continue;
        seen.add(source.url);
        result.push(source);
        if (result.length >= 25) break;
    }
    return result;
}
