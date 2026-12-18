// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/server/measurementFailurePolicy.test.ts · Regenerate via scripts/import-promptence.mjs
import { describe, expect, test } from "../../scripts/promptence-test-assert.mjs";
import { OpenRouterUnverifiedResponseError } from "../../src/promptence/openRouterUnverifiedResponseError.mjs";
import { terminalMeasurementFailure, meteredUsageFromUnverifiedResponse } from "../../src/promptence/measurementFailurePolicy.mjs";
describe("paid measurement failure handling", ()=>{
    test("never retries a billed uncited provider answer by default", ()=>{
        const error = new OpenRouterUnverifiedResponseError("Grounded response missing citations", {
            prompt_tokens: 1140,
            completion_tokens: 92
        });
        expect(terminalMeasurementFailure(error)).toBe(true);
        expect(meteredUsageFromUnverifiedResponse(error)).toEqual({
            inputTokens: 1140,
            outputTokens: 92
        });
    });
    test("falls back to a bounded cost reserve when usage is absent", ()=>{
        const error = new OpenRouterUnverifiedResponseError("Grounding unavailable", {});
        expect(meteredUsageFromUnverifiedResponse(error)).toEqual({
            inputTokens: null,
            outputTokens: null
        });
    });
    test("insufficient credits and invalid request are terminal; transient outages are not", ()=>{
        for (const failure of [
            "Insufficient credits",
            "OpenRouter measurement failed with HTTP 402",
            "HTTP 401"
        ]){
            expect(terminalMeasurementFailure(new Error(failure))).toBe(true);
        }
        for (const failure of [
            "HTTP 429",
            "HTTP 503",
            "network timeout",
            "rate limit exceeded"
        ]){
            expect(terminalMeasurementFailure(new Error(failure))).toBe(false);
        }
    });
});
