// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/measurementProviders.ts · Regenerate via scripts/import-promptence.mjs
export const measurementSurfaces = [
    {
        key: "openrouter_gateway_api",
        label: "OpenRouter Gateway API",
        vendor: "OpenRouter",
        surface: "api",
        status: "adapter_ready",
        providerKey: "openrouter",
        evidenceSource: "openrouter",
        claim: "A dedicated OpenRouter gateway adapter is built. It becomes MEASURED only after a completed run persists gateway/model provenance and observations.",
        limitation: "OpenRouter is a gateway/API surface. Its observations must never be relabelled as direct OpenAI, Gemini, Anthropic, Perplexity, ChatGPT, Claude or other consumer-product observations."
    },
    {
        key: "openai_responses_api",
        label: "OpenAI Responses API",
        vendor: "OpenAI",
        surface: "api",
        status: "adapter_ready",
        providerKey: "openai_responses",
        evidenceSource: "openai_responses",
        claim: "A dedicated OpenAI Responses API adapter is built. It becomes MEASURED only after a completed run persists observations.",
        limitation: "This is API measurement. It is not a measurement of the ChatGPT consumer product UI or its personalized/session-specific behavior."
    },
    {
        key: "gemini_api",
        label: "Gemini API",
        vendor: "Google",
        surface: "api",
        status: "adapter_ready",
        providerKey: "gemini_api",
        evidenceSource: "gemini_api",
        claim: "A dedicated Gemini API adapter is built and may become measured only after configured production runs persist observations.",
        limitation: "Gemini API measurement is not Gemini consumer UI measurement and is not Google AI Overviews measurement."
    },
    {
        key: "anthropic_messages_api",
        label: "Anthropic Messages API",
        vendor: "Anthropic",
        surface: "api",
        status: "adapter_ready",
        providerKey: "anthropic_messages",
        evidenceSource: "anthropic_messages",
        claim: "A dedicated Anthropic Messages API adapter is built and may become measured only after configured production runs persist observations.",
        limitation: "Anthropic API measurement is not claude.ai consumer-session measurement."
    },
    {
        key: "perplexity_sonar_api",
        label: "Perplexity Sonar API",
        vendor: "Perplexity",
        surface: "api",
        status: "adapter_ready",
        providerKey: "perplexity_sonar",
        evidenceSource: "perplexity_sonar",
        claim: "A dedicated Perplexity Sonar API adapter is built and may become measured only after configured production runs persist observations.",
        limitation: "Sonar API measurement is not a capture of the Perplexity consumer UI or account-specific behavior."
    },
    {
        key: "yandexgpt_api",
        label: "YandexGPT API",
        vendor: "Yandex",
        surface: "api",
        status: "adapter_ready",
        providerKey: "yandex_gpt",
        evidenceSource: "yandex_gpt",
        claim: "A dedicated Yandex AI Studio text-generation adapter is built. It becomes MEASURED only after a completed recall-mode API run persists observations.",
        limitation: "YandexGPT API measurement is not Yandex Search, Alice, Yandex Browser or any personalized consumer surface. Grounded/citation-bearing mode remains disabled until Promptence has a verified web-search evidence contract."
    },
    {
        key: "chatgpt_consumer",
        label: "ChatGPT consumer",
        vendor: "OpenAI",
        surface: "consumer",
        status: "unavailable",
        providerKey: null,
        evidenceSource: null,
        claim: "Not measured by Promptence today.",
        limitation: "Do not infer ChatGPT consumer rankings or citations from OpenAI Responses API or OpenRouter gateway observations."
    },
    {
        key: "gemini_consumer",
        label: "Gemini consumer",
        vendor: "Google",
        surface: "consumer",
        status: "unavailable",
        providerKey: null,
        evidenceSource: null,
        claim: "Not measured by Promptence today.",
        limitation: "Do not infer Gemini consumer behavior from Gemini API or OpenRouter gateway observations."
    },
    {
        key: "claude_consumer",
        label: "Claude consumer",
        vendor: "Anthropic",
        surface: "consumer",
        status: "unavailable",
        providerKey: null,
        evidenceSource: null,
        claim: "Not measured by Promptence today.",
        limitation: "Do not infer claude.ai consumer behavior from Anthropic Messages API or OpenRouter gateway observations."
    },
    {
        key: "perplexity_consumer",
        label: "Perplexity consumer",
        vendor: "Perplexity",
        surface: "consumer",
        status: "unavailable",
        providerKey: null,
        evidenceSource: null,
        claim: "Not measured by Promptence today.",
        limitation: "Do not infer Perplexity consumer UI behavior from Sonar API or OpenRouter gateway observations."
    },
    {
        key: "yandex_search_ai",
        label: "Yandex Search AI answers",
        vendor: "Yandex",
        surface: "search",
        status: "unavailable",
        providerKey: null,
        evidenceSource: null,
        claim: "Not measured by Promptence today.",
        limitation: "Do not infer Yandex Search AI answer behavior from YandexGPT API observations."
    },
    {
        key: "google_ai_overviews",
        label: "Google AI Overviews",
        vendor: "Google",
        surface: "search",
        status: "unavailable",
        providerKey: null,
        evidenceSource: null,
        claim: "Not measured by Promptence today.",
        limitation: "Gemini API and OpenRouter gateway observations are distinct API surfaces and must never be relabelled as Google AI Overviews."
    }
];
export function measuredSurfacesFromCompletedRuns(completedProviderKeys) {
    const completed = new Set(completedProviderKeys);
    return measurementSurfaces.filter((surface)=>surface.providerKey && completed.has(surface.providerKey));
}
export function apiMeasurementSurfaces() {
    return measurementSurfaces.filter((surface)=>surface.surface === "api" && surface.providerKey);
}
export function measurementCoverageSummary() {
    const adapterReady = measurementSurfaces.filter((surface)=>surface.status === "adapter_ready");
    return {
        measured: 0,
        adapterReady: adapterReady.length,
        total: measurementSurfaces.length,
        measuredKeys: [],
        adapterReadyKeys: adapterReady.map((surface)=>surface.key),
        doctrine: "Static configuration never claims MEASURED. Only persisted completed provider runs can promote a surface to MEASURED at runtime."
    };
}
