// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/server/measurementQuerySet.ts · Regenerate via scripts/import-promptence.mjs
const HASH_PATTERN = /^[0-9a-f]{64}$/;
const REQUIRED_FIELDS = [
    "id",
    "text",
    "intent",
    "funnel_stage",
    "weight",
    "commercial_weight",
    "is_benchmark",
    "portfolio_status",
    "portfolio_priority"
];
function isRecord(value) {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
function nullableString(value, field, index) {
    if (value === null) return null;
    if (typeof value !== "string") {
        throw new Error(`Invalid measurement query snapshot: ${field} at index ${index} must be string|null`);
    }
    return value;
}
function nullableNumber(value, field, index) {
    if (value === null) return null;
    if (typeof value !== "number" || !Number.isFinite(value)) {
        throw new Error(`Invalid measurement query snapshot: ${field} at index ${index} must be finite number|null`);
    }
    return value;
}
export function parseFrozenMeasurementQuerySet(snapshot, hash) {
    if (typeof hash !== "string" || !HASH_PATTERN.test(hash)) {
        throw new Error("Invalid measurement query snapshot: query_set_hash is missing or malformed");
    }
    if (!Array.isArray(snapshot) || snapshot.length === 0) {
        throw new Error("Invalid measurement query snapshot: query_set_snapshot must be a non-empty array");
    }
    const ids = new Set();
    return snapshot.map((item, index)=>{
        if (!isRecord(item)) {
            throw new Error(`Invalid measurement query snapshot: item ${index} must be an object`);
        }
        for (const field of REQUIRED_FIELDS){
            if (!Object.prototype.hasOwnProperty.call(item, field)) {
                throw new Error(`Invalid measurement query snapshot: item ${index} is missing ${field}`);
            }
        }
        const id = item["id"];
        const text = item["text"];
        const isBenchmark = item["is_benchmark"];
        if (typeof id !== "string" || !id.trim()) {
            throw new Error(`Invalid measurement query snapshot: id at index ${index} must be non-empty`);
        }
        if (ids.has(id)) {
            throw new Error(`Invalid measurement query snapshot: duplicate query id ${id}`);
        }
        ids.add(id);
        if (typeof text !== "string" || !text.trim()) {
            throw new Error(`Invalid measurement query snapshot: text at index ${index} must be non-empty`);
        }
        if (typeof isBenchmark !== "boolean") {
            throw new Error(`Invalid measurement query snapshot: is_benchmark at index ${index} must be boolean`);
        }
        return {
            id,
            text,
            intent: nullableString(item["intent"], "intent", index),
            funnel_stage: nullableString(item["funnel_stage"], "funnel_stage", index),
            weight: nullableNumber(item["weight"], "weight", index),
            commercial_weight: nullableNumber(item["commercial_weight"], "commercial_weight", index),
            is_benchmark: isBenchmark,
            portfolio_status: nullableString(item["portfolio_status"], "portfolio_status", index),
            portfolio_priority: nullableNumber(item["portfolio_priority"], "portfolio_priority", index)
        };
    });
}
export function assertComparableMeasurementQuerySets(baseline, followup) {
    const baselineQueries = parseFrozenMeasurementQuerySet(baseline.query_set_snapshot, baseline.query_set_hash);
    const followupQueries = parseFrozenMeasurementQuerySet(followup.query_set_snapshot, followup.query_set_hash);
    if (baseline.query_set_hash !== followup.query_set_hash) {
        throw new Error("Measurement runs are not comparable: query-set hash drifted");
    }
    if (JSON.stringify(baselineQueries) !== JSON.stringify(followupQueries)) {
        throw new Error("Measurement runs are not comparable: query-set snapshot drifted");
    }
}
