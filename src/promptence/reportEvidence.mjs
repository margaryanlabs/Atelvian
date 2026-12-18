// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/reportEvidence.ts · Regenerate via scripts/import-promptence.mjs
export function aggregateObservedCompetitors(rows, targetName = "") {
    const target = targetName.trim().toLowerCase();
    const counts = new Map();
    for (const row of rows){
        if (!Array.isArray(row.competitor_mentions)) continue;
        for (const candidate of row.competitor_mentions){
            if (typeof candidate !== "string") continue;
            const name = candidate.trim().replace(/\s+/g, " ").slice(0, 120);
            if (name.length < 2 || name.toLowerCase() === target) continue;
            const key = name.toLocaleLowerCase("en");
            const existing = counts.get(key);
            counts.set(key, {
                name: existing?.name ?? name,
                observations: (existing?.observations ?? 0) + 1
            });
        }
    }
    return [
        ...counts.values()
    ].sort((a, b)=>b.observations - a.observations || a.name.localeCompare(b.name)).slice(0, 10);
}
