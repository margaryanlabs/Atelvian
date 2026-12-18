// Markarian Technologies · PROMPTENCE b43e2d2af51432fe292b61c6e83da898996b6169
// src/lib/zeroActionPlan.ts · Regenerate via scripts/import-promptence.mjs
export function deriveZeroActionPlan(input) {
    const map = new Map(input.observations.map((item)=>[
            item.key,
            item
        ]));
    const actions = [];
    const missing = (key)=>map.get(key)?.status === "not_observed";
    const add = (action)=>actions.push(action);
    if (map.get("noindex_in_meta")?.value === true) add({
        id: "review_explicit_noindex",
        priority: "review_now",
        evidenceKind: "explicit_html_directive",
        evidenceKey: "html.noindex_in_meta",
        title: {
            en: "Review the homepage noindex directive",
            ru: "Проверьте директиву noindex на главной"
        },
        explanation: {
            en: "The inspected HTML explicitly contains noindex. This can be intentional and is not proof of Google index status.",
            ru: "В полученном HTML явно присутствует noindex. Это может быть намеренным и не доказывает статус индексации в Google."
        },
        nextStep: {
            en: "Ask the site owner whether this homepage should be discoverable, then check indexing in Search Console before changing the directive.",
            ru: "Уточните, должна ли страница индексироваться; перед изменением проверьте статус в Search Console."
        }
    });
    const missingHtmlActions = [
        {
            key: "html_title",
            priority: "review_next",
            titleEn: "Review the initial HTML title",
            titleRu: "Проверьте title в исходном HTML",
            stepEn: "Inspect the server response and rendered page. Add a descriptive, brand-relevant title where appropriate.",
            stepRu: "Сравните HTML-ответ и отрисованную страницу. При необходимости добавьте точный заголовок с контекстом бренда."
        },
        {
            key: "meta_description",
            priority: "review_next",
            titleEn: "Review the meta description",
            titleRu: "Проверьте meta description",
            stepEn: "Check the rendered page and configure a concise description if it is also missing there.",
            stepRu: "Проверьте отрисованную страницу и добавьте содержательное описание, если его там тоже нет."
        },
        {
            key: "primary_h1",
            priority: "review_next",
            titleEn: "Check the primary heading",
            titleRu: "Проверьте основной H1",
            stepEn: "Compare the initial response with the rendered page; add a clear primary heading when relevant.",
            stepRu: "Сравните исходный HTML с отрисованной страницей; при необходимости добавьте понятный H1."
        },
        {
            key: "canonical",
            priority: "review_next",
            titleEn: "Review canonical configuration",
            titleRu: "Проверьте canonical",
            stepEn: "Verify canonical URLs and redirects; configure rel=canonical if relevant to this page.",
            stepRu: "Проверьте URL и редиректы; настройте rel=canonical, если это необходимо для данной страницы."
        },
        {
            key: "html_lang",
            priority: "optional",
            titleEn: "Declare the document language",
            titleRu: "Укажите язык документа",
            stepEn: "Verify the page language and set an accurate html lang attribute.",
            stepRu: "Определите язык страницы и укажите корректный html lang."
        },
        {
            key: "json_ld_types",
            priority: "optional",
            titleEn: "Review structured-data opportunities",
            titleRu: "Проверьте возможности Schema.org",
            stepEn: "Check existing microdata, RDFa and client-rendered markup before adding relevant valid JSON-LD.",
            stepRu: "Сначала проверьте microdata, RDFa и JS-разметку, затем при необходимости добавьте подходящий JSON-LD."
        },
        {
            key: "og_title",
            priority: "optional",
            titleEn: "Review link-preview metadata",
            titleRu: "Проверьте Open Graph",
            stepEn: "Inspect link previews and set an accurate og:title if useful.",
            stepRu: "Проверьте превью ссылок и при необходимости добавьте точный og:title."
        }
    ];
    for (const item of missingHtmlActions){
        if (!missing(item.key)) continue;
        add({
            id: "review_initial_" + item.key,
            priority: item.priority,
            evidenceKind: "not_observed_initial_html",
            evidenceKey: "html." + item.key,
            title: {
                en: item.titleEn,
                ru: item.titleRu
            },
            explanation: {
                en: "This signal was not found in the fetched initial HTML; it may exist after JavaScript rendering or through another format.",
                ru: "Сигнал не найден в исходном HTML; он может появляться после выполнения JavaScript или в другой разметке."
            },
            nextStep: {
                en: item.stepEn,
                ru: item.stepRu
            }
        });
    }
    if (input.sitemap.state === "not_found" || input.sitemap.state === "invalid") {
        const unavailable = input.sitemap.state === "not_found";
        add({
            id: unavailable ? "review_sitemap_not_found" : "review_sitemap_invalid",
            priority: "review_next",
            evidenceKind: "sitemap_response",
            evidenceKey: "sitemap.state",
            title: {
                en: unavailable ? "Check the tested sitemap location" : "Inspect the sitemap document",
                ru: unavailable ? "Проверьте адрес карты сайта" : "Проверьте документ Sitemap"
            },
            explanation: {
                en: unavailable ? "The tested sitemap URL returned 404. Other sitemaps may still exist." : "The retrieved document was not parsed as a supported uncompressed XML sitemap.",
                ru: unavailable ? "Проверенный URL sitemap вернул 404. Другие карты сайта могут существовать." : "Полученный документ не распознан как поддерживаемая несжатая XML-карта сайта."
            },
            nextStep: {
                en: "Verify the sitemap location, format and robots.txt declaration; confirm sitemap discovery separately in Search Console.",
                ru: "Проверьте адрес, формат и декларацию в robots.txt; отдельно подтвердите обнаружение карты в Search Console."
            }
        });
    }
    const rank = {
        review_now: 0,
        review_next: 1,
        optional: 2
    };
    actions.sort((a, b)=>rank[a.priority] - rank[b.priority] || a.id.localeCompare(b.id));
    return {
        methodology: "zero_deterministic_actions_v1",
        status: actions.length ? "actions_to_review" : "no_detected_actions",
        actions: actions.slice(0, 9),
        notes: [
            "These are evidence-linked review suggestions, not automatically confirmed SEO defects.",
            "No third-party ranking, website-wide crawl, client traffic or AI visibility was measured.",
            "Changes need human review, owner approval and separate verification before being applied.",
            input.robots.state === "not_found" ? "No robots.txt was observed (HTTP 404); this alone is not an SEO error." : "Crawler rules are not search indexing confirmation."
        ]
    };
}
