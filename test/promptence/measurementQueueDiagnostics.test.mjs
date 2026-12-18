// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/server/measurementQueueDiagnostics.test.ts · Regenerate via scripts/import-promptence.mjs
import { expect, test } from "../../scripts/promptence-test-assert.mjs";
import { summarizeQueuedMeasurementRuns } from "../../src/promptence/measurementQueueDiagnostics.mjs";
test("distinguishes legacy ungoverned paid work from provider capacity", ()=>{
    const rows = [
        {
            provider_key: "openrouter",
            canonical_portfolio_id: null,
            estimated_cost_usd: null,
            hard_cost_limit_usd: null
        },
        {
            provider_key: "openrouter",
            canonical_portfolio_id: "portfolio",
            estimated_cost_usd: 0.1,
            hard_cost_limit_usd: 0.2
        },
        {
            provider_key: "gemini_api",
            canonical_portfolio_id: "portfolio",
            estimated_cost_usd: 0.1,
            hard_cost_limit_usd: 0.2
        }
    ];
    const result = summarizeQueuedMeasurementRuns(rows, 4, new Set([
        "gemini_api"
    ]));
    expect(result).toEqual({
        total: 4,
        inspected: 3,
        uninspected: 1,
        legacyWithoutCostGovernance: 1,
        providerUnavailable: 1,
        eligibleForWorker: 1
    });
});
test("empty queue has no inferred failures", ()=>{
    expect(summarizeQueuedMeasurementRuns([], 0, new Set())).toEqual({
        total: 0,
        inspected: 0,
        uninspected: 0,
        legacyWithoutCostGovernance: 0,
        providerUnavailable: 0,
        eligibleForWorker: 0
    });
});
