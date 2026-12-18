// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/server/providerCapacity.ts · Regenerate via scripts/import-promptence.mjs
const HARD_CAPACITY_ERROR = /(insufficient credits?|available credits|credit balance|insufficient balance|payment required|billing|spend limit|no remaining key limit)/i;
function timestamp(value) {
    const parsed = value ? Date.parse(value) : Number.NaN;
    return Number.isFinite(parsed) ? parsed : null;
}
export function hasUnresolvedProviderCapacityFailure(runtime) {
    if (!HARD_CAPACITY_ERROR.test(String(runtime?.last_error ?? ""))) return false;
    const failure = timestamp(runtime?.last_error_at);
    const success = timestamp(runtime?.last_success_at);
    return success === null || failure === null || failure >= success;
}
export function reconcileProviderCredentialHealth(credentialHealth, runtime) {
    return credentialHealth === "healthy" && hasUnresolvedProviderCapacityFailure(runtime) ? "degraded" : credentialHealth;
}
export function providerRuntimeRunnable(runtime, configured) {
    if (!configured) return false;
    const health = String(runtime?.health_status ?? "unknown");
    if ([
        "down",
        "not_configured"
    ].includes(health)) return false;
    const rawRemaining = runtime?.metadata?.["limit_remaining"];
    const remaining = rawRemaining === null || rawRemaining === undefined || rawRemaining === "" ? null : Number(rawRemaining);
    if (remaining !== null && Number.isFinite(remaining) && remaining <= 0) return false;
    if (hasUnresolvedProviderCapacityFailure(runtime)) return false;
    return true;
}
