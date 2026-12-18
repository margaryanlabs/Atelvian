// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/server/measurementCompletionEvidence.ts · Regenerate via scripts/import-promptence.mjs
import { createHash } from "node:crypto";
export class MeasurementEvidenceVerificationError extends Error {
    constructor(message){
        super(`Measurement evidence verification failed: ${message}`);
        this.name = "MeasurementEvidenceVerificationError";
    }
}
function publicCitation(citation) {
    if (!citation || typeof citation !== "object" || Array.isArray(citation)) return false;
    const url = citation.url;
    if (typeof url !== "string") return false;
    try {
        const parsed = new URL(url);
        const host = parsed.hostname.toLowerCase();
        return (parsed.protocol === "https:" || parsed.protocol === "http:") && Boolean(host) && !parsed.username && !parsed.password && host !== "localhost" && !host.endsWith(".localhost") && !host.endsWith(".local");
    } catch  {
        return false;
    }
}
export function verifyPersistedMeasurementEvidence(expectedQueries, mode, rows, configuredMax) {
    const maxRepeats = Math.max(1, Math.min(10, Math.trunc(configuredMax || 1)));
    const expected = new Set(expectedQueries.map((q)=>q.id));
    if (!expected.size || expected.size !== expectedQueries.length) throw new MeasurementEvidenceVerificationError("frozen query identity missing or duplicated");
    const byQuery = new Map();
    let citations = 0;
    for (const row of rows){
        if (!expected.has(row.audit_query_id)) throw new MeasurementEvidenceVerificationError("observation references a question outside the frozen portfolio");
        if (!Number.isSafeInteger(row.repeat_index) || row.repeat_index < 1 || row.repeat_index > maxRepeats) throw new MeasurementEvidenceVerificationError("invalid observation repeat index");
        const repeats = byQuery.get(row.audit_query_id) ?? new Set();
        if (repeats.has(row.repeat_index)) throw new MeasurementEvidenceVerificationError("duplicate persisted repeat");
        repeats.add(row.repeat_index);
        byQuery.set(row.audit_query_id, repeats);
        if (row.source_quality !== "observed" || !row.raw_answer?.trim()) throw new MeasurementEvidenceVerificationError("missing observed provider answer");
        const hash = createHash("sha256").update(row.raw_answer).digest("hex");
        if (row.answer_hash !== hash) throw new MeasurementEvidenceVerificationError("provider answer/hash mismatch");
        const sources = Array.isArray(row.citations) ? row.citations : [];
        if (sources.some((value)=>!publicCitation(value))) throw new MeasurementEvidenceVerificationError("invalid structured source URL");
        if (mode !== "recall" && sources.length === 0) throw new MeasurementEvidenceVerificationError("grounded answer has no provider citation");
        citations += sources.length;
    }
    for (const id of expected){
        const repeats = byQuery.get(id);
        if (!repeats?.size) throw new MeasurementEvidenceVerificationError("a frozen buyer question has no persisted observation");
        for(let i = 1; i <= repeats.size; i++){
            if (!repeats.has(i)) throw new MeasurementEvidenceVerificationError("persisted repeats have a gap");
        }
    }
    return {
        observationCount: rows.length,
        queryCount: expected.size,
        citationCount: citations
    };
}
