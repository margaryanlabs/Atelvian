// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/demandIntelligence.ts · Regenerate via scripts/import-promptence.mjs
const clamp = (value, min = 0, max = 100)=>Math.max(min, Math.min(max, value));
const isCommercial = (query)=>query.intent === "commercial" || query.intent === "transactional" || query.funnelStage === "decision" || query.funnelStage === "conversion" || query.funnelStage === "purchase";
export function buildDemandClusters(queries, observations) {
    const observationsByQuery = new Map();
    for (const observation of observations){
        observationsByQuery.set(observation.queryId, [
            ...observationsByQuery.get(observation.queryId) ?? [],
            observation
        ]);
    }
    const groups = new Map();
    for (const query of queries){
        const cluster = query.cluster.trim() || "Unclustered";
        groups.set(cluster, [
            ...groups.get(cluster) ?? [],
            query
        ]);
    }
    const scores = [];
    for (const [cluster, clusterQueries] of groups.entries()){
        let repeats = 0;
        let ownMentions = 0;
        let weightedDemand = 0;
        let commercialWeight = 0;
        const competitorMentions = {};
        for (const query of clusterQueries){
            const rows = observationsByQuery.get(query.id) ?? [];
            const queryWeight = Math.max(0.1, query.weight ?? 1);
            const demand = Math.max(0, query.estimatedDemand ?? 1) * queryWeight;
            weightedDemand += demand;
            if (isCommercial(query)) commercialWeight += demand;
            repeats += rows.length;
            ownMentions += rows.filter((row)=>row.targetMentioned).length;
            for (const row of rows){
                for (const competitor of row.competitors ?? []){
                    const name = competitor.trim();
                    if (!name) continue;
                    competitorMentions[name] = (competitorMentions[name] ?? 0) + 1;
                }
            }
        }
        const answerPresence = repeats > 0 ? Math.round(ownMentions / repeats * 1000) / 10 : null;
        const competitorTotal = Object.values(competitorMentions).reduce((sum, value)=>sum + value, 0);
        const visibleNamedEntityEvents = ownMentions + competitorTotal;
        const namedEntityShare = visibleNamedEntityEvents > 0 ? Math.round(ownMentions / visibleNamedEntityEvents * 1000) / 10 : null;
        const shareOfDemand = namedEntityShare;
        const leaderEntry = Object.entries(competitorMentions).sort((a, b)=>b[1] - a[1])[0];
        const leader = leaderEntry ? {
            name: leaderEntry[0],
            mentions: leaderEntry[1]
        } : null;
        const commercialIntentShare = weightedDemand > 0 ? commercialWeight / weightedDemand : 0;
        const repeatConfidence = repeats >= clusterQueries.length * 5 ? 1 : repeats >= clusterQueries.length * 3 ? 0.72 : repeats > 0 ? 0.4 : 0;
        const presenceGap = answerPresence === null ? 1 : (100 - answerPresence) / 100;
        const competitionPressure = leader && repeats ? Math.min(1, leader.mentions / repeats) : 0;
        const opportunityScore = Math.round(clamp((presenceGap * 0.45 + commercialIntentShare * 0.3 + competitionPressure * 0.15 + repeatConfidence * 0.1) * 100));
        const confidence = repeats >= clusterQueries.length * 5 ? "high" : repeats >= clusterQueries.length * 3 ? "medium" : "low";
        scores.push({
            cluster,
            queries: clusterQueries.length,
            repeats,
            weightedDemand: Math.round(weightedDemand * 100) / 100,
            ownMentions,
            competitorMentions,
            answerPresence,
            namedEntityShare,
            shareOfDemand,
            commercialIntentShare: Math.round(commercialIntentShare * 1000) / 10,
            confidence,
            leader,
            opportunityScore
        });
    }
    return scores.sort((a, b)=>b.opportunityScore - a.opportunityScore);
}
export function buildAnswerPresenceSummary(clusters) {
    const measured = clusters.filter((cluster)=>cluster.answerPresence != null && cluster.repeats > 0);
    if (!measured.length) {
        return {
            answerPresence: null,
            measuredClusters: 0,
            totalClusters: clusters.length,
            topOpportunity: clusters[0] ?? null,
            confidence: "low"
        };
    }
    const weightedTotal = measured.reduce((sum, cluster)=>sum + Math.max(1, cluster.weightedDemand), 0);
    const presence = measured.reduce((sum, cluster)=>sum + (cluster.answerPresence ?? 0) * Math.max(1, cluster.weightedDemand), 0) / weightedTotal;
    const highConfidence = measured.filter((cluster)=>cluster.confidence === "high").length;
    const mediumOrHigh = measured.filter((cluster)=>cluster.confidence !== "low").length;
    const confidence = highConfidence >= Math.ceil(measured.length * 0.6) ? "high" : mediumOrHigh >= Math.ceil(measured.length * 0.6) ? "medium" : "low";
    return {
        answerPresence: Math.round(presence * 10) / 10,
        measuredClusters: measured.length,
        totalClusters: clusters.length,
        topOpportunity: clusters[0] ?? null,
        confidence
    };
}
export function buildShareOfDemandSummary(clusters) {
    const measured = clusters.filter((cluster)=>cluster.shareOfDemand !== null && cluster.repeats > 0);
    if (!measured.length) {
        return {
            shareOfDemand: null,
            measuredClusters: 0,
            totalClusters: clusters.length,
            topOpportunity: clusters[0] ?? null,
            confidence: "low"
        };
    }
    const weightedTotal = measured.reduce((sum, cluster)=>sum + Math.max(1, cluster.weightedDemand), 0);
    const share = measured.reduce((sum, cluster)=>sum + (cluster.shareOfDemand ?? 0) * Math.max(1, cluster.weightedDemand), 0) / weightedTotal;
    const highConfidence = measured.filter((cluster)=>cluster.confidence === "high").length;
    const mediumOrHigh = measured.filter((cluster)=>cluster.confidence !== "low").length;
    const confidence = highConfidence >= Math.ceil(measured.length * 0.6) ? "high" : mediumOrHigh >= Math.ceil(measured.length * 0.6) ? "medium" : "low";
    return {
        shareOfDemand: Math.round(share * 10) / 10,
        measuredClusters: measured.length,
        totalClusters: clusters.length,
        topOpportunity: clusters[0] ?? null,
        confidence
    };
}
export function rankRevenueOpportunities(clusters, limit = 10) {
    return clusters.filter((cluster)=>cluster.repeats > 0).sort((a, b)=>b.opportunityScore - a.opportunityScore).slice(0, limit).map((cluster, index)=>({
            rank: index + 1,
            cluster: cluster.cluster,
            opportunityScore: cluster.opportunityScore,
            answerPresence: cluster.answerPresence,
            namedEntityShare: cluster.namedEntityShare,
            shareOfDemand: cluster.shareOfDemand,
            commercialIntentShare: cluster.commercialIntentShare,
            leader: cluster.leader,
            confidence: cluster.confidence
        }));
}
