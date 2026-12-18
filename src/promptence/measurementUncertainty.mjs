// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/measurementUncertainty.ts · Regenerate via scripts/import-promptence.mjs
function validCount(value, field) {
    if (!Number.isFinite(value) || !Number.isInteger(value) || value < 0) {
        throw new Error(`${field} must be a non-negative integer`);
    }
    return value;
}
export function posteriorRepeatability(successesInput, totalInput) {
    const successes = validCount(successesInput, "successes");
    const total = validCount(totalInput, "total");
    if (successes > total) throw new Error("successes cannot exceed total");
    const posteriorAlpha = successes + 0.5;
    const posteriorBeta = total - successes + 0.5;
    if (!total) {
        return {
            successes,
            total,
            posteriorAlpha,
            posteriorBeta,
            posteriorMean: null,
            expectedPairwiseAgreement: null,
            score: null,
            method: "beta-binomial-pairwise-jeffreys-v1"
        };
    }
    const posteriorMass = posteriorAlpha + posteriorBeta;
    const expectedPairwiseAgreement = (posteriorAlpha * (posteriorAlpha + 1) + posteriorBeta * (posteriorBeta + 1)) / (posteriorMass * (posteriorMass + 1));
    const score = Math.max(0, Math.min(100, (expectedPairwiseAgreement - 0.5) * 200));
    return {
        successes,
        total,
        posteriorAlpha,
        posteriorBeta,
        posteriorMean: Number((posteriorAlpha / posteriorMass).toFixed(6)),
        expectedPairwiseAgreement: Number(expectedPairwiseAgreement.toFixed(6)),
        score: Number(score.toFixed(2)),
        method: "beta-binomial-pairwise-jeffreys-v1"
    };
}
export function observationRateInterval(successesInput, totalInput, z = 1.959963984540054) {
    const successes = validCount(successesInput, "successes");
    const total = validCount(totalInput, "total");
    if (successes > total) throw new Error("successes cannot exceed total");
    if (!total) {
        return {
            successes,
            total,
            rate: null,
            lower: null,
            upper: null,
            width: null,
            evidenceState: "insufficient",
            method: "wilson-95"
        };
    }
    const rate = successes / total;
    const z2 = z * z;
    const denominator = 1 + z2 / total;
    const center = (rate + z2 / (2 * total)) / denominator;
    const half = z * Math.sqrt(rate * (1 - rate) / total + z2 / (4 * total * total)) / denominator;
    const lower = Math.max(0, center - half);
    const upper = Math.min(1, center + half);
    const width = upper - lower;
    const evidenceState = total >= 20 && width <= 0.4 ? "stable" : total >= 5 ? "directional" : "insufficient";
    return {
        successes,
        total,
        rate: Number(rate.toFixed(6)),
        lower: Number(lower.toFixed(6)),
        upper: Number(upper.toFixed(6)),
        width: Number(width.toFixed(6)),
        evidenceState,
        method: "wilson-95"
    };
}
export function compareObservedRates(args) {
    const current = observationRateInterval(args.currentSuccesses, args.currentTotal);
    const previous = observationRateInterval(args.previousSuccesses, args.previousTotal);
    const minimumAbsoluteDelta = Math.max(0, args.minimumAbsoluteDelta ?? 0.08);
    if (current.rate === null || previous.rate === null) {
        return {
            delta: null,
            direction: "inconclusive",
            distinguishable: false,
            current,
            previous,
            minimumAbsoluteDelta
        };
    }
    const delta = Number((current.rate - previous.rate).toFixed(6));
    const enoughEvidence = current.evidenceState !== "insufficient" && previous.evidenceState !== "insufficient";
    const improvement = enoughEvidence && delta >= minimumAbsoluteDelta && current.lower !== null && previous.upper !== null && current.lower > previous.upper;
    const regression = enoughEvidence && delta <= -minimumAbsoluteDelta && current.upper !== null && previous.lower !== null && current.upper < previous.lower;
    return {
        delta,
        direction: improvement ? "improvement" : regression ? "regression" : "inconclusive",
        distinguishable: improvement || regression,
        current,
        previous,
        minimumAbsoluteDelta
    };
}
