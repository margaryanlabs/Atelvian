// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/server/measurementFailurePolicy.ts · Regenerate via scripts/import-promptence.mjs
import { OpenRouterUnverifiedResponseError } from "./openRouterUnverifiedResponseError.mjs";
import { MeasurementEvidenceVerificationError } from "./measurementCompletionEvidence.mjs";
export function terminalMeasurementFailure(error) {
    if (error instanceof OpenRouterUnverifiedResponseError || error instanceof MeasurementEvidenceVerificationError) return true;
    const message = error instanceof Error ? error.message : String(error);
    return /(?:insufficient credits?|credit balance|payment required|billing|no remaining key limit|HTTP (?:400|401|402|403)\b)/i.test(message);
}
export function meteredUsageFromUnverifiedResponse(error) {
    if (!(error instanceof OpenRouterUnverifiedResponseError)) return null;
    const read = (...keys)=>{
        for (const key of keys){
            const v = error.usage[key];
            if (typeof v === "number" && Number.isFinite(v) && v >= 0) return Math.trunc(v);
        }
        return null;
    };
    return {
        inputTokens: read("prompt_tokens", "input_tokens"),
        outputTokens: read("completion_tokens", "output_tokens")
    };
}
