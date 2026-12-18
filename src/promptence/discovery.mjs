// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/discovery.ts · Regenerate via scripts/import-promptence.mjs
const SOURCE_CONFIDENCE = {
    manual_import: 55,
    web_search: 70,
    maps: 80,
    directory: 65,
    referral: 90,
    csv: 60
};
const WEBSITE_READINESS = {
    live: 90,
    outdated: 65,
    social_only: 35,
    none: 20,
    unknown: 45
};
export function normalizeDomain(value) {
    if (!value) return null;
    const hostname = value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split("/").at(0) ?? "";
    return hostname.replace(/\.$/, "") || null;
}
export function scoreDiscoveryCandidate(candidate, target) {
    const domain = normalizeDomain(candidate.domain);
    const market = `${candidate.city ?? ""} ${candidate.area ?? ""} ${candidate.country ?? ""}`.toLowerCase();
    const targetMarket = (target.market ?? "").toLowerCase();
    const targetIndustry = (target.industry ?? "").toLowerCase();
    const candidateIndustry = (candidate.industry ?? "").toLowerCase();
    const targetCategory = (target.category ?? "").toLowerCase();
    const candidateCategory = (candidate.category ?? "").toLowerCase();
    const breakdown = {
        domain_quality: domain ? domain.includes(".") ? 95 : 55 : 15,
        market_match: !targetMarket ? 65 : market.includes(targetMarket) || targetMarket.includes(candidate.city?.toLowerCase() ?? "") ? 95 : 40,
        category_specificity: targetCategory && candidateCategory ? candidateCategory.includes(targetCategory) || targetCategory.includes(candidateCategory) ? 100 : 55 : targetIndustry && candidateIndustry ? candidateIndustry === targetIndustry ? 90 : 50 : candidate.category ? 75 : 45,
        website_readiness: WEBSITE_READINESS[candidate.website_status ?? "unknown"] ?? 45,
        source_confidence: SOURCE_CONFIDENCE[candidate.source ?? "manual_import"] ?? 50
    };
    const score = Math.round(breakdown.domain_quality * 0.2 + breakdown.market_match * 0.2 + breakdown.category_specificity * 0.25 + breakdown.website_readiness * 0.2 + breakdown.source_confidence * 0.15);
    return {
        score,
        breakdown,
        normalizedDomain: domain
    };
}
export function parseDiscoveryLines(raw, defaults) {
    return raw.split("\n").map((line)=>line.trim()).filter(Boolean).map((line)=>{
        const parts = line.split(/\s*\|\s*|\s*,\s*/).map((part)=>part.trim());
        const [name, domain, city, country, category] = parts;
        if (!name) return null;
        return {
            name,
            domain: normalizeDomain(domain),
            city: city || defaults.city || null,
            country: country || defaults.country || null,
            category: category || defaults.category || null,
            industry: defaults.industry,
            website_status: domain ? "live" : "unknown",
            source: "manual_import"
        };
    }).filter((row)=>Boolean(row));
}
export function discoveryPriorityLabel(score) {
    if (score == null) return "Unscored";
    if (score >= 82) return "Audit first";
    if (score >= 68) return "Good target";
    if (score >= 52) return "Review";
    return "Low priority";
}
