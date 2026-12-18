// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/zeroSiteDiscovery.test.ts · Regenerate via scripts/import-promptence.mjs
import { describe, expect, test } from "../../scripts/promptence-test-assert.mjs";
import { parseZeroRobots, parseZeroSitemap, emptyZeroSitemap } from "../../src/promptence/zeroSiteDiscovery.mjs";
describe("ZERO site discovery", ()=>{
    test("filters sitemap declarations to company domain", ()=>{
        const robots = parseZeroRobots("User-agent: *\nAllow: /\nSitemap: https://bad.org/a.xml\nSitemap: https://shop.example.com/sitemap.xml\nSitemap: https://example.com/sitemap.xml", "https://example.com/robots.txt", "example.com");
        expect(robots.homepageAllowed).toBe(true);
        expect(robots.declaredSitemaps).toEqual([
            "https://example.com/sitemap.xml"
        ]);
    });
    test("respects a disallowed root path", ()=>{
        const robots = parseZeroRobots("User-agent: *\nDisallow: /", "https://example.com/robots.txt", "example.com");
        expect(robots.homepageAllowed).toBe(false);
        expect(robots.notes.join(" ")).toContain("not proof");
    });
    test("does not claim nonexistent robots rules are observed", ()=>{
        const robots = parseZeroRobots(null, "https://example.com/robots.txt", "example.com");
        expect(robots.state).toBe("not_found");
        expect(robots.homepageAllowed).toBeNull();
    });
    test("rejects HTML instead of robots", ()=>{
        expect(()=>parseZeroRobots("<html><body>not robots</body></html>", "https://example.com/robots.txt", "example.com")).toThrow("instead of crawler rules");
    });
    test("counts real XML entries and excludes off-domain URL samples", ()=>{
        const xml = '<?xml version="1.0"?><urlset><url><loc>https://example.com/</loc></url><url><loc>https://www.example.com/a&amp;b</loc></url><url><loc>https://bad.org/</loc></url></urlset>';
        const result = parseZeroSitemap(xml, "https://example.com/sitemap.xml", "example.com");
        expect(result.type).toBe("urlset");
        expect(result.listedEntries).toBe(3);
        expect(result.sameDomainSample).toEqual([
            "https://example.com/",
            "https://www.example.com/a&b"
        ]);
    });
    test("index entries are not reported as crawled pages", ()=>{
        const result = parseZeroSitemap("<sitemapindex><sitemap><loc>https://example.com/a.xml</loc></sitemap></sitemapindex>", "https://example.com/sitemap.xml", "example.com");
        expect(result.type).toBe("sitemapindex");
        expect(result.notes.join(" ")).toContain("not crawled");
    });
    test("prohibits DTD and XML entity expansion", ()=>{
        const result = parseZeroSitemap('<!DOCTYPE urlset [<!ENTITY p SYSTEM "file:///etc/passwd">]><urlset><url><loc>&p;</loc></url></urlset>', "https://example.com/sitemap.xml", "example.com");
        expect(result.state).toBe("invalid");
        expect(result.listedEntries).toBe(0);
    });
    test("404 sitemap remains unobserved", ()=>{
        const result = emptyZeroSitemap("https://example.com/sitemap.xml", "not_found");
        expect(result.state).toBe("not_found");
        expect(result.listedEntries).toBe(0);
    });
});
