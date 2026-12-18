// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/zeroTechnicalCoverage.ts · Regenerate via scripts/import-promptence.mjs
const signals = [
    {
        key: "html_title",
        label: {
            en: "Page title found",
            ru: "Заголовок страницы обнаружен"
        }
    },
    {
        key: "meta_description",
        label: {
            en: "Meta description found",
            ru: "Метаописание обнаружено"
        }
    },
    {
        key: "primary_h1",
        label: {
            en: "Primary H1 found",
            ru: "Основной H1 обнаружен"
        }
    },
    {
        key: "canonical",
        label: {
            en: "Canonical declared",
            ru: "Canonical указан"
        }
    },
    {
        key: "html_lang",
        label: {
            en: "Document language declared",
            ru: "Язык документа указан"
        }
    },
    {
        key: "json_ld_types",
        label: {
            en: "JSON-LD types detected",
            ru: "JSON-LD разметка обнаружена"
        }
    },
    {
        key: "og_title",
        label: {
            en: "Link preview title found",
            ru: "Заголовок Open Graph найден"
        }
    }
];
export function summarizeZeroTechnicalEvidence(input) {
    const rows = new Map(input.observations.map((x)=>[
            x.key,
            x
        ]));
    const confirmed = [];
    const review = [];
    for (const signal of signals){
        const match = rows.get(signal.key);
        if (!match) continue;
        if (match.status === "observed") {
            confirmed.push({
                key: signal.key,
                label: signal.label,
                detail: Array.isArray(match.value) ? match.value.slice(0, 4).join(", ") : typeof match.value === "string" ? match.value.slice(0, 140) : ""
            });
        } else review.push({
            key: signal.key,
            label: signal.label
        });
    }
    if (input.robots.state === "observed") {
        confirmed.push({
            key: "robots.txt",
            label: {
                en: "robots.txt fetched",
                ru: "robots.txt прочитан"
            },
            detail: input.robots.homepageAllowed === false ? "Crawler disallowed" : "Crawler rules observed"
        });
    }
    if (input.sitemap.state === "observed") {
        confirmed.push({
            key: "sitemap.xml",
            label: {
                en: "XML sitemap found",
                ru: "Карта XML Sitemap найдена"
            },
            detail: input.sitemap.listedEntries + " entries (not proof of indexation)"
        });
    }
    const checked = signals.filter((s)=>rows.has(s.key)).length + 2;
    return {
        observed: confirmed.length,
        checked,
        confirmed,
        review,
        measurementScope: "first_party_html_and_discovery_only",
        nextSteps: [
            {
                id: "search_console",
                label: {
                    en: "Connect Google Search Console",
                    ru: "Подключить Google Search Console"
                },
                note: {
                    en: "With the site's owner's consent, measure actual Google impressions, clicks and search queries. No Google data was collected by this public check.",
                    ru: "С согласия владельца сайта можно проверить реальные показы, клики и запросы в Google. Публичная проверка этих данных не получала."
                }
            },
            {
                id: "ai_recommendations",
                label: {
                    en: "Measure AI recommendations separately",
                    ru: "Отдельно измерить рекомендации AI"
                },
                note: {
                    en: "Technical tags do not show whether AI recommends the brand. Real model samples, source provenance and repeated measurements are needed.",
                    ru: "Технические теги не показывают, рекомендует ли AI бренд. Нужны реальные ответы моделей, источники и повторные измерения."
                }
            }
        ]
    };
}
