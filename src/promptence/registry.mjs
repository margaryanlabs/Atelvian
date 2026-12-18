// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/{providers/measurementRegistry,server/auditOrchestrator,server/monitoringMeasurementWorker}.ts · Regenerate via scripts/import-promptence.mjs
export const engines = {
  "openrouter": {
    "engine": "openrouter_api",
    "recallOnly": false
  },
  "openai_responses": {
    "engine": "openai_api",
    "recallOnly": false
  },
  "gemini_api": {
    "engine": "gemini_api",
    "recallOnly": false
  },
  "anthropic_messages": {
    "engine": "anthropic_api",
    "recallOnly": false
  },
  "perplexity_sonar": {
    "engine": "perplexity_api",
    "recallOnly": false
  },
  "yandex_gpt": {
    "engine": "yandexgpt_api",
    "recallOnly": true
  }
};
for(const entry of Object.values(engines))Object.freeze(entry);
Object.freeze(engines);
