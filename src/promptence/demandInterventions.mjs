// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/demandInterventions.ts · Regenerate via scripts/import-promptence.mjs
function normalizedCommercialIntentShare(value) {
    if (!Number.isFinite(value) || value <= 0) return 0;
    return value > 1 ? Math.min(1, value / 100) : Math.min(1, value);
}
function hasCommercialPressure(cluster) {
    return normalizedCommercialIntentShare(cluster.commercialIntentShare) >= 0.5;
}
function baseIntervention(cluster) {
    const leader = cluster.leader?.name;
    const severeGap = (cluster.shareOfDemand ?? 0) < 20;
    const commercialIntentShare = normalizedCommercialIntentShare(cluster.commercialIntentShare);
    if (commercialIntentShare >= 0.7 && severeGap) {
        return {
            title: `Recover high-intent demand in ${cluster.cluster}`,
            type: "conversion",
            rationale: leader ? `${leader} currently captures more observed buyer-intent answers in this cluster while Promptence measures a weak brand share.` : "This cluster carries strong buyer intent but the brand captures little observed AI demand.",
            actions: [
                "Create or rebuild the primary revenue page for this demand cluster.",
                "Align page title, entity language, proof and service scope with the winning buyer questions.",
                "Add explicit commercial proof: pricing cues, use cases, outcomes, reviews and a clear conversion path.",
                "Remeasure the same query set after the intervention window."
            ],
            expectedImpact: "Increase high-intent AI mentions and reduce competitor capture on purchase-adjacent questions."
        };
    }
    if (cluster.leader && commercialIntentShare >= 0.4) {
        return {
            title: `Close competitor gap vs ${cluster.leader.name}`,
            type: "authority",
            rationale: `${cluster.leader.name} is the current observed leader in ${cluster.cluster}; the gap is commercially relevant and repeatedly measured.`,
            actions: [
                "Compare the winning competitor's entity, content depth, third-party proof and citation footprint.",
                "Publish missing decision-stage comparison and alternative content without copying competitor language.",
                "Acquire corroborating third-party references from trusted category sources.",
                "Remeasure with the same provider, query set and repeat count for a clean before/after comparison."
            ],
            expectedImpact: "Improve competitive answer inclusion and reduce leader dominance within the measured cluster."
        };
    }
    if (hasCommercialPressure(cluster)) {
        return {
            title: `Strengthen commercial coverage for ${cluster.cluster}`,
            type: "content",
            rationale: "The cluster has meaningful buyer intent but insufficient observed demand capture.",
            actions: [
                "Map unanswered buyer questions to one canonical page or tightly linked content set.",
                "Add concrete entities, service details, differentiators, proof and FAQs that answer the measured questions directly.",
                "Ensure schema and internal links reinforce the same company/service identity.",
                "Remeasure after indexing and evidence propagation."
            ],
            expectedImpact: "Raise qualified answer coverage before expanding into lower-intent content."
        };
    }
    return {
        title: `Build evidence depth for ${cluster.cluster}`,
        type: "citation",
        rationale: "The opportunity is measurable, but commercial pressure is lower; prioritize durable evidence before aggressive conversion work.",
        actions: [
            "Improve canonical entity clarity and supporting source consistency.",
            "Add authoritative first-party evidence for the topic cluster.",
            "Pursue relevant third-party citations and reviews where competitors are repeatedly referenced.",
            "Keep the same measurement methodology for the follow-up run."
        ],
        expectedImpact: "Increase answer trust signals and create a stronger base for future commercial demand capture."
    };
}
function diagnosisIntervention(cluster, rootCause) {
    const leader = cluster.leader?.name;
    const verification = rootCause.measurementToChangeConclusion ?? "Remeasure the frozen query cohort with the same provider/model and repeat protocol after verified implementation.";
    switch(rootCause.key){
        case "weak_category_corroboration":
            return {
                title: `Build corroborated category evidence for ${cluster.cluster}`,
                type: "authority",
                rationale: `${rootCause.label} is the strongest current hypothesis (evidence strength ${rootCause.evidenceStrength}/100). ` + (leader ? `${leader} is also the observed competitor leader, so the plan should close the evidence gap rather than just publish more generic content.` : "The measured pattern points to an evidence gap across first-party and grounded sources rather than a generic visibility problem."),
                actions: [
                    "Create or upgrade the canonical category/service page so the buyer need, company identity, scope, proof and offer are explicit in one authoritative first-party surface.",
                    "Map the domains repeatedly cited in grounded answers and separate legitimate source gaps from sources the company cannot or should not influence.",
                    "Fix factual inconsistency across the company site, profiles and structured data before pursuing new third-party corroboration.",
                    "Earn or update legitimate independent references on relevant category sources that already appear in the measured evidence.",
                    verification
                ],
                expectedImpact: "Increase corroborated category association across grounded answers while preserving a clean before/after evidence trail."
            };
        case "weak_model_recall_association":
            return {
                title: `Strengthen entity-to-category recall for ${cluster.cluster}`,
                type: "entity",
                rationale: `${rootCause.label} is the strongest current hypothesis (evidence strength ${rootCause.evidenceStrength}/100). The intervention should strengthen explicit entity associations rather than treat this as a generic content-volume problem.`,
                actions: [
                    "Define one canonical company identity and one explicit category/service statement used consistently across About, service and high-intent pages.",
                    "Align titles, headings, internal links and structured facts so the entity-to-category relationship is stated directly instead of implied.",
                    "Remove conflicting naming, duplicated service labels and ambiguous positioning that can fragment model recall.",
                    "Add concise first-party proof and category-specific facts on the pages most relevant to the affected buyer-intent cohort.",
                    verification
                ],
                expectedImpact: "Improve recall-oriented model association with the measured category without relying on unsupported ranking claims."
            };
        case "first_party_category_coverage_gap":
            return {
                title: `Close first-party coverage gaps for ${cluster.cluster}`,
                type: "content",
                rationale: `${rootCause.label} is the strongest current hypothesis (evidence strength ${rootCause.evidenceStrength}/100). Weighted first-party buyer-query coverage is only ${rootCause.firstPartyQueryCoveragePct}%, so the next change should close observed information gaps before investing in broader authority work.`,
                actions: [
                    "Create a dedicated canonical page for the affected category/service instead of spreading the topic across generic pages.",
                    "Cover the measured decision criteria: scope, who it is for, differentiation, process, proof, pricing or qualification cues where appropriate, and concrete FAQs.",
                    "Connect the page to the company entity with internal links, breadcrumbs and applicable structured data.",
                    "Verify the page is crawlable, canonical, rendered and publicly reachable before counting implementation as complete.",
                    verification
                ],
                expectedImpact: "Increase first-party coverage of the exact buyer-intent cohort and create a stronger evidence surface for later grounded and recall measurements."
            };
        case "provider_specific_visibility_gap":
            return {
                title: `Isolate provider-specific visibility loss in ${cluster.cluster}`,
                type: "entity",
                rationale: `${rootCause.label} is the strongest current hypothesis (evidence strength ${rootCause.evidenceStrength}/100). The measured provider/model spread is ${rootCause.providerDisagreementPct} percentage points, so a broad site-wide rewrite would destroy diagnostic clarity.`,
                actions: [
                    "Split the frozen cohort by provider/model and identify the weak surface plus at least one stronger control surface.",
                    "Compare Recall vs Grounded behavior, citation domains and competitor displacement for the weak surface before changing the website.",
                    rootCause.dominantCitationDomain ? `Inspect whether ${rootCause.dominantCitationDomain} or another repeated source explains the weak grounded path; do not manufacture or buy citations.` : "Inspect whether retrieval/source behavior explains the weak grounded path before assuming a first-party content problem.",
                    "Approve one bounded evidence change only when it maps to a shared factual or coverage gap; avoid simultaneous content, schema and authority rewrites.",
                    verification
                ],
                expectedImpact: "Determine whether the gap is provider-specific or universal while preserving a control surface and an interpretable before/after result."
            };
        case "multi_surface_visibility_gap":
            return {
                title: `Isolate and repair the multi-surface gap in ${cluster.cluster}`,
                type: "content",
                rationale: `${rootCause.label} is the strongest current hypothesis (evidence strength ${rootCause.evidenceStrength}/100), but the evidence does not isolate one causal mechanism. The safest intervention is a bounded experiment rather than a broad rewrite.`,
                actions: [
                    "Split the affected cohort by provider/model and Recall vs Grounded behaviour before choosing the intervention surface.",
                    "Choose one bounded first-party change tied to the strongest repeated gap; do not combine unrelated content, schema and authority changes into one experiment.",
                    "Record the exact changed pages, implementation timestamp and verification evidence so the follow-up remains attributable.",
                    "Keep provider disagreement visible instead of collapsing all surfaces into one score.",
                    verification
                ],
                expectedImpact: "Turn an ambiguous aggregate visibility gap into a smaller falsifiable experiment with interpretable provider-level follow-up evidence."
            };
    }
}
export function recommendIntervention(cluster) {
    return baseIntervention(cluster);
}
export function recommendInterventionForDiagnosis(cluster, rootCause) {
    return rootCause ? diagnosisIntervention(cluster, rootCause) : baseIntervention(cluster);
}
export function commercialIntentShareFraction(cluster) {
    return normalizedCommercialIntentShare(cluster.commercialIntentShare);
}
