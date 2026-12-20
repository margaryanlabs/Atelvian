// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/rootCauseIntelligence.ts · Regenerate via scripts/import-promptence.mjs
const clamp01 = (value)=>Math.max(0, Math.min(1, value));
const pct = (value)=>Math.round(clamp01(value) * 100);
const QUERY_STOP_WORDS = new Set([
    "best",
    "top",
    "good",
    "great",
    "recommend",
    "recommended",
    "recommendation",
    "choose",
    "choosing",
    "right",
    "which",
    "what",
    "where",
    "when",
    "with",
    "from",
    "that",
    "this",
    "these",
    "those",
    "near",
    "me",
    "for",
    "the",
    "and",
    "or",
    "of",
    "to",
    "in",
    "on",
    "a",
    "an",
    "is",
    "are",
    "should",
    "look"
]);
function isCommercial(query) {
    const intent = String(query.intent ?? "").toLowerCase();
    const stage = String(query.funnelStage ?? "").toLowerCase();
    return [
        "transactional",
        "commercial",
        "comparison",
        "recommendation",
        "consideration"
    ].includes(intent) || [
        "decision",
        "conversion",
        "purchase",
        "evaluation",
        "consideration"
    ].includes(stage);
}
function domainFromCitation(raw) {
    try {
        return new URL(raw).hostname.toLowerCase().replace(/^www\./, "");
    } catch  {
        return null;
    }
}
function modeMissRate(rows, mode) {
    const filtered = rows.filter((row)=>row.measurementMode === mode);
    if (!filtered.length) return null;
    return filtered.filter((row)=>!row.mentioned).length / filtered.length;
}
function specificFirstPartyPages(pages) {
    return pages.filter((page)=>{
        if (page.healthy === false) return false;
        try {
            const pathname = new URL(page.url).pathname;
            if (!pathname || pathname === "/") return false;
        } catch  {
            return false;
        }
        return Boolean(page.title?.trim() || page.h1?.trim() || page.description?.trim());
    }).length;
}
function normalizedTokens(value) {
    return [
        ...new Set(value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").match(/[\p{L}\p{N}]+/gu)?.filter((token)=>token.length >= 3 && !QUERY_STOP_WORDS.has(token)) ?? [])
    ];
}
function pageEvidenceText(page) {
    let path = "";
    try {
        path = decodeURIComponent(new URL(page.url).pathname).split("/").join(" ").replaceAll("_", " ").replaceAll("-", " ");
    } catch  {
        path = page.url;
    }
    return [
        path,
        page.title,
        page.h1,
        page.description
    ].filter(Boolean).join(" ");
}
function queryPageCoverage(args) {
    const healthyPages = args.pages.filter((page)=>page.healthy !== false);
    const pageTokenSets = healthyPages.map((page)=>new Set(normalizedTokens(pageEvidenceText(page))));
    let totalWeight = 0;
    let weightedCoverage = 0;
    let coveredQueries = 0;
    for (const query of args.queries){
        const tokens = normalizedTokens(query.text);
        if (!tokens.length) continue;
        const weight = Math.max(0.01, Number(query.weight ?? 1));
        totalWeight += weight;
        let best = 0;
        for (const pageTokens of pageTokenSets){
            const matches = tokens.filter((token)=>pageTokens.has(token)).length;
            best = Math.max(best, matches / tokens.length);
        }
        weightedCoverage += weight * best;
        if (best >= 0.5) coveredQueries += 1;
    }
    return {
        coverage: totalWeight > 0 ? clamp01(weightedCoverage / totalWeight) : 0,
        coveredQueries,
        eligibleQueries: args.queries.filter((query)=>normalizedTokens(query.text).length > 0).length
    };
}
function surfaceDisagreement(rows) {
    const bySurface = new Map();
    for (const row of rows){
        const surface = [
            row.provider,
            row.model
        ].filter(Boolean).join(":") || row.measurementMode;
        bySurface.set(surface, [
            ...bySurface.get(surface) ?? [],
            row
        ]);
    }
    const rates = [
        ...bySurface.entries()
    ].map(([surface, observations])=>({
            surface,
            observations: observations.length,
            mentionRate: observations.filter((row)=>row.mentioned).length / Math.max(1, observations.length)
        })).filter((row)=>row.observations >= 2);
    if (rates.length < 2) return {
        disagreement: 0,
        rates
    };
    const values = rates.map((row)=>row.mentionRate);
    return {
        disagreement: Math.max(...values) - Math.min(...values),
        rates: rates.sort((a, b)=>b.mentionRate - a.mentionRate)
    };
}
export function inferRootCauseCandidates(args) {
    const commercial = args.queries.filter(isCommercial);
    const commercialIds = new Set(commercial.map((query)=>query.id));
    const observations = args.observations.filter((row)=>commercialIds.has(row.queryId));
    if (!commercial.length || !observations.length) return [];
    const totalWeight = commercial.reduce((sum, query)=>sum + Math.max(0.01, Number(query.weight ?? 1)), 0);
    let affectedWeight = 0;
    let affectedQueries = 0;
    for (const query of commercial){
        const rows = observations.filter((row)=>row.queryId === query.id);
        if (!rows.length) continue;
        const missRate = rows.filter((row)=>!row.mentioned).length / rows.length;
        if (missRate >= 0.5) {
            affectedQueries += 1;
            affectedWeight += Math.max(0.01, Number(query.weight ?? 1)) * missRate;
        }
    }
    const misses = observations.filter((row)=>!row.mentioned);
    if (!misses.length) return [];
    const recallMissRate = modeMissRate(observations, "recall");
    const groundedMissRate = modeMissRate(observations, "grounded");
    const displacedMisses = misses.filter((row)=>(row.competitors?.length ?? 0) > 0).length;
    const competitorDisplacementRate = displacedMisses / misses.length;
    const grounded = observations.filter((row)=>row.measurementMode === "grounded");
    const sourceRowCounts = new Map();
    let groundedRowsWithCitations = 0;
    for (const row of grounded){
        const rowDomains = new Set((row.citations ?? []).map(domainFromCitation).filter((domain)=>Boolean(domain)));
        if (rowDomains.size) groundedRowsWithCitations += 1;
        for (const domain of rowDomains){
            sourceRowCounts.set(domain, (sourceRowCounts.get(domain) ?? 0) + 1);
        }
    }
    const topSource = [
        ...sourceRowCounts.entries()
    ].sort((a, b)=>b[1] - a[1])[0] ?? null;
    const repeatedGroundedSourceRate = groundedRowsWithCitations && topSource ? Math.min(1, topSource[1] / groundedRowsWithCitations) : 0;
    const citationSourceDiversity = sourceRowCounts.size;
    const modelOrProviderKeys = misses.map((row)=>row.provider || row.model).filter((value)=>Boolean(value));
    const modelsAffected = new Set(modelOrProviderKeys).size;
    const pages = args.firstPartyPages ?? [];
    const firstPartySpecificPageCount = specificFirstPartyPages(pages);
    const pageCoverage = queryPageCoverage({
        queries: commercial,
        pages
    });
    const firstPartyQueryCoveragePct = pct(pageCoverage.coverage);
    const disagreement = surfaceDisagreement(observations);
    const providerDisagreementPct = pct(disagreement.disagreement);
    const affectedCommercialWeightPct = pct(affectedWeight / totalWeight);
    const sampleDepth = clamp01(observations.length / 24);
    const modelBreadth = clamp01(Math.max(modelsAffected, disagreement.rates.length) / 4);
    const crossMode = recallMissRate !== null && groundedMissRate !== null ? 1 : 0.55;
    const evidenceStrength = clamp01(sampleDepth * 0.28 + modelBreadth * 0.18 + competitorDisplacementRate * 0.18 + repeatedGroundedSourceRate * 0.13 + crossMode * 0.1 + (1 - pageCoverage.coverage) * 0.13);
    const baseEvidenceStrength = Math.round(44 + evidenceStrength * 46);
    const broadCausePenalty = providerDisagreementPct >= 45 ? -7 : 0;
    const candidateStrength = (boost, cap)=>Math.min(cap, Math.max(40, baseEvidenceStrength + boost));
    const evidence = [
        `${affectedQueries} commercial queries account for ~${affectedCommercialWeightPct}% of affected portfolio weight.`,
        recallMissRate === null ? null : `Recall miss rate: ${pct(recallMissRate)}%.`,
        groundedMissRate === null ? null : `Grounded miss rate: ${pct(groundedMissRate)}%.`,
        `Competitors replace the target in ${pct(competitorDisplacementRate)}% of missed observations.`,
        `Weighted first-party buyer-query coverage: ${firstPartyQueryCoveragePct}% (${pageCoverage.coveredQueries}/${pageCoverage.eligibleQueries || commercial.length} query patterns have a >=50% title/H1/description/path match).`,
        `Specific healthy first-party category/service pages observed: ${firstPartySpecificPageCount}.`,
        topSource ? `Dominant grounded source: ${topSource[0]} in ${topSource[1]}/${groundedRowsWithCitations} cited grounded observations; source diversity=${citationSourceDiversity}.` : "No stable grounded citation-domain pattern was observed.",
        disagreement.rates.length ? `Provider/model answer-presence disagreement: ${providerDisagreementPct} percentage points across ${disagreement.rates.length} sufficiently sampled surfaces.` : "Provider/model disagreement could not be estimated from sufficiently sampled surfaces."
    ].filter((value)=>Boolean(value));
    const sharedMetrics = {
        affectedCommercialWeightPct,
        affectedQueries,
        recallMissRate,
        groundedMissRate,
        competitorDisplacementRate,
        repeatedGroundedSourceRate,
        modelsAffected,
        firstPartyQueryCoveragePct,
        providerDisagreementPct,
        citationSourceDiversity,
        dominantCitationDomain: topSource?.[0] ?? null
    };
    const candidates = [];
    if (disagreement.rates.length >= 2 && disagreement.disagreement >= 0.45 && disagreement.rates[0].mentionRate >= 0.55 && disagreement.rates[disagreement.rates.length - 1].mentionRate <= 0.25) {
        candidates.push({
            key: "provider_specific_visibility_gap",
            label: "Provider/model-specific visibility gap",
            evidenceStrength: candidateStrength(10, 95),
            evidenceStrengthMethod: "heuristic_evidence_strength_v2",
            confidence: candidateStrength(10, 95),
            ...sharedMetrics,
            evidence,
            recommendedIntervention: "Do not launch a site-wide rewrite. Isolate the weak provider/model surface, compare its recall/grounding behaviour and cited-source pattern against stronger control surfaces, then run one bounded evidence change before comparable remeasurement."
        });
    }
    if (groundedMissRate !== null && groundedMissRate >= 0.5 && competitorDisplacementRate >= 0.35 && repeatedGroundedSourceRate >= 0.3 && pageCoverage.coverage < 0.6) {
        candidates.push({
            key: "weak_category_corroboration",
            label: "Weak category corroboration",
            evidenceStrength: candidateStrength(6 + broadCausePenalty, 94),
            evidenceStrengthMethod: "heuristic_evidence_strength_v2",
            confidence: candidateStrength(6 + broadCausePenalty, 94),
            ...sharedMetrics,
            evidence,
            recommendedIntervention: "Upgrade the first-party category evidence for the affected buyer queries, normalize canonical facts, and then close legitimate corroboration gaps on independent sources that repeatedly appear in grounded answers."
        });
    }
    if (recallMissRate !== null && recallMissRate >= 0.5 && (groundedMissRate === null || recallMissRate - groundedMissRate >= 0.15) && Math.max(modelsAffected, disagreement.rates.length) >= 2) {
        candidates.push({
            key: "weak_model_recall_association",
            label: "Weak model recall association",
            evidenceStrength: candidateStrength(3 + broadCausePenalty, 92),
            evidenceStrengthMethod: "heuristic_evidence_strength_v2",
            confidence: candidateStrength(3 + broadCausePenalty, 92),
            ...sharedMetrics,
            evidence,
            recommendedIntervention: "Strengthen explicit entity-to-category associations, service language and canonical factual consistency, then remeasure the same Recall models and frozen query cohort."
        });
    }
    if (pageCoverage.coverage < 0.5 && (recallMissRate ?? 0) >= 0.45 && (groundedMissRate ?? 0) >= 0.45) {
        candidates.push({
            key: "first_party_category_coverage_gap",
            label: "First-party buyer-query coverage gap",
            evidenceStrength: candidateStrength(4 + broadCausePenalty, 93),
            evidenceStrengthMethod: "heuristic_evidence_strength_v2",
            confidence: candidateStrength(4 + broadCausePenalty, 93),
            ...sharedMetrics,
            evidence,
            recommendedIntervention: "Build or consolidate canonical first-party pages around the actually missed buyer-query language, decision criteria and proof, then verify crawlability and remeasure the same cohort."
        });
    }
    if (!candidates.length) {
        candidates.push({
            key: "multi_surface_visibility_gap",
            label: "Multi-surface commercial visibility gap",
            evidenceStrength: candidateStrength(0, 86),
            evidenceStrengthMethod: "heuristic_evidence_strength_v2",
            confidence: candidateStrength(0, 86),
            ...sharedMetrics,
            evidence,
            recommendedIntervention: "Treat the current pattern as a bounded experiment: isolate the affected query cluster, compare provider and Recall/Grounded evidence, implement one scoped change set and remeasure the identical cohort."
        });
    }
    const mentionedCommercialObservations = observations.filter((row)=>row.mentioned).length;
    const contradictoryEvidence = [
        mentionedCommercialObservations ? `The target was still present in ${mentionedCommercialObservations} commercial observation${mentionedCommercialObservations === 1 ? "" : "s"}; this pattern is not a universal absence.` : null,
        recallMissRate === null || groundedMissRate === null ? "Only one measurement mode is available, so Recall-vs-Grounded corroboration remains untested." : null,
        observations.length < 20 ? `Only ${observations.length} commercial observations are available; evidence strength is capped by sample depth.` : null,
        firstPartyQueryCoveragePct >= 70 ? `First-party weighted buyer-query coverage is already ${firstPartyQueryCoveragePct}%, which weakens a broad content-coverage explanation.` : null,
        providerDisagreementPct >= 45 ? `Provider/model disagreement is ${providerDisagreementPct} percentage points, so a universal site-level explanation may be too broad.` : null
    ].filter((value)=>Boolean(value));
    const mechanismByKey = {
        weak_category_corroboration: "AI systems may have too little mutually consistent first-party and independent category evidence to connect the entity with this buyer need.",
        weak_model_recall_association: "The entity-to-category association may be insufficiently explicit or consistent for recall-oriented model surfaces.",
        first_party_category_coverage_gap: "Important buyer language may not be represented strongly enough on accessible canonical first-party surfaces that clearly state scope and proof.",
        provider_specific_visibility_gap: "The weak result may be specific to one provider/model's retrieval, grounding or recall behaviour rather than a universal website/entity problem.",
        multi_surface_visibility_gap: "The observed gap may arise from a mix of first-party coverage, source evidence and provider-surface differences; the current evidence does not isolate one cause."
    };
    const falsificationByKey = {
        weak_category_corroboration: "This hypothesis is weakened if first-party buyer-query coverage and relevant independent corroboration are already strong, or if the same frozen cohort remains unchanged after verified evidence improvements.",
        weak_model_recall_association: "This hypothesis is weakened if verified entity/category language changes do not move comparable Recall results while Grounded evidence remains stable.",
        first_party_category_coverage_gap: "This hypothesis is weakened if the affected buyer queries already map strongly to accessible canonical pages and repeated comparable measurements still show the same gap.",
        provider_specific_visibility_gap: "This hypothesis is weakened if the provider/model gap disappears on the same frozen cohort without a provider-specific change, or if all sufficiently sampled surfaces converge on the same weak pattern.",
        multi_surface_visibility_gap: "This hypothesis is weakened if provider-level comparable measurements converge on a more specific pattern than the aggregate, or if the frozen query cohort no longer reproduces the gap."
    };
    return candidates.map((candidate)=>({
            ...candidate,
            supportingEvidence: candidate.evidence,
            contradictingEvidence: contradictoryEvidence,
            possibleMechanism: mechanismByKey[candidate.key],
            falsification: falsificationByKey[candidate.key],
            measurementToChangeConclusion: "Use the same frozen query cohort, provider/model, prompt version and repeat protocol after implementation verification. Preserve at least one unaffected provider/model as a control when surfaces disagree. Treat overlapping uncertainty bands, provider disagreement or missing implementation evidence as INCONCLUSIVE."
        })).sort((a, b)=>b.evidenceStrength - a.evidenceStrength);
}
export function strongestRootCauseCandidate(args) {
    return inferRootCauseCandidates(args)[0] ?? null;
}
