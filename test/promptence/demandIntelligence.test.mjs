// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/demandIntelligence.test.ts · Regenerate via scripts/import-promptence.mjs
import { describe, expect, it } from "../../scripts/promptence-test-assert.mjs";
import { buildAnswerPresenceSummary, buildDemandClusters } from "../../src/promptence/demandIntelligence.mjs";
describe("demandIntelligence metric semantics", ()=>{
    it("keeps Answer Presence independent from the length of competitor lists", ()=>{
        const queries = [
            {
                id: "q1",
                text: "best provider",
                cluster: "commercial",
                intent: "recommendation",
                funnelStage: "decision",
                weight: 1
            }
        ];
        const singleCompetitor = buildDemandClusters(queries, [
            {
                queryId: "q1",
                targetMentioned: true,
                competitors: [
                    "A"
                ]
            },
            {
                queryId: "q1",
                targetMentioned: false,
                competitors: [
                    "A"
                ]
            }
        ])[0];
        const manyCompetitors = buildDemandClusters(queries, [
            {
                queryId: "q1",
                targetMentioned: true,
                competitors: [
                    "A",
                    "B",
                    "C",
                    "D",
                    "E"
                ]
            },
            {
                queryId: "q1",
                targetMentioned: false,
                competitors: [
                    "A",
                    "B",
                    "C",
                    "D",
                    "E"
                ]
            }
        ])[0];
        expect(singleCompetitor?.answerPresence).toBe(50);
        expect(manyCompetitors?.answerPresence).toBe(50);
        expect(manyCompetitors?.namedEntityShare).toBeLessThan(singleCompetitor?.namedEntityShare ?? 100);
    });
    it("does not fabricate Answer Presence without observations", ()=>{
        const result = buildDemandClusters([
            {
                id: "q1",
                text: "best provider",
                cluster: "commercial",
                intent: "recommendation",
                funnelStage: "decision",
                weight: 1
            }
        ], [])[0];
        expect(result?.answerPresence).toBeNull();
        expect(result?.namedEntityShare).toBeNull();
        expect(result?.confidence).toBe("low");
    });
    it("aggregates Answer Presence by commercial demand weight", ()=>{
        const summary = buildAnswerPresenceSummary([
            {
                cluster: "high-value",
                queries: 1,
                repeats: 5,
                weightedDemand: 9,
                ownMentions: 4,
                competitorMentions: {},
                answerPresence: 80,
                namedEntityShare: 80,
                shareOfDemand: 80,
                commercialIntentShare: 100,
                confidence: "high",
                leader: null,
                opportunityScore: 30
            },
            {
                cluster: "low-value",
                queries: 1,
                repeats: 5,
                weightedDemand: 1,
                ownMentions: 0,
                competitorMentions: {},
                answerPresence: 0,
                namedEntityShare: null,
                shareOfDemand: null,
                commercialIntentShare: 100,
                confidence: "high",
                leader: null,
                opportunityScore: 90
            }
        ]);
        expect(summary.answerPresence).toBe(72);
        expect(summary.measuredClusters).toBe(2);
    });
});
