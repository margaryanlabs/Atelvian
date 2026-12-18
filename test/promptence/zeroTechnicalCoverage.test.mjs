// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/zeroTechnicalCoverage.test.ts · Regenerate via scripts/import-promptence.mjs
import { describe, expect, test } from "../../scripts/promptence-test-assert.mjs";
import { summarizeZeroTechnicalEvidence } from "../../src/promptence/zeroTechnicalCoverage.mjs";
const robots = {
    state: "observed",
    url: "https://promptence.tech/robots.txt",
    homepageAllowed: true,
    declaredSitemaps: [],
    notes: []
};
const sitemap = {
    state: "observed",
    url: "https://promptence.tech/sitemap.xml",
    listedEntries: 15,
    sameDomainSample: [],
    type: "urlset",
    notes: []
};
const keys = [
    "html_title",
    "meta_description",
    "primary_h1",
    "canonical",
    "html_lang",
    "json_ld_types",
    "og_title"
];
const observations = keys.map((key)=>({
        key,
        status: "observed",
        value: key === "json_ld_types" ? [
            "Organization"
        ] : "present",
        note: "first-party html"
    }));
describe("ZERO technical evidence coverage without fake SEO scoring", ()=>{
    test("well-tagged pages show meaningful positive findings instead of empty audit", ()=>{
        const x = summarizeZeroTechnicalEvidence({
            observations,
            robots,
            sitemap
        });
        expect(x.observed).toBe(9);
        expect(x.checked).toBe(9);
        expect(x.confirmed.some((y)=>y.key === "sitemap.xml")).toBe(true);
        expect(x.confirmed.some((y)=>y.key === "robots.txt")).toBe(true);
        expect(x.nextSteps.map((y)=>y.id)).toEqual([
            "search_console",
            "ai_recommendations"
        ]);
        expect(JSON.stringify(x)).not.toContain("visibilityScore");
        expect(x.measurementScope).toBe("first_party_html_and_discovery_only");
    });
    test("missing H1 remains not observed, not labeled as present", ()=>{
        const x = summarizeZeroTechnicalEvidence({
            observations: observations.map((row)=>row.key === "primary_h1" ? {
                    ...row,
                    status: "not_observed",
                    value: null
                } : row),
            robots,
            sitemap
        });
        expect(x.observed).toBe(8);
        expect(x.review).toEqual([
            {
                key: "primary_h1",
                label: {
                    en: "Primary H1 found",
                    ru: "Основной H1 обнаружен"
                }
            }
        ]);
    });
    test("undisclosed source checks must not inflate positives", ()=>{
        const x = summarizeZeroTechnicalEvidence({
            observations: [],
            robots: {
                ...robots,
                state: "not_found",
                homepageAllowed: null
            },
            sitemap: {
                ...sitemap,
                state: "not_checked",
                listedEntries: 0
            }
        });
        expect(x.observed).toBe(0);
        expect(x.checked).toBe(2);
        expect(x.confirmed).toEqual([]);
    });
});
