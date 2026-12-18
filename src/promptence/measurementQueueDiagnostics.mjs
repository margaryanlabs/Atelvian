// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/server/measurementQueueDiagnostics.ts · Regenerate via scripts/import-promptence.mjs
export function summarizeQueuedMeasurementRuns(rows, total, runnableProviders) {
    let legacyWithoutCostGovernance = 0;
    let providerUnavailable = 0;
    let eligibleForWorker = 0;
    for (const row of rows){
        const legacyOpenRouter = row.provider_key === "openrouter" && (!row.canonical_portfolio_id || row.estimated_cost_usd === null || row.hard_cost_limit_usd === null);
        if (legacyOpenRouter) legacyWithoutCostGovernance++;
        else if (!row.provider_key || !runnableProviders.has(row.provider_key)) providerUnavailable++;
        else eligibleForWorker++;
    }
    return {
        total: Math.max(total, rows.length),
        inspected: rows.length,
        uninspected: Math.max(0, total - rows.length),
        legacyWithoutCostGovernance,
        providerUnavailable,
        eligibleForWorker
    };
}
