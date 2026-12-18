// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/paidDemandIntelligence.test.ts · Regenerate via scripts/import-promptence.mjs
import { describe, expect, it } from "../../scripts/promptence-test-assert.mjs";
import { assessPaidDemand, derivePaidEfficiency, prioritizePaidDemand } from "../../src/promptence/paidDemandIntelligence.mjs";
describe("paidDemandIntelligence", ()=>{
    it("allows hybrid scale only when paid outcome and target-relative economics are verified", ()=>{
        const result = assessPaidDemand({
            commercialIntent: 0.9,
            organicVisibility: 0.1,
            competitorPressure: 0.85,
            evidenceConfidence: 0.9,
            conversionReadiness: 0.8,
            paidAvailability: 0.9,
            paidEvidenceConfidence: 0.9,
            paidOutcomeVerified: true,
            paidEconomics: {
                roas: 4,
                targetRoas: 3,
                cpc: 2,
                maxCpc: 3,
                conversionRate: 0.08,
                targetConversionRate: 0.05,
                conversions: 6,
                spend: 300,
                maxCpa: 75
            }
        });
        expect(result.decision).toBe("hybrid_scale");
        expect(result.paidOpportunityScore).toBeGreaterThanOrEqual(60);
        expect(result.organicOpportunityScore).toBeGreaterThanOrEqual(60);
        expect(result.confidence).toBe("high");
    });
    it("can recommend a bounded paid experiment before a paid outcome exists", ()=>{
        const result = assessPaidDemand({
            commercialIntent: 0.95,
            organicVisibility: 0.05,
            competitorPressure: 0.9,
            evidenceConfidence: 0.9,
            paidAvailability: 0,
            paidEvidenceConfidence: 0,
            paidOutcomeVerified: false
        });
        expect(result.decision).toBe("test_paid");
        expect(result.requiresBudgetApproval).toBe(true);
        expect(result.scaleEligible).toBe(false);
    });
    it("does not recommend buying when evidence confidence is weak", ()=>{
        const result = assessPaidDemand({
            commercialIntent: 0.95,
            organicVisibility: 0.05,
            competitorPressure: 0.9,
            evidenceConfidence: 0.2,
            paidAvailability: 1,
            paidEfficiency: 1,
            paidEvidenceConfidence: 0.9,
            paidOutcomeVerified: true
        });
        expect(result.decision).toBe("monitor");
        expect(result.confidence).toBe("low");
        expect(result.scaleEligible).toBe(false);
    });
    it("can prefer earn when organic opportunity is stronger than paid opportunity", ()=>{
        const result = assessPaidDemand({
            commercialIntent: 0.8,
            organicVisibility: 0.12,
            competitorPressure: 0.72,
            evidenceConfidence: 0.84,
            conversionReadiness: 0.7,
            paidAvailability: 0.05,
            paidEfficiency: 0.25,
            paidEvidenceConfidence: 0.2,
            paidOutcomeVerified: false
        });
        expect(result.decision).toBe("earn");
        expect(result.organicOpportunityScore).toBeGreaterThan(result.paidOpportunityScore);
        expect(result.scaleEligible).toBe(false);
    });
    it("refuses scale when paid outcomes exist but economic targets are missing", ()=>{
        const result = assessPaidDemand({
            commercialIntent: 0.95,
            organicVisibility: 0.08,
            competitorPressure: 0.9,
            evidenceConfidence: 0.9,
            paidAvailability: 1,
            paidEvidenceConfidence: 0.9,
            paidOutcomeVerified: true,
            paidEconomics: {
                roas: 5,
                cpc: 2,
                conversionRate: 0.08,
                conversions: 8,
                spend: 500
            }
        });
        expect(result.scaleEligible).toBe(false);
        expect(result.paidEfficiency).toBeNull();
        expect(result.decision).not.toBe("buy_scale");
        expect(result.decision).not.toBe("hybrid_scale");
    });
    it("derives paid efficiency only from explicit target-relative economics", ()=>{
        expect(derivePaidEfficiency({
            roas: 3,
            targetRoas: 3,
            cpc: 2,
            maxCpc: 2,
            conversionRate: 0.05,
            targetConversionRate: 0.05
        })).toBe(1);
        expect(derivePaidEfficiency({
            roas: 5,
            cpc: 1,
            conversionRate: 0.2
        })).toBeNull();
    });
    it("prioritizes the strongest evidence-backed demand opportunity", ()=>{
        const low = assessPaidDemand({
            commercialIntent: 0.45,
            organicVisibility: 0.55,
            competitorPressure: 0.3,
            evidenceConfidence: 0.8,
            paidAvailability: 0.4
        });
        const high = assessPaidDemand({
            commercialIntent: 0.9,
            organicVisibility: 0.08,
            competitorPressure: 0.88,
            evidenceConfidence: 0.9,
            paidAvailability: 0.9,
            paidEvidenceConfidence: 0.9,
            paidOutcomeVerified: true
        });
        const ranked = prioritizePaidDemand([
            {
                intent: "low intent",
                assessment: low
            },
            {
                intent: "high intent",
                assessment: high
            }
        ]);
        expect(ranked[0]?.intent).toBe("high intent");
    });
});
