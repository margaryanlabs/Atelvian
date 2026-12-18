// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/paidDemandIntelligence.ts · Regenerate via scripts/import-promptence.mjs
const clamp01 = (value)=>Math.max(0, Math.min(1, value));
const n = (value, fallback = 0)=>clamp01(Number.isFinite(Number(value)) ? Number(value) : fallback);
const positive = (value)=>{
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};
export function derivePaidEfficiency(economics) {
    if (!economics) return null;
    const scores = [];
    const roas = positive(economics.roas);
    const targetRoas = positive(economics.targetRoas);
    if (roas !== null && targetRoas !== null) scores.push(clamp01(roas / targetRoas));
    const cpc = positive(economics.cpc);
    const maxCpc = positive(economics.maxCpc);
    if (cpc !== null && maxCpc !== null) scores.push(clamp01(maxCpc / cpc));
    const conversionRate = positive(economics.conversionRate);
    const targetConversionRate = positive(economics.targetConversionRate);
    if (conversionRate !== null && targetConversionRate !== null) scores.push(clamp01(conversionRate / targetConversionRate));
    const spend = positive(economics.spend);
    const conversions = positive(economics.conversions);
    const maxCpa = positive(economics.maxCpa);
    if (spend !== null && conversions !== null && maxCpa !== null) {
        const cpa = spend / conversions;
        if (cpa > 0) scores.push(clamp01(maxCpa / cpa));
    }
    if (!scores.length) return null;
    return Number((scores.reduce((sum, score)=>sum + score, 0) / scores.length).toFixed(4));
}
export function assessPaidDemand(signal) {
    const commercialIntent = n(signal.commercialIntent);
    const organicVisibility = n(signal.organicVisibility);
    const organicDeficit = 1 - organicVisibility;
    const competitorPressure = n(signal.competitorPressure);
    const evidenceConfidence = n(signal.evidenceConfidence);
    const conversionReadiness = n(signal.conversionReadiness, 0.5);
    const paidAvailability = n(signal.paidAvailability, 0);
    const paidEfficiency = signal.paidEfficiency == null ? derivePaidEfficiency(signal.paidEconomics) : n(signal.paidEfficiency, 0);
    const paidEfficiencyForOpportunity = paidEfficiency ?? 0.5;
    const paidEvidenceConfidence = n(signal.paidEvidenceConfidence, 0);
    const paidOutcomeVerified = Boolean(signal.paidOutcomeVerified);
    const organicOpportunityScore = Math.round(clamp01(commercialIntent * 0.3 + organicDeficit * 0.28 + competitorPressure * 0.2 + evidenceConfidence * 0.14 + conversionReadiness * 0.08) * 100);
    const paidOpportunityScore = Math.round(clamp01(commercialIntent * 0.24 + organicDeficit * 0.18 + competitorPressure * 0.14 + paidAvailability * 0.14 + paidEvidenceConfidence * 0.12 + paidEfficiencyForOpportunity * 0.08 + conversionReadiness * 0.06 + evidenceConfidence * 0.04) * 100);
    const confidence = evidenceConfidence >= 0.72 ? "high" : evidenceConfidence >= 0.42 ? "medium" : "low";
    const paidChannelVerified = paidAvailability >= 0.5 && paidEvidenceConfidence >= 0.5 && paidOutcomeVerified;
    const scaleEligible = confidence !== "low" && evidenceConfidence >= 0.55 && paidChannelVerified && paidEfficiency !== null && paidEfficiency >= 0.8;
    const paidEconomicsNotBad = paidEfficiency === null || paidEfficiency >= 0.6;
    const testEligible = confidence !== "low" && commercialIntent >= 0.65 && evidenceConfidence >= 0.55 && organicDeficit >= 0.35 && competitorPressure >= 0.35 && paidOpportunityScore >= 55 && paidEconomicsNotBad;
    let decision = "monitor";
    if (confidence !== "low" && commercialIntent >= 0.55) {
        if (scaleEligible && organicOpportunityScore >= 60 && paidOpportunityScore >= 60) {
            decision = "hybrid_scale";
        } else if (scaleEligible && paidOpportunityScore >= 62 && paidOpportunityScore >= organicOpportunityScore + 8) {
            decision = "buy_scale";
        } else if (testEligible && !scaleEligible) {
            decision = "test_paid";
        } else if (organicOpportunityScore >= 58) {
            decision = "earn";
        }
    }
    const rationale = [
        `Commercial intent: ${Math.round(commercialIntent * 100)}%`,
        `Observed organic deficit: ${Math.round(organicDeficit * 100)}%`,
        `Observed competitor pressure: ${Math.round(competitorPressure * 100)}%`,
        `Measurement confidence: ${confidence}`
    ];
    rationale.push(paidChannelVerified ? `Paid-channel evidence: verified at ${Math.round(paidEvidenceConfidence * 100)}% confidence with observed outcome` : `Paid-channel evidence: not verified for allocation (confidence ${Math.round(paidEvidenceConfidence * 100)}%, outcome ${paidOutcomeVerified ? "observed" : "not observed"})`);
    if (paidEfficiency !== null) rationale.push(`Target-relative paid efficiency: ${Math.round(paidEfficiency * 100)}%`);
    else if (signal.paidEconomics) rationale.push("Paid economics: observed, but no explicit target ROAS/CPA/CPC/CVR is configured; scaling stays locked.");
    const requiresBudgetApproval = decision === "test_paid";
    if (requiresBudgetApproval) rationale.push("Paid experiment guardrail: TEST_PAID requires an explicit bounded budget approval before any spend can execute.");
    return {
        decision,
        paidOpportunityScore,
        organicOpportunityScore,
        confidence,
        paidEfficiency,
        scaleEligible,
        requiresBudgetApproval,
        rationale
    };
}
export function prioritizePaidDemand(candidates) {
    return [
        ...candidates
    ].sort((a, b)=>{
        const aScore = Math.max(a.assessment.paidOpportunityScore, a.assessment.organicOpportunityScore);
        const bScore = Math.max(b.assessment.paidOpportunityScore, b.assessment.organicOpportunityScore);
        if (bScore !== aScore) return bScore - aScore;
        return b.assessment.paidOpportunityScore - a.assessment.paidOpportunityScore;
    });
}
