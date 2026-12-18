// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/server/measurementCompletionEvidence.test.ts · Regenerate via scripts/import-promptence.mjs
import { createHash } from "node:crypto";
import { describe, expect, test } from "../../scripts/promptence-test-assert.mjs";
import { MeasurementEvidenceVerificationError, verifyPersistedMeasurementEvidence } from "../../src/promptence/measurementCompletionEvidence.mjs";
import { terminalMeasurementFailure } from "../../src/promptence/measurementFailurePolicy.mjs";
const observed = (id, repeat = 1, answer = "Observed answer", urls = [
    "https://example.org/research"
])=>({
        audit_query_id: id,
        repeat_index: repeat,
        raw_answer: answer,
        answer_hash: createHash("sha256").update(answer).digest("hex"),
        source_quality: "observed",
        citations: urls.map((url)=>({
                url,
                title: "Provider-supplied source"
            }))
    });
describe("verified completion requires actual persisted provider evidence", ()=>{
    test("a grounded run with every frozen query observed and cited can complete", ()=>{
        expect(verifyPersistedMeasurementEvidence([
            {
                id: "q1"
            },
            {
                id: "q2"
            }
        ], "grounded", [
            observed("q1", 1),
            observed("q1", 2, "Other answer"),
            observed("q2", 1)
        ], 3)).toEqual({
            observationCount: 3,
            queryCount: 2,
            citationCount: 3
        });
    });
    test("recall requires real hashed answers but not web search citations", ()=>{
        const sample = observed("q1", 1, "Only recall", []);
        expect(verifyPersistedMeasurementEvidence([
            {
                id: "q1"
            }
        ], "recall", [
            sample
        ], 2)).toEqual({
            observationCount: 1,
            queryCount: 1,
            citationCount: 0
        });
    });
    test("zero observations and missing frozen questions must never count as completed", ()=>{
        expect(()=>verifyPersistedMeasurementEvidence([
                {
                    id: "q1"
                }
            ], "grounded", [], 3)).toThrow("no persisted observation");
        expect(()=>verifyPersistedMeasurementEvidence([
                {
                    id: "q1"
                },
                {
                    id: "q2"
                }
            ], "grounded", [
                observed("q1")
            ], 3)).toThrow("no persisted observation");
    });
    test("grounded provider answers require actual structured citations, not text mentioning a URL", ()=>{
        const row = observed("q1", 1, "Source: https://example.org", []);
        expect(()=>verifyPersistedMeasurementEvidence([
                {
                    id: "q1"
                }
            ], "grounded", [
                row
            ], 3)).toThrow("no provider citation");
        const unsafe = observed("q1", 1, "Answer", [
            "javascript:alert(1)"
        ]);
        expect(()=>verifyPersistedMeasurementEvidence([
                {
                    id: "q1"
                }
            ], "grounded", [
                unsafe
            ], 3)).toThrow("invalid structured source URL");
    });
    test("tampering, synthetic quality and empty output cannot masquerade as measured results", ()=>{
        const modified = {
            ...observed("q1"),
            raw_answer: "Changed answer"
        };
        expect(()=>verifyPersistedMeasurementEvidence([
                {
                    id: "q1"
                }
            ], "grounded", [
                modified
            ], 3)).toThrow("answer/hash mismatch");
        const synthetic = {
            ...observed("q1"),
            source_quality: "synthetic"
        };
        expect(()=>verifyPersistedMeasurementEvidence([
                {
                    id: "q1"
                }
            ], "grounded", [
                synthetic
            ], 3)).toThrow("missing observed provider answer");
        const empty = {
            ...observed("q1"),
            raw_answer: ""
        };
        expect(()=>verifyPersistedMeasurementEvidence([
                {
                    id: "q1"
                }
            ], "grounded", [
                empty
            ], 3)).toThrow("missing observed provider answer");
    });
    test("repeat gaps, duplicated repeats, out-of-range and foreign questions are blocked", ()=>{
        expect(()=>verifyPersistedMeasurementEvidence([
                {
                    id: "q1"
                }
            ], "grounded", [
                observed("q1", 2)
            ], 3)).toThrow("repeat");
        expect(()=>verifyPersistedMeasurementEvidence([
                {
                    id: "q1"
                }
            ], "grounded", [
                observed("q1"),
                observed("q1")
            ], 3)).toThrow("duplicate");
        expect(()=>verifyPersistedMeasurementEvidence([
                {
                    id: "q1"
                }
            ], "grounded", [
                observed("q1", 11)
            ], 3)).toThrow("repeat");
        expect(()=>verifyPersistedMeasurementEvidence([
                {
                    id: "q1"
                }
            ], "grounded", [
                observed("q2")
            ], 3)).toThrow("outside");
    });
    test("failed persisted evidence is terminal: do not automatically incur extra provider charges", ()=>{
        expect(terminalMeasurementFailure(new MeasurementEvidenceVerificationError("missing evidence"))).toBe(true);
    });
});
