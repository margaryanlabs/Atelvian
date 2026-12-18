// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/providers/openRouterGroundedCitations.test.ts · Regenerate via scripts/import-promptence.mjs
import { describe, expect, test } from "../../scripts/promptence-test-assert.mjs";
import { extractOpenRouterCitations } from "../../src/promptence/openRouterGroundedCitations.mjs";
describe("provider-sourced grounded citations", ()=>{
    test("parses standardized OpenRouter url_citation annotations and deduplicates", ()=>{
        const response = {
            choices: [
                {
                    message: {
                        content: "Comparison [1]",
                        annotations: [
                            {
                                type: "url_citation",
                                url_citation: {
                                    url: "https://example.org/about",
                                    title: "About"
                                }
                            },
                            {
                                type: "url_citation",
                                url_citation: {
                                    url: "https://example.org/about",
                                    title: "About"
                                }
                            },
                            {
                                type: "file_citation",
                                url: "https://example.org/file"
                            }
                        ]
                    }
                }
            ]
        };
        expect(extractOpenRouterCitations(response, "google/gemini-3.8-flash")).toEqual([
            {
                url: "https://example.org/about",
                title: "About"
            }
        ]);
    });
    test("native Sonar top-level source URLs are accepted as provider search evidence", ()=>{
        const native = {
            choices: [
                {
                    message: {
                        content: "Try these [1] [2]",
                        annotations: []
                    }
                }
            ],
            citations: [
                "https://example.org/a",
                "https://example.org/b",
                "https://example.org/a"
            ]
        };
        expect(extractOpenRouterCitations(native, "perplexity/sonar")).toEqual([
            {
                url: "https://example.org/a",
                title: null
            },
            {
                url: "https://example.org/b",
                title: null
            }
        ]);
        expect(extractOpenRouterCitations(native, "google/gemini-3.8-flash")).toEqual([]);
    });
    test("a model-written URL does not become a verified source", ()=>{
        const unsupported = {
            choices: [
                {
                    message: {
                        content: "Source https://example.org/not-actually-searched"
                    }
                }
            ]
        };
        expect(extractOpenRouterCitations(unsupported, "google/gemini-3.8-flash")).toEqual([]);
    });
    test("unsafe URLs and non-http schemes are rejected", ()=>{
        const bad = {
            choices: [
                {
                    message: {
                        annotations: [
                            {
                                url: "javascript:alert(1)"
                            },
                            {
                                url: "http://localhost/private"
                            },
                            {
                                url: "https://bob:secret@example.org/private"
                            },
                            {
                                url: "https://example.org/valid"
                            }
                        ]
                    }
                }
            ]
        };
        expect(extractOpenRouterCitations(bad, "openai/gpt-5.2")).toEqual([
            {
                url: "https://example.org/valid",
                title: null
            }
        ]);
    });
});
