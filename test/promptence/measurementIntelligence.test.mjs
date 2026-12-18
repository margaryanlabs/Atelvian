// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/measurementIntelligence.test.ts · Regenerate via scripts/import-promptence.mjs
import { describe, expect, test } from "../../scripts/promptence-test-assert.mjs";
import { summarizeObservations } from "../../src/promptence/measurementIntelligence.mjs";
const row = (mentioned)=>({
        target_mentioned: mentioned,
        target_cited: false,
        target_position: mentioned ? 1 : null,
        competitor_mentions: mentioned ? [] : [
            "Competitor"
        ],
        raw: {
            answerClassification: mentioned ? "target_mentioned" : "other_companies_named"
        }
    });
describe("measurement intelligence uncertainty", ()=>{
    test("two agreeing observations cannot become high-confidence evidence", ()=>{
        const summary = summarizeObservations([
            row(true),
            row(true)
        ]);
        expect(summary.stabilityScore).toBeLessThan(100);
        expect(summary.repeatability.method).toBe("beta-binomial-pairwise-jeffreys-v1");
        expect(summary.evidenceState).toBe("insufficient");
        expect(summary.confidence).toBe("low");
        expect(summary.mentionInterval.width).toBeGreaterThan(0.4);
    });
    test("repeated stable evidence can earn high confidence", ()=>{
        const summary = summarizeObservations([
            ...Array.from({
                length: 18
            }, ()=>row(true)),
            ...Array.from({
                length: 2
            }, ()=>row(false))
        ]);
        expect(summary.evidenceState).toBe("stable");
        expect(summary.stabilityScore).toBeGreaterThanOrEqual(50);
        expect(summary.confidence).toBe("high");
    });
    test("abstentions do not narrow the comparable-answer interval", ()=>{
        const abstained = {
            target_mentioned: false,
            target_cited: false,
            target_position: null,
            competitor_mentions: [],
            raw: {
                answerClassification: "abstained"
            }
        };
        const summary = summarizeObservations([
            row(true),
            row(false),
            abstained,
            abstained
        ]);
        expect(summary.repeats).toBe(4);
        expect(summary.comparableRepeats).toBe(2);
        expect(summary.mentionInterval.total).toBe(2);
        expect(summary.evidenceState).toBe("insufficient");
    });
});
