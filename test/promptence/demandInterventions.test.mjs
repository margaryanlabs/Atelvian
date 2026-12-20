// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/demandInterventions.test.ts · Regenerate via scripts/import-promptence.mjs
import { describe, expect, test } from "../../scripts/promptence-test-assert.mjs";
import { commercialIntentShareFraction, recommendIntervention, recommendInterventionForDiagnosis } from "../../src/promptence/demandInterventions.mjs";
function score(overrides = {}) {
    return {
        cluster: "AI visibility software",
        queries: 20,
        repeats: 60,
        weightedDemand: 20,
        ownMentions: 4,
        competitorMentions: {
            CompetitorA: 18
        },
        shareOfDemand: 12,
        commercialIntentShare: 0.82,
        confidence: "high",
        leader: {
            name: "CompetitorA",
            mentions: 18
        },
        opportunityScore: 88,
        ...overrides
    };
}
function cause(key) {
    return {
        key,
        label: key.replaceAll("_", " "),
        evidenceStrength: 82,
        evidenceStrengthMethod: "heuristic_evidence_strength_v2",
        confidence: 82,
        affectedCommercialWeightPct: 76,
        affectedQueries: 12,
        recallMissRate: 0.7,
        groundedMissRate: 0.65,
        competitorDisplacementRate: 0.8,
        repeatedGroundedSourceRate: 0.5,
        modelsAffected: 3,
        firstPartyQueryCoveragePct: 35,
        providerDisagreementPct: 55,
        citationSourceDiversity: 4,
        dominantCitationDomain: "reviews.example",
        supportingEvidence: [
            "Repeated miss across the frozen cohort."
        ],
        contradictingEvidence: [],
        possibleMechanism: "Test mechanism",
        falsification: "Comparable remeasurement does not reproduce the expected movement.",
        measurementToChangeConclusion: "Remeasure the same frozen cohort with the same provider/model and repeat protocol.",
        evidence: [
            "Repeated miss across the frozen cohort."
        ],
        recommendedIntervention: "Run a bounded evidence-backed intervention."
    };
}
describe("demand intervention intelligence", ()=>{
    test("treats canonical commercialIntentShare as a 0..1 fraction", ()=>{
        expect(commercialIntentShareFraction(score({
            commercialIntentShare: 0.82
        }))).toBe(0.82);
        const blueprint = recommendIntervention(score({
            commercialIntentShare: 0.82,
            shareOfDemand: 12
        }));
        expect(blueprint.type).toBe("conversion");
        expect(blueprint.title).toContain("Recover high-intent demand");
    });
    test("keeps compatibility with legacy percentage-shaped values", ()=>{
        expect(commercialIntentShareFraction(score({
            commercialIntentShare: 42
        }))).toBe(0.42);
        const blueprint = recommendIntervention(score({
            commercialIntentShare: 42,
            shareOfDemand: 35
        }));
        expect(blueprint.type).toBe("authority");
        expect(blueprint.title).toContain("CompetitorA");
    });
    test("turns first-party coverage diagnosis into a content-specific blueprint", ()=>{
        const blueprint = recommendInterventionForDiagnosis(score(), cause("first_party_category_coverage_gap"));
        expect(blueprint.type).toBe("content");
        expect(blueprint.title).toContain("first-party coverage");
        expect(blueprint.actions.join(" ")).toContain("dedicated canonical page");
        expect(blueprint.actions.join(" ")).toContain("same frozen cohort");
    });
    test("turns recall association diagnosis into an entity intervention", ()=>{
        const blueprint = recommendInterventionForDiagnosis(score(), cause("weak_model_recall_association"));
        expect(blueprint.type).toBe("entity");
        expect(blueprint.actions.join(" ")).toContain("canonical company identity");
    });
    test("turns provider disagreement into an isolated control-surface experiment", ()=>{
        const blueprint = recommendInterventionForDiagnosis(score(), cause("provider_specific_visibility_gap"));
        expect(blueprint.title).toContain("provider-specific");
        expect(blueprint.rationale).toContain("55 percentage points");
        expect(blueprint.actions.join(" ")).toContain("control surface");
        expect(blueprint.actions.join(" ")).toContain("reviews.example");
    });
    test("keeps ambiguous multi-surface diagnosis bounded and falsifiable", ()=>{
        const blueprint = recommendInterventionForDiagnosis(score(), cause("multi_surface_visibility_gap"));
        expect(blueprint.actions.join(" ")).toContain("one bounded first-party change");
        expect(blueprint.actions.join(" ")).toContain("provider disagreement");
    });
});
