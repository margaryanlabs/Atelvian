// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/server/measurementQuerySet.test.ts · Regenerate via scripts/import-promptence.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { assertComparableMeasurementQuerySets, parseFrozenMeasurementQuerySet } from "../../src/promptence/measurementQuerySet.mjs";
const hash = "a".repeat(64);
function query(overrides = {}) {
    return {
        id: "00000000-0000-0000-0000-000000000001",
        text: "Which platform is best for AI visibility measurement?",
        intent: "commercial",
        funnel_stage: "consideration",
        weight: 1,
        commercial_weight: 1,
        is_benchmark: false,
        portfolio_status: "active",
        portfolio_priority: 0.8,
        ...overrides
    };
}
test("snapshot freeze is independent from later portfolio changes", ()=>{
    const frozen = [
        query()
    ];
    const currentPortfolio = structuredClone(frozen);
    const parsed = parseFrozenMeasurementQuerySet(frozen, hash);
    currentPortfolio[0].weight = 9;
    currentPortfolio[0].portfolio_priority = 0.1;
    assert.equal(parsed[0].weight, 1);
    assert.equal(parsed[0].portfolio_priority, 0.8);
});
test("text mutation after run creation cannot change the frozen provider prompt", ()=>{
    const frozen = [
        query({
            text: "Frozen baseline prompt"
        })
    ];
    const currentPortfolio = structuredClone(frozen);
    const parsed = parseFrozenMeasurementQuerySet(frozen, hash);
    currentPortfolio[0].text = "Mutated live prompt";
    assert.equal(parsed[0].text, "Frozen baseline prompt");
});
test("pausing a live query does not remove it from an existing frozen run", ()=>{
    const frozen = [
        query()
    ];
    const currentPortfolio = structuredClone(frozen);
    currentPortfolio[0].portfolio_status = "paused";
    const parsed = parseFrozenMeasurementQuerySet(frozen, hash);
    assert.equal(parsed.length, 1);
    assert.equal(parsed[0].portfolio_status, "active");
});
test("adding a live query does not add it to an existing frozen run", ()=>{
    const frozen = [
        query()
    ];
    const currentPortfolio = structuredClone(frozen);
    currentPortfolio.push(query({
        id: "00000000-0000-0000-0000-000000000002",
        text: "New query added after baseline"
    }));
    const parsed = parseFrozenMeasurementQuerySet(frozen, hash);
    assert.equal(currentPortfolio.length, 2);
    assert.deepEqual(parsed.map((item)=>item.id), [
        frozen[0].id
    ]);
});
test("follow-up with identical snapshot and hash is comparable", ()=>{
    const snapshot = [
        query()
    ];
    assert.doesNotThrow(()=>assertComparableMeasurementQuerySets({
            query_set_snapshot: snapshot,
            query_set_hash: hash
        }, {
            query_set_snapshot: structuredClone(snapshot),
            query_set_hash: hash
        }));
});
test("follow-up query-set hash drift fails closed", ()=>{
    const snapshot = [
        query()
    ];
    assert.throws(()=>assertComparableMeasurementQuerySets({
            query_set_snapshot: snapshot,
            query_set_hash: hash
        }, {
            query_set_snapshot: snapshot,
            query_set_hash: "b".repeat(64)
        }), /hash drifted/);
});
test("malformed snapshot fails before it can become provider input", ()=>{
    assert.throws(()=>parseFrozenMeasurementQuerySet([
            {
                id: "x",
                text: "prompt"
            }
        ], hash), /missing intent/);
    assert.throws(()=>parseFrozenMeasurementQuerySet([
            query()
        ], "bad"), /hash/);
});
