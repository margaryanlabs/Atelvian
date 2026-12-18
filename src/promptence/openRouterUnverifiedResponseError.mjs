// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/providers/openRouterUnverifiedResponseError.ts · Regenerate via scripts/import-promptence.mjs
export class OpenRouterUnverifiedResponseError extends Error {
    usage;
    constructor(message, usage){
        super(message), this.usage = usage;
        this.name = "OpenRouterUnverifiedResponseError";
    }
}
