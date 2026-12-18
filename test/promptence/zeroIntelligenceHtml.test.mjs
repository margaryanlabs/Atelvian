// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/zeroIntelligenceHtml.test.ts · Regenerate via scripts/import-promptence.mjs
import { describe, expect, test } from "../../scripts/promptence-test-assert.mjs";
import { analyzeZeroHtml } from "../../src/promptence/zeroIntelligenceHtml.mjs";
describe("ZERO deterministic HTML evidence", ()=>{
    test("reads only observed homepage tags and JSON-LD", ()=>{
        const html = `<!doctype html><html lang="ru"><head>
      <title>Demo &amp; Co</title>
      <meta name="description" content="Delivery in Dubai">
      <meta name="robots" content="index, follow">
      <meta property="og:title" content="Demo brand">
      <link rel="canonical" href="https://demo.com/">
      <script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"Organization"},{"@type":["LocalBusiness","Restaurant"]}]}</script>
      </head><body><h1>Welcome <span>to Dubai</span></h1></body></html>`;
        const evidence = analyzeZeroHtml(html);
        const observations = Object.fromEntries(evidence.observations.map((o)=>[
                o.key,
                o
            ]));
        expect(observations["html_title"].value).toBe("Demo & Co");
        expect(observations["html_lang"].value).toBe("ru");
        expect(observations["primary_h1"].value).toBe("Welcome to Dubai");
        expect(observations["meta_description"].status).toBe("observed");
        expect(observations["canonical"].value).toBe("https://demo.com/");
        expect(observations["json_ld_types"].value).toEqual([
            "Organization",
            "LocalBusiness",
            "Restaurant"
        ]);
        expect(observations["noindex_in_meta"].value).toBe(false);
        expect(evidence.methodology).toBe("static_html_single_page");
        expect(evidence.limitations.join(" ")).toContain("not");
    });
    test("missing signals remain not observed; no fake visibility score", ()=>{
        const evidence = analyzeZeroHtml("<html><body><p>Client-rendered website</p></body></html>");
        expect(evidence.observations.find((o)=>o.key === "primary_h1")?.status).toBe("not_observed");
        expect(evidence.observations.find((o)=>o.key === "json_ld_types")?.status).toBe("not_observed");
        expect(JSON.stringify(evidence)).not.toMatch(/mentionRate|visibilityScore|competitorCount/);
        expect(evidence.recommendations.length).toBeGreaterThan(0);
    });
    test("noindex is explicit only when actually observed", ()=>{
        const withNoindex = analyzeZeroHtml('<meta content="noindex,follow" name="robots">');
        const withoutRobots = analyzeZeroHtml("<head></head>");
        expect(withNoindex.observations.find((o)=>o.key === "noindex_in_meta")?.value).toBe(true);
        expect(withoutRobots.observations.find((o)=>o.key === "noindex_in_meta")?.value).toBe(false);
    });
    test("malformed JSON-LD cannot fail the page or invent types", ()=>{
        const result = analyzeZeroHtml('<script type="application/ld+json">{bad json</script>');
        expect(result.observations.find((o)=>o.key === "json_ld_types")?.value).toEqual([]);
    });
});
