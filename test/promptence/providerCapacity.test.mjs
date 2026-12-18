// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/server/providerCapacity.test.ts · Regenerate via scripts/import-promptence.mjs
import { describe, expect, test } from "../../scripts/promptence-test-assert.mjs";
import { hasUnresolvedProviderCapacityFailure, providerRuntimeRunnable, reconcileProviderCredentialHealth } from "../../src/promptence/providerCapacity.mjs";
describe("provider runtime capacity", ()=>{
    test("configured provider is blocked when persisted health is down", ()=>{
        expect(providerRuntimeRunnable({
            provider_key: "openrouter",
            configured: true,
            health_status: "down"
        }, true)).toBe(false);
    });
    test("configured provider is runnable when health is healthy or unknown", ()=>{
        expect(providerRuntimeRunnable({
            provider_key: "openrouter",
            configured: true,
            health_status: "healthy"
        }, true)).toBe(true);
        expect(providerRuntimeRunnable({
            provider_key: "openrouter",
            configured: true,
            health_status: "unknown"
        }, true)).toBe(true);
    });
    test("exhausted key metadata blocks execution even when health is degraded", ()=>{
        expect(providerRuntimeRunnable({
            provider_key: "openrouter",
            configured: true,
            health_status: "degraded",
            metadata: {
                limit_remaining: 0
            }
        }, true)).toBe(false);
    });
    test("positive remaining key limit keeps a degraded provider eligible for controlled retries", ()=>{
        expect(providerRuntimeRunnable({
            provider_key: "openrouter",
            configured: true,
            health_status: "degraded",
            metadata: {
                limit_remaining: 1.25
            }
        }, true)).toBe(true);
    });
    test("unresolved insufficient-credit failure blocks execution even if credential health says healthy", ()=>{
        expect(providerRuntimeRunnable({
            provider_key: "openrouter",
            configured: true,
            health_status: "healthy",
            last_success_at: null,
            last_error_at: "2026-10-05T12:00:00.000Z",
            last_error: "OpenRouter measurement failed: Insufficient credits.",
            request_count: 517,
            error_count: 517
        }, true)).toBe(false);
    });
    test("successful real canary after a billing failure restores capacity", ()=>{
        expect(providerRuntimeRunnable({
            provider_key: "openrouter",
            configured: true,
            health_status: "healthy",
            last_success_at: "2026-10-05T12:05:00.000Z",
            last_error_at: "2026-10-05T12:00:00.000Z",
            last_error: "OpenRouter measurement failed: Insufficient credits."
        }, true)).toBe(true);
    });
    test("missing runtime row remains backward-compatible for a configured adapter", ()=>{
        expect(providerRuntimeRunnable(undefined, true)).toBe(true);
    });
    test("temporary rate errors are not treated as permanent billing-capacity failures", ()=>{
        expect(providerRuntimeRunnable({
            provider_key: "openrouter",
            configured: true,
            health_status: "degraded",
            last_success_at: null,
            last_error_at: "2026-10-05T12:00:00.000Z",
            last_error: "OpenRouter measurement failed: rate limit exceeded"
        }, true)).toBe(true);
    });
    test("unconfigured adapter is never runnable", ()=>{
        expect(providerRuntimeRunnable(undefined, false)).toBe(false);
    });
});
describe("credential probing never erases real capacity failures", ()=>{
    const exhausted = {
        provider_key: "openrouter",
        configured: true,
        health_status: "healthy",
        last_success_at: null,
        last_error_at: "2026-10-16T10:00:00.000Z",
        last_error: "OpenRouter measurement failed: Insufficient credits."
    };
    test("a successful key probe is degraded until a real request succeeds", ()=>{
        expect(hasUnresolvedProviderCapacityFailure(exhausted)).toBe(true);
        expect(reconcileProviderCredentialHealth("healthy", exhausted)).toBe("degraded");
        expect(providerRuntimeRunnable(exhausted, true)).toBe(false);
    });
    test("in-flight credit reservation errors also block false green", ()=>{
        const state = {
            ...exhausted,
            last_error: "This request would exceed your available credits given in-flight requests."
        };
        expect(reconcileProviderCredentialHealth("healthy", state)).toBe("degraded");
        expect(providerRuntimeRunnable(state, true)).toBe(false);
    });
    test("a later successful actual request restores readiness", ()=>{
        const recovered = {
            ...exhausted,
            last_success_at: "2026-10-16T10:05:00.000Z"
        };
        expect(hasUnresolvedProviderCapacityFailure(recovered)).toBe(false);
        expect(reconcileProviderCredentialHealth("healthy", recovered)).toBe("healthy");
        expect(providerRuntimeRunnable(recovered, true)).toBe(true);
    });
    test("missing error timestamp fails closed", ()=>{
        expect(reconcileProviderCredentialHealth("healthy", {
            ...exhausted,
            last_error_at: null,
            last_success_at: "2026-10-16T10:05:00.000Z"
        })).toBe("degraded");
    });
    test("unknown and failed probes do not get upgraded by credential reconciliation", ()=>{
        expect(reconcileProviderCredentialHealth("unknown", exhausted)).toBe("unknown");
        expect(reconcileProviderCredentialHealth("down", exhausted)).toBe("down");
    });
    test("ordinary transient rate limits do not permanently block spending", ()=>{
        const transient = {
            ...exhausted,
            last_error: "rate limit exceeded"
        };
        expect(hasUnresolvedProviderCapacityFailure(transient)).toBe(false);
        expect(reconcileProviderCredentialHealth("healthy", transient)).toBe("healthy");
    });
});
