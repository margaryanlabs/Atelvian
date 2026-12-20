// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/paidAiPerformance.test.ts · Regenerate via scripts/import-promptence.mjs
import { describe, expect, it } from "../../scripts/promptence-test-assert.mjs";
import { aggregatePaidAiPerformance } from "../../src/promptence/paidAiPerformance.mjs";
describe("aggregatePaidAiPerformance", ()=>{
    it("keeps an empty paid channel unverified", ()=>{
        const result = aggregatePaidAiPerformance([]);
        expect(result.paidAvailability).toBe(0);
        expect(result.paidEvidenceConfidence).toBe(0);
        expect(result.paidOutcomeVerified).toBe(false);
    });
    it("recognizes delivery without pretending an outcome exists", ()=>{
        const result = aggregatePaidAiPerformance([
            {
                impressions: 1000,
                clicks: 12,
                spend: 36,
                conversions: 0,
                conversion_value: 0
            }
        ]);
        expect(result.paidAvailability).toBe(1);
        expect(result.paidEvidenceConfidence).toBe(0.55);
        expect(result.paidOutcomeVerified).toBe(false);
        expect(result.cpc).toBe(3);
    });
    it("does not calculate CPC or ROAS across mixed currencies", ()=>{
        const result = aggregatePaidAiPerformance([
            {
                impressions: 1000,
                clicks: 10,
                spend: 30,
                conversions: 1,
                conversion_value: 100,
                currency_code: "USD"
            },
            {
                impressions: 800,
                clicks: 8,
                spend: 20,
                conversions: 1,
                conversion_value: 90,
                currency_code: "EUR"
            }
        ]);
        expect(result.mixedCurrency).toBe(true);
        expect(result.currencyCode).toBeNull();
        expect(result.cpc).toBeNull();
        expect(result.roas).toBeNull();
    });
    it("raises confidence when paid outcomes are observed", ()=>{
        const result = aggregatePaidAiPerformance([
            {
                impressions: 5000,
                clicks: 80,
                spend: 240,
                conversions: 4,
                conversion_value: 1000,
                currency_code: "USD"
            }
        ]);
        expect(result.paidEvidenceConfidence).toBe(0.9);
        expect(result.currencyCode).toBe("USD");
        expect(result.mixedCurrency).toBe(false);
        expect(result.paidOutcomeVerified).toBe(true);
        expect(result.roas).toBeCloseTo(1000 / 240);
    });
});
