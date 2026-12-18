// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/zeroActionPlan.test.ts · Regenerate via scripts/import-promptence.mjs
import { describe, expect, test } from "../../scripts/promptence-test-assert.mjs";
import { deriveZeroActionPlan } from "../../src/promptence/zeroActionPlan.mjs";
const robots = {
    url: "https://example.com/robots.txt",
    state: "observed",
    homepageAllowed: true,
    declaredSitemaps: [],
    notes: []
};
const sitemap = {
    url: "https://example.com/sitemap.xml",
    state: "not_checked",
    type: null,
    listedEntries: 0,
    sameDomainSample: [],
    notes: []
};
const observed = (key, value, status = "observed")=>({
        key,
        value,
        status,
        note: "real source"
    });
describe("ZERO deterministic action proposals", ()=>{
    test("explicit noindex is review first, never proof of search indexing", ()=>{
        const plan = deriveZeroActionPlan({
            observations: [
                observed("noindex_in_meta", true),
                observed("html_title", null, "not_observed")
            ],
            robots,
            sitemap
        });
        expect(plan.actions[0]?.id).toBe("review_explicit_noindex");
        expect(plan.actions[0]?.priority).toBe("review_now");
        expect(plan.actions[0]?.evidenceKind).toBe("explicit_html_directive");
        expect(plan.actions[0]?.explanation.en).toContain("not proof");
        expect(plan.actions[1]?.evidenceKind).toBe("not_observed_initial_html");
        expect(plan.methodology).toBe("zero_deterministic_actions_v1");
    });
    test("unknown sitemap is not falsely classified as a defect", ()=>{
        const result = deriveZeroActionPlan({
            observations: [
                observed("html_title", "Great")
            ],
            robots,
            sitemap
        });
        expect(result.status).toBe("no_detected_actions");
        expect(result.actions).toEqual([]);
    });
    test("404 sitemap generates a precise manual review, not a Google index claim", ()=>{
        const plan = deriveZeroActionPlan({
            observations: [],
            robots,
            sitemap: {
                ...sitemap,
                state: "not_found"
            }
        });
        expect(plan.actions[0]?.id).toBe("review_sitemap_not_found");
        expect(plan.actions[0]?.explanation.en).toContain("Other sitemaps may still exist");
        expect(plan.actions[0]?.evidenceKey).toBe("sitemap.state");
    });
    test("plan caps entries, sorts by priority, and never reports fabricated AI metrics", ()=>{
        const fields = [
            "html_title",
            "meta_description",
            "primary_h1",
            "canonical",
            "html_lang",
            "json_ld_types",
            "og_title"
        ];
        const plan = deriveZeroActionPlan({
            observations: fields.map((key)=>observed(key, null, "not_observed")),
            robots,
            sitemap: {
                ...sitemap,
                state: "invalid"
            }
        });
        expect(plan.actions.length).toBeLessThanOrEqual(9);
        expect(plan.actions.at(-1)?.priority).toBe("optional");
        expect(JSON.stringify(plan)).not.toMatch(/visibilityScore|AI mention rate|ranked on ChatGPT/);
        expect(plan.actions.every((a)=>a.evidenceKey && a.nextStep.ru && a.nextStep.en)).toBe(true);
    });
    test("merely missing robots.txt is not an automatic SEO error", ()=>{
        const plan = deriveZeroActionPlan({
            observations: [],
            robots: {
                ...robots,
                state: "not_found",
                homepageAllowed: null
            },
            sitemap
        });
        expect(plan.actions.length).toBe(0);
        expect(plan.notes.join(" ")).toContain("not an SEO error");
    });
});
