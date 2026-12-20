// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/rootCauseIntelligence.test.ts · Regenerate via scripts/import-promptence.mjs
import { describe, expect, it } from "../../scripts/promptence-test-assert.mjs";
import { inferRootCauseCandidates } from "../../src/promptence/rootCauseIntelligence.mjs";
describe("rootCauseIntelligence evidence semantics", ()=>{
    it("labels heuristic strength explicitly instead of implying calibrated probability", ()=>{
        const result = inferRootCauseCandidates({
            queries: [
                {
                    id: "q1",
                    text: "best provider",
                    intent: "recommendation",
                    funnelStage: "decision",
                    weight: 1
                }
            ],
            observations: [
                {
                    queryId: "q1",
                    measurementMode: "grounded",
                    model: "model-a",
                    mentioned: false,
                    competitors: [
                        "Competitor"
                    ],
                    citations: [
                        "https://example-source.com/article"
                    ]
                }
            ],
            firstPartyPages: []
        });
        expect(result.length).toBeGreaterThan(0);
        expect(result[0]?.evidenceStrengthMethod).toBe("heuristic_evidence_strength_v2");
        expect(result[0]?.confidence).toBe(result[0]?.evidenceStrength);
    });
    it("does not misdiagnose strong first-party buyer-query coverage as a content gap", ()=>{
        const result = inferRootCauseCandidates({
            queries: [
                {
                    id: "q1",
                    text: "best payroll software for startups",
                    intent: "commercial",
                    funnelStage: "decision",
                    weight: 2
                },
                {
                    id: "q2",
                    text: "payroll software comparison",
                    intent: "comparison",
                    funnelStage: "consideration",
                    weight: 1
                }
            ],
            observations: [
                {
                    queryId: "q1",
                    measurementMode: "recall",
                    provider: "openai",
                    model: "m1",
                    mentioned: false,
                    competitors: [
                        "A"
                    ]
                },
                {
                    queryId: "q1",
                    measurementMode: "grounded",
                    provider: "openai",
                    model: "m1",
                    mentioned: false,
                    competitors: [
                        "A"
                    ],
                    citations: [
                        "https://reviews.example/a"
                    ]
                },
                {
                    queryId: "q2",
                    measurementMode: "recall",
                    provider: "openai",
                    model: "m1",
                    mentioned: false,
                    competitors: [
                        "A"
                    ]
                },
                {
                    queryId: "q2",
                    measurementMode: "grounded",
                    provider: "openai",
                    model: "m1",
                    mentioned: false,
                    competitors: [
                        "A"
                    ],
                    citations: [
                        "https://reviews.example/b"
                    ]
                }
            ],
            firstPartyPages: [
                {
                    url: "https://target.example/payroll-software-startups",
                    title: "Payroll software for startups",
                    h1: "Payroll software for startups",
                    description: "Compare payroll software plans, automation and compliance features.",
                    healthy: true
                }
            ]
        });
        expect(result[0]?.firstPartyQueryCoveragePct).toBeGreaterThanOrEqual(70);
        expect(result.some((candidate)=>candidate.key === "first_party_category_coverage_gap")).toBe(false);
    });
    it("isolates provider-specific disagreement before broad site-level diagnosis", ()=>{
        const queries = [
            {
                id: "q1",
                text: "best payroll software",
                intent: "commercial",
                funnelStage: "decision"
            },
            {
                id: "q2",
                text: "payroll software comparison",
                intent: "comparison",
                funnelStage: "consideration"
            }
        ];
        const observations = [
            {
                queryId: "q1",
                measurementMode: "recall",
                provider: "provider-a",
                model: "a",
                mentioned: true
            },
            {
                queryId: "q2",
                measurementMode: "recall",
                provider: "provider-a",
                model: "a",
                mentioned: true
            },
            {
                queryId: "q1",
                measurementMode: "recall",
                provider: "provider-b",
                model: "b",
                mentioned: false,
                competitors: [
                    "Rival"
                ]
            },
            {
                queryId: "q2",
                measurementMode: "recall",
                provider: "provider-b",
                model: "b",
                mentioned: false,
                competitors: [
                    "Rival"
                ]
            }
        ];
        const result = inferRootCauseCandidates({
            queries,
            observations
        });
        expect(result[0]?.key).toBe("provider_specific_visibility_gap");
        expect(result[0]?.providerDisagreementPct).toBe(100);
        expect(result[0]?.measurementToChangeConclusion).toContain("control");
    });
    it("does not create a root-cause hypothesis when there are no commercial observations", ()=>{
        const result = inferRootCauseCandidates({
            queries: [
                {
                    id: "q1",
                    text: "company history",
                    intent: "informational",
                    funnelStage: "awareness"
                }
            ],
            observations: [
                {
                    queryId: "q1",
                    measurementMode: "recall",
                    mentioned: false
                }
            ]
        });
        expect(result).toEqual([]);
    });
});
