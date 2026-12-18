// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/measurementIntelligence.ts · Regenerate via scripts/import-promptence.mjs
import { observationRateInterval, posteriorRepeatability } from "./measurementUncertainty.mjs";
export function observationClassification(row) {
    const raw = row.raw;
    if (!raw || typeof raw !== "object" || !("answerClassification" in raw)) return null;
    const value = String(raw.answerClassification ?? "");
    return [
        "target_mentioned",
        "other_companies_named",
        "no_companies_named",
        "abstained"
    ].includes(value) ? value : null;
}
export function isComparableObservation(row) {
    const classification = observationClassification(row);
    return classification === null || classification === "target_mentioned" || classification === "other_companies_named";
}
const clamp = (n, min = 0, max = 100)=>Math.max(min, Math.min(max, n));
export function summarizeObservations(rows) {
    const repeats = rows.length;
    if (!repeats) {
        return {
            repeats: 0,
            comparableRepeats: 0,
            abstentions: 0,
            mentions: 0,
            mentionRate: 0,
            citations: 0,
            citationRate: 0,
            medianPosition: null,
            competitorFrequency: {},
            repeatabilityScore: null,
            repeatability: posteriorRepeatability(0, 0),
            stabilityScore: 0,
            mentionInterval: observationRateInterval(0, 0),
            citationInterval: observationRateInterval(0, 0),
            evidenceState: "insufficient",
            outcome: "unmeasured",
            confidence: "low"
        };
    }
    const comparableRows = rows.filter(isComparableObservation);
    const comparableRepeats = comparableRows.length;
    const abstentions = rows.filter((row)=>observationClassification(row) === "abstained").length;
    const mentions = comparableRows.filter((r)=>r.target_mentioned).length;
    const citations = comparableRows.filter((r)=>r.target_cited).length;
    const mentionRate = comparableRepeats ? mentions / comparableRepeats : 0;
    const citationRate = comparableRepeats ? citations / comparableRepeats : 0;
    const positions = comparableRows.map((r)=>r.target_position).filter((v)=>typeof v === "number").sort((a, b)=>a - b);
    const medianPosition = positions.length ? positions.length % 2 ? positions[Math.floor(positions.length / 2)] ?? null : ((positions[positions.length / 2 - 1] ?? 0) + (positions[positions.length / 2] ?? 0)) / 2 : null;
    const competitorFrequency = {};
    for (const row of comparableRows){
        const items = Array.isArray(row.competitor_mentions) ? row.competitor_mentions : [];
        for (const item of items){
            const name = typeof item === "string" ? item : typeof item === "object" && item && "name" in item ? String(item.name) : null;
            if (!name) continue;
            competitorFrequency[name] = (competitorFrequency[name] ?? 0) + 1;
        }
    }
    const mentionInterval = observationRateInterval(mentions, comparableRepeats);
    const citationInterval = observationRateInterval(citations, comparableRepeats);
    const repeatability = posteriorRepeatability(mentions, comparableRepeats);
    const repeatabilityScore = repeatability.score;
    const stabilityScore = clamp(Math.round(repeatabilityScore ?? 0));
    const evidenceState = mentionInterval.evidenceState;
    const competitorMax = Math.max(0, ...Object.values(competitorFrequency));
    const competitorRate = comparableRepeats ? competitorMax / comparableRepeats : 0;
    const outcome = comparableRepeats === 0 ? "unmeasured" : mentionRate >= 0.67 && mentionRate >= competitorRate ? "win" : mentionRate >= 0.34 ? "contested" : "loss";
    const confidence = evidenceState === "stable" && stabilityScore >= 50 ? "high" : evidenceState === "directional" ? "medium" : "low";
    return {
        repeats,
        comparableRepeats,
        abstentions,
        mentions,
        mentionRate,
        citations,
        citationRate,
        medianPosition,
        competitorFrequency,
        repeatabilityScore,
        repeatability,
        stabilityScore,
        mentionInterval,
        citationInterval,
        evidenceState,
        outcome,
        confidence
    };
}
export function aggregateVisibilityScore(summaries, weights) {
    if (!summaries.length) return null;
    let weighted = 0;
    let total = 0;
    summaries.forEach((s, i)=>{
        if (s.outcome === "unmeasured" || s.comparableRepeats === 0) return;
        const weight = Math.max(0.1, weights?.[i] ?? 1);
        const score = s.mentionRate * 70 + s.citationRate * 20 + (s.medianPosition ? Math.max(0, 10 - (s.medianPosition - 1) * 2) : 0);
        weighted += score * weight;
        total += weight;
    });
    return total ? Math.round(weighted / total) : null;
}
