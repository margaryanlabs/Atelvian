// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/server/auditOrchestrator.ts · Regenerate via scripts/import-promptence.mjs
import {generateQueryUniverse,queryUniverseSummary} from './queryUniverse.mjs';
export function preparePortfolio(company,audit,existingQueries){
  const geography =
    audit.location || [company.city, company.country].filter(Boolean).join(", ");
  const category = audit.vertical || company.vertical || "business";
  const services = Array.isArray(audit.target_services) ? audit.target_services : [];
  const generated = generateQueryUniverse({
    company: company.name,
    category,
    services,
    geography,
    audience: audit.persona || undefined,
  });
  const desiredQueries = generated.slice(0, 40);
  const demandModel = queryUniverseSummary(desiredQueries);
  const existingText = new Set((existingQueries ?? []).map((q) => q.text.toLowerCase()));
  const missing = desiredQueries.filter((q) => !existingText.has(q.text.toLowerCase()));
  return {desiredQueries,demandModel,missing};
}
