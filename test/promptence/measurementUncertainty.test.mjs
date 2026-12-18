// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/measurementUncertainty.test.ts · Regenerate via scripts/import-promptence.mjs
import { describe, expect, test } from "../../scripts/promptence-test-assert.mjs";
import { compareObservedRates, observationRateInterval, posteriorRepeatability } from "../../src/promptence/measurementUncertainty.mjs";
describe("measurement uncertainty", ()=>{
    test("keeps tiny samples explicitly insufficient even when all observations agree", ()=>{
        const interval = observationRateInterval(2, 2);
        expect(interval.rate).toBe(1);
        expect(interval.evidenceState).toBe("insufficient");
        expect(interval.width).toBeGreaterThan(0.4);
    });
    test("marks a sufficiently repeated, narrow observation band as stable", ()=>{
        const interval = observationRateInterval(90, 100);
        expect(interval.evidenceState).toBe("stable");
        expect(interval.lower).toBeGreaterThan(0.82);
        expect(interval.upper).toBeLessThan(0.95);
    });
    test("does not promote a small noisy movement into an improvement", ()=>{
        const change = compareObservedRates({
            previousSuccesses: 50,
            previousTotal: 100,
            currentSuccesses: 55,
            currentTotal: 100,
            minimumAbsoluteDelta: 0.04
        });
        expect(change.delta).toBeCloseTo(0.05);
        expect(change.direction).toBe("inconclusive");
        expect(change.distinguishable).toBe(false);
    });
    test("recognizes a large repeated regression only after uncertainty bands separate", ()=>{
        const change = compareObservedRates({
            previousSuccesses: 70,
            previousTotal: 100,
            currentSuccesses: 30,
            currentTotal: 100,
            minimumAbsoluteDelta: 0.08
        });
        expect(change.direction).toBe("regression");
        expect(change.distinguishable).toBe(true);
    });
    test("shrinks apparent repeatability when the sample is tiny", ()=>{
        const tiny = posteriorRepeatability(2, 2);
        const repeated = posteriorRepeatability(20, 20);
        expect(tiny.score).toBeLessThan(100);
        expect(repeated.score).toBeGreaterThan(tiny.score ?? 0);
        expect(tiny.method).toBe("beta-binomial-pairwise-jeffreys-v1");
    });
    test("separates repeatability from winning", ()=>{
        const stablePresence = posteriorRepeatability(95, 100);
        const stableAbsence = posteriorRepeatability(5, 100);
        const unstable = posteriorRepeatability(50, 100);
        expect(stablePresence.score).toBeCloseTo(stableAbsence.score ?? 0, 5);
        expect(stablePresence.score).toBeGreaterThan(unstable.score ?? 100);
    });
});
