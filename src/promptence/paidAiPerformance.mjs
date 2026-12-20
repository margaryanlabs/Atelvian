// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/paidAiPerformance.ts · Regenerate via scripts/import-promptence.mjs
const number = (value)=>{
    const parsed = Number(value ?? 0);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};
const ratio = (a, b)=>b > 0 ? a / b : null;
export function aggregatePaidAiPerformance(rows) {
    const currencies = [
        ...new Set(rows.map((row)=>row.currency_code?.trim().toUpperCase()).filter((value)=>Boolean(value)))
    ];
    const mixedCurrency = currencies.length > 1;
    const currencyCode = currencies.length === 1 ? currencies[0] : null;
    const totals = rows.reduce((acc, row)=>{
        acc.impressions += number(row.impressions);
        acc.clicks += number(row.clicks);
        acc.spend += number(row.spend);
        acc.conversions += number(row.conversions);
        acc.conversionValue += number(row.conversion_value);
        return acc;
    }, {
        impressions: 0,
        clicks: 0,
        spend: 0,
        conversions: 0,
        conversionValue: 0
    });
    const paidAvailability = totals.impressions > 0 || totals.clicks > 0 || totals.spend > 0 ? 1 : 0;
    let paidEvidenceConfidence = 0;
    if (totals.impressions > 0) paidEvidenceConfidence = 0.25;
    if (totals.spend > 0 && totals.clicks >= 5) paidEvidenceConfidence = 0.55;
    if (totals.spend > 0 && totals.clicks >= 20) paidEvidenceConfidence = 0.75;
    if (totals.spend > 0 && totals.conversions >= 2) paidEvidenceConfidence = 0.9;
    const paidOutcomeVerified = totals.conversions > 0 || totals.conversionValue > 0;
    return {
        ...totals,
        currencyCode,
        mixedCurrency,
        ctr: ratio(totals.clicks, totals.impressions),
        cpc: mixedCurrency ? null : ratio(totals.spend, totals.clicks),
        conversionRate: ratio(totals.conversions, totals.clicks),
        roas: mixedCurrency ? null : ratio(totals.conversionValue, totals.spend),
        paidAvailability,
        paidEvidenceConfidence,
        paidOutcomeVerified
    };
}
