// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/queryUniverse.ts · Regenerate via scripts/import-promptence.mjs
import { QUERY_ARCHETYPES } from "./domain.mjs";
export const QUERY_UNIVERSE_MODEL = "commercial_buyer_intent_v1";
export const QUERY_UNIVERSE_CLAIM = "synthetic_commercial_portfolio_not_observed_user_query_census";
const clean = (value)=>value?.trim().replace(/\s+/g, " ") ?? "";
const uniq = (values)=>[
        ...new Set(values)
    ];
function priorityFor(intent, funnelStage, weight) {
    if (weight >= 0.9 && [
        "decision",
        "conversion"
    ].includes(funnelStage) && [
        "commercial",
        "recommendation",
        "comparison",
        "local",
        "transactional"
    ].includes(intent)) return "high";
    if (weight >= 0.75 || [
        "decision",
        "conversion"
    ].includes(funnelStage)) return "medium";
    return "low";
}
function confidenceFor(weight, funnelStage) {
    const funnelBoost = [
        "decision",
        "conversion"
    ].includes(funnelStage) ? 0.08 : 0;
    return Math.min(0.95, Math.max(0.45, Number((weight * 0.82 + funnelBoost).toFixed(2))));
}
export function generateQueryUniverse(input) {
    const category = clean(input.category);
    const geography = clean(input.geography);
    const audience = clean(input.audience);
    const company = clean(input.company);
    const services = uniq((input.services ?? []).map(clean).filter(Boolean));
    const competitors = uniq((input.competitors ?? []).map(clean).filter(Boolean));
    const subjects = uniq([
        category,
        ...services
    ].filter(Boolean));
    if (!category) return [];
    const rows = [];
    const add = (text, intent, funnel_stage, archetype, weight = 1)=>{
        const normalized = clean(text);
        if (!normalized) return;
        rows.push({
            text: normalized,
            intent,
            funnel_stage,
            archetype,
            weight,
            provenance: "synthetic_business_context",
            confidence: confidenceFor(weight, funnel_stage),
            commercial_priority: priorityFor(intent, funnel_stage, weight)
        });
    };
    for (const subject of subjects){
        add(`best ${subject}${geography ? ` in ${geography}` : ""}`, "recommendation", "decision", "best", 1);
        add(`top ${subject}${geography ? ` in ${geography}` : ""}`, "recommendation", "decision", "best", 0.95);
        add(`which ${subject} should I choose${geography ? ` in ${geography}` : ""}`, "recommendation", "decision", "recommend", 1);
        add(`which ${subject} would you recommend${geography ? ` in ${geography}` : ""}`, "recommendation", "decision", "recommend", 1);
        add(`most trusted ${subject}${geography ? ` in ${geography}` : ""}`, "commercial", "decision", "trust", 0.9);
        add(`${subject} reviews${geography ? ` ${geography}` : ""}`, "commercial", "consideration", "trust", 0.8);
        add(`${subject} prices${geography ? ` in ${geography}` : ""}`, "commercial", "decision", "price", 0.9);
        add(`how much does ${subject} cost${geography ? ` in ${geography}` : ""}`, "commercial", "decision", "price", 0.9);
        add(`${subject} near me`, "local", "decision", "near_me", 0.95);
        add(`best ${subject} near me`, "local", "decision", "near_me", 1);
        add(`how to choose the right ${subject}`, "informational", "consideration", "how_to_choose", 0.7);
        add(`what should I look for when choosing ${subject}`, "informational", "consideration", "how_to_choose", 0.65);
        if (audience) {
            add(`best ${subject} for ${audience}${geography ? ` in ${geography}` : ""}`, "recommendation", "decision", "best", 1);
            add(`which ${subject} would you recommend for ${audience}${geography ? ` in ${geography}` : ""}`, "recommendation", "decision", "recommend", 1);
        }
    }
    if (company) {
        add(`is ${company} good`, "commercial", "consideration", "trust", 0.8);
        add(`${company} reviews`, "commercial", "consideration", "trust", 0.8);
        add(`${company} alternatives`, "comparison", "decision", "compare", 0.9);
        add(`why choose ${company}`, "commercial", "decision", "trust", 0.85);
    }
    for (const competitor of competitors){
        if (!company) break;
        add(`${company} vs ${competitor}`, "comparison", "decision", "brand_vs", 1);
        add(`${competitor} alternatives${geography ? ` in ${geography}` : ""}`, "comparison", "decision", "brand_vs", 0.9);
    }
    const deduped = new Map();
    for (const row of rows){
        const key = row.text.toLowerCase();
        const current = deduped.get(key);
        if (!current || row.weight > current.weight) deduped.set(key, row);
    }
    return [
        ...deduped.values()
    ].sort((a, b)=>b.weight - a.weight || a.text.localeCompare(b.text));
}
export function queryUniverseSummary(rows) {
    const decision = rows.filter((q)=>[
            "decision",
            "conversion"
        ].includes(q.funnel_stage)).length;
    const commercial = rows.filter((q)=>[
            "transactional",
            "commercial",
            "recommendation",
            "comparison",
            "local"
        ].includes(q.intent)).length;
    const archetypes = QUERY_ARCHETYPES.filter((a)=>rows.some((q)=>q.archetype === a.key)).length;
    const highPriority = rows.filter((q)=>q.commercial_priority === "high").length;
    const meanConfidence = rows.length ? Number((rows.reduce((sum, row)=>sum + row.confidence, 0) / rows.length).toFixed(2)) : 0;
    return {
        model: QUERY_UNIVERSE_MODEL,
        claim: QUERY_UNIVERSE_CLAIM,
        synthetic: true,
        provenance: "synthetic_business_context",
        total: rows.length,
        decisionShare: rows.length ? Math.round(decision / rows.length * 100) : 0,
        commercialShare: rows.length ? Math.round(commercial / rows.length * 100) : 0,
        highPriority,
        meanConfidence,
        archetypes
    };
}
