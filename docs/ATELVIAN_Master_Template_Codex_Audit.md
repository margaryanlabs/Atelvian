# ATELVIAN PRIVATE COLLECTION
## MASTER TEMPLATE — Chief Design Officer / Senior UX Architect Audit
### Техническое ТЗ для Codex · Markarian Technologies · 17 декабря 2026 · AUDIT ONLY

## 0. Цель и ограничения
Мастер-шаблон — персональное коммерческое предложение владельцу гостиницы, а не публичная страница ATELVIAN и не обычный сайт. Владелец открывает свою персональную ссылку, узнаёт собственный бренд, видит будущий сайт, путь гостя, пользу прямых запросов, Guest OS, обслуживание, Owner OS и Growth, затем рассматривает предложение. Цель — визуальная цельность, доверие, конверсия в обсуждение; сохранить все функции, маршруты и существующую бизнес-логику.

Источник: 1000072853.mp4, 42,09 с, 1080×1298. Извлечено 84 кадра с интервалом 0,5 с, просмотрены контактные листы всех кадров и ключевые состояния в полном разрешении. Таймкоды приблизительные. Это систематический выборочный покадровый аудит, не просмотр вручную всех 4297 закодированных кадров. Запись похожа на Chrome на раскрытом Fold. Отдельные Desktop, Tablet, Mobile, внешний Fold, реальные touch-targets в CSS px, производительность, accessibility, доступность маршрутов и API не проверены. По видео нельзя доказать реальную интеграцию, длительность CSS-анимаций или корректность расчетного двигателя. Ни код, ни деплой не изменены.

Экспертная оценка 7,2/10 (не автоматическая метрика): концепция 9,3; фирменный стиль 8,5; фото 8,8; типографика 7,8; композиция 7,0; коммерческая презентация 7,3; интерактивность 7,0; навигация 6,2; видимые переходы 6,5; раскрытый Fold 6,5; единство дизайн-системы 6,4. Сильны editorial Quiet Luxury, фотографии, serif, персональный образ отеля, многофункциональные демонстрации и честные simulation/not measured labels. Слабое место — объединение lookbook, preview-builder и административной панели без единой иерархии.

## 1. Покадровый аудит
P0 — блокер надежности, коммерческой честности или базового UX; P1 — существенный недостаток; P2 — refinement. Предложения и критерии ниже не являются утверждением о текущих исходниках.

| ID | Время | Глава / наблюдение | Решение и проверяемая приемка |
|---|---|---|---|
| A01 | 0–0,5 | 02 Hotel Identity: сильный serif и фото, крупный верхний отступ, много разделителей. | P1: компактный editorial grid, короткий абзац, заголовок и начало галереи в доступной области; сохранить посыл. |
| A02 | 0,5–2 | Мозаика 1+2 удачна, brand board с монограммой/палитрой мелкая и закрывается нижним dock. | P1: крупные swatches и specimen, focal-point crop, stack на узком; board полностью достижима. |
| A03 | 2,5–3,5 | Повтор Identity; часть контента уходит под fixed header/footer, 02/15 без названия главы. | P0: безопасные отступы, scroll-margin; текущая глава и имя синхронны без скачка. |
| A04 | 4,0 | 01 hero: LAKE COMO, ITALY пересекается с логотипом ATELVIAN; CTA конкурируют; толстый пустой переход. | P0: отделить header и location безопасной областью; одна primary CTA, Chapters тихая secondary; читаемость на 3 фото и всех размерах. |
| A05 | 4,5–5 | На смене главы светлая шапка с низким контрастом; перед Website Studio много управляющих уровней. | P1: надежные варианты шапки, без вспышки и неверного контраста; меньше визуальных полос. |
| A06 | 5–6,5 | 03 Living Website: Auto/Desktop/Fold/Mobile, 4 страницы, pager, внутренняя навигация, внешняя CTA. В Auto Fold (5,5) горизонтальный scrollbar, правый текст обрезан, пустое зелёное поле под изображением. | P0: один currentPage и viewMode, крупная адаптивная сцена; не допускать случайного overflow; сохранять страницу при resize. |
| A07 | 7–9,5 | Desktop/Fold switching: изменяется hero, вокруг остаются высокие контролы; отдельного Tablet нет. | P1: компактный переключатель Auto/Desktop/Tablet/Fold/Mobile; Tablet — визуальная конфигурация; явный режим, выбор сохраняется. |
| A08 | 10–12,5 | Mobile preview: hamburger и еще 2×2 ссылки внутри, контент видно мало из-за внешних контролов; затем Auto. | P1: настоящий responsive mobile layout, один nav, полноценный expand; возврат scroll/focus. |
| A09 | 13,5–14,5 | 04 Discovery: 3 макроэтапа, 7 кнопок journey, 5 вкладок провайдеров и Play/prev/next/restart — три уровня. | P1: 3 этапа, один activeStep (1–7), единый stage, один Play/Pause; провайдерный selector только в своей фазе. |
| A10 | 14,5–17,5 | Google/AI Overview/ChatGPT/Perplexity/Local. Simulation честно заметна; результат далеко внизу, внешне напоминает выдачу провайдера. | P0: ATELVIAN-owned illustrative shell, имена каналов без подделки реальной выдачи, заметная no-live маркировка, синхронный результат. |
| A11 | 18–19 | Website → direct request. Сильная связка, но узкий правый текст, две/три CTA. | P1: одна primary для шага, secondary actual demo; stack на узком; session сохранена. |
| A12 | 19,5–21 | 05 Direct Reservations: 3 room cards, потом повтор большой фотографии, утилитарная рамка выбора. | P1: room gallery + selected detail, читаемое название/цена, состояние selected; синхронизация ID комнаты. |
| A13 | 21,5–22,5 | Форма La Mansarda, 24–26 Dec, 2 гостя, estimate €820. Честно no availability, но выглядит generic form, маленькие чекбоксы, Review stay может быть интерпретирован как подтверждение. | P0: большие targets/labels, ошибки, summary и ясный текст; Review не отправляет запрос; 2 ночи × €410 = €820, без extras. |
| A14 | 22,5–23,5 | 06 Revenue: резкий переход в черный/сине-серый UI и sans headline; assumptions раньше результата. | P1: результат рядом с model, теплая cohesive intelligence theme, единицы и допущения. |
| A15 | 23,5–24,5 | €2,146.51/month, €25,758.06 year after setup, direct 50→60%, таблица, fees. Числа читаемы, но множество рамок и повторов. | P0: сохранять engine/rounding; сначала estimated result, paired bars и +10 п.п.; детали раскрываемые; не гарантия экономии. |
| A16 | 24,5–26 | 07 Guest OS: 9 равнозначных плиток и маленький phone; на 25,0 Concierge/Services разрываются посередине слов. QR specimen. | P0: 3 ключевых сценария и More, все 9 функций доступны. Запрет word splitting, phone реального доступного размера; QR + direct demo CTA; не выдавать specimen за live. |
| A17 | 26–27,5 | 08 Invisible Technology: Guest/Reception рядом, Staff ниже; 5 статусов отдельной полосой; непропорциональные пустоты. | P1: общий timeline, Desktop 3 роли, Fold 2 с переключением operations/staff, Mobile 1 role с selector. |
| A18 | 27,5–29,5 | Requested→Assigned→Accepted→In progress→Completed; смена visible, третья панель вне экрана — связь теряется. | P0: единый illustrative status, 3 synchronized views, текст+иконка, отдельно actual demo. Не менять state machine. |
| A19 | 29,5–30 | Housekeeping completed, большая карточка, Replay/Next stage/Try actual demo; указано, что guest видит результат после refresh. | P1: compact task summary, disabled next и replay; честно сохранить refresh, не обещать realtime. |
| A20 | 30,5–31,5 | 09 Owner Command Center: шесть ссылок, KPI, графики, много рамок. | P1: owner glance, главные KPI + actions, единый workspace selector, sample week заметен. |
| A21 | 31,5–32 | Booking value by arrival и 57% direct (4/7); donut и bars, мелкие подписи. | P1: графики с нулевой шкалой, период/валюта, подписи и accessible summary; booking value не заявлять как accounting revenue. |
| A22 | 32–33,5 | 10 Growth: 1/6 readiness, 5 требуют evidence; organic visibility и AI citations не измерены. Повтор checklist/action plan. | P0: readiness отдельно от measured metrics; компактный action summary, evidence details; не скрывать факты и не выдумывать score. |
| A23 | 34–36 | 11 Design Universe: 0/12 approved photographic editions, простые геометрические studies, длинная сетка. | P1: 3–4 curated направления сначала, View all 12; approved фото только с доказанной правомерностью, study label и честный счетчик. |
| A24 | 36–37,5 | 12 Connected Ecosystem: сначала четыре нуля shared demo, схема ниже. | P1: сначала визуал связности и действие «try», snapshot ниже/рядом. Нули явно «No demo activity yet». |
| A25 | 37,5–38,5 | Схема, 6 кнопок, еще список сценариев, выбранный module и CTA разнесены. | P1: synchronized selection, diagram + active panel, Mobile list, корректные маршруты, одна demo session. |
| A26 | 38,5–39,5 | 13 Private Proposal: €0 implementation, €49/month Professional; частные условия могут отличаться от общих тарифов. | P0: единый approved per-hotel offer config, валюта/период/исключения; не менять цену по предположению; проверить перед отправкой. |
| A27 | 39,5 | Next steps, повтор no commitment, большая панель general pricing, CTA внизу. | P1: clear primary Review private invitation, 3 коротких шага, general pricing secondary; review никакого платежа/контракта не создает. |
| A28 | 40–40,5 | 14 Activation Journey: 6 milestones, первый раскрыт, длинный accordion. | P1: timeline, короткий deliverable и approval gate каждого шага, details раскрываемые; не считать выполненным без evidence. |
| A29 | 40,5–42 | 15 Finale: сильный фотофинал, CTA, Markarian Technologies; повтор «Your identity». | P1: сохранить фото/контраст/эмоцию, один основной CTA, safe crop; Return to arrival корректно возвращает начало. |
| A30 | 0–42 | Общая шапка + нижний chapter dock иногда занимают полезное место/перекрывают контент. Waveform icon без очевидного назначения. | P0: safe area, динамическая высота, корректные anchors; label для всех icon-only кнопок; waveform оставить только при реально полезной функции. |

## 2. Концептуальный редизайн (без удаления 15 глав)
Персональный lookbook с полнофункциональными интерактивными опытами. 5 актов в оглавлении, существующие 15 chapter id/URL сохранены:
1. Your Hotel: Arrival, Identity.
2. Your Digital Presence: Living Website, Discovery, Direct Reservations.
3. Your Guests & Operations: Revenue, Guest OS, Service Journey, Owner Command Center.
4. Your Growth & Future: Growth, Design Universe, Ecosystem.
5. Your Invitation: Private Proposal, Activation, Finale.
Сжатый основной клиентский путь, подробности доступны, не обязательны; «03/15 · Living Website», меню глав, открытие сайта и предложения напрямую. Не вводить scroll hijacking, принудительный autoplay или обязательное прохождение всех глав. Целевой ориентир прохождения 2–3 минуты, проверить на реальных владельцах.

## 3. Design system — Quiet Luxury × Operational Clarity
Сначала инвентаризировать действующие tokens и approved per-hotel theme. Предлагаемые ориентиры, не утвержденные ранее: ink #17251F, ivory #F5F1E8, parchment #ECE7DC, forest #122C23, midnight #111B18, champagne #C4A97A, muted-light #58665C, muted-dark #BCC7BD. Operational panels использовать теплый charcoal/forest, не холодный синий как доминирующий CTA. Синий допускается как semantic info. Не глобально hardcode Villa Aurelia; property-specific брендинг наследует токены.
- Семантика canvas/surface/ink/muted/border/accent/onAccent/focusRing/positive/warning/danger/info/selected/imageOverlay. Статус текст + иконка, не цвет один.
- Сохранить текущие лицензированные serif + sans: serif editorial titles, sans интерфейс и tabular numbers. Hero clamp 42–84 CSS px, H2 32–56, H3 22–30, body 16–18, UI labels 13–14, line-height 1.5–1.7; важные данные не мелким декоративным шрифтом, не дробить слова/цифры.
- Spacing 4/8/12/16/24/32/48/64/96/128; max container 1440, gutters 16–24 mobile, 24–32 tablet/Fold, 48–72 desktop. 55–75 знаков body line; section Y 48–72 mobile, 80–120 desktop. Гибкость без фиксированных огромных пустот.
- Сетка 12 desktop / 8 tablet / 4 narrow, min-width:0, minmax(0,1fr), container queries with fallback. 1px tonal borders, UI radius 8–16, editorial image radius 0–8, минимум рамок и теней; одна primary CTA на сцену.
- Shared primitives: Button, IconButton, SectionHeading, ChapterRail, DeviceSelector, PreviewFrame, SegmentedControl, Stepper, StatusPill, Metric, ChartCard, PriceSummary, RoomCard, Timeline, Accordion, EmptyState, Modal/Sheet, Disclosure, feedback. Использовать существующую архитектуру.
- Media: responsive srcset/sizes, art-directed crops по focal points, dimensions/aspect ratio, alt, lazy-load below fold, hero preload при целесообразности. Только подтвержденные фото и факты реального отеля; fictional concept явно обозначать, не выдавать за существующие объекты.

## 4. Адаптивная архитектура
Тестовые CSS viewport, не подтвержденные физические размеры устройства: 320×568, 344×800, 360×740, 390×844, 412×915, 673×841, 720×900, 768×960, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080, portrait/landscape. Уточнять actual viewport/DPR на физическом Fold5. Desktop, Tablet, Mobile и Fold inner/cover отдельно.

| Поверхность | Desktop | Tablet | Mobile/Fold cover | Fold inner |
|---|---|---|---|---|
| Header | компактная горизонтальная панель | condensed | logo/invitation/menu, одна небольшая глава/dock | stable, fit available space |
| Hero | full-bleed, headline+CTA | art-directed crop | portrait crop, безопасный текст | square/landscape crop |
| Identity | 7/5 editorial mosaic | 2 cols если fit | 1 main + stack | flexible mosaic |
| Studio | toolbar + большая сцена | compact selector | real-size mobile preview, select, expand | split если обе панели вмещают текст |
| Discovery | timeline + current scene | one/two columns | current result + compact steps | result + details |
| Reserve | rooms + form/summary | адаптивные колонки | stacked form + accessible review | split при достаточной ширине |
| Revenue | results + assumptions | adaptive | result first + disclosures | 2 cols if fit |
| Guest/Service | phone + features; 3 roles | 2 panels | 1 active role; не миниатюрить | guest + operations/staff switch |
| Owner/Growth | KPI + details | 2-cols | key summary → details | 2 cols if readable |
| Design/Ecosystem | 3–4 cards; diagram + active detail | 2 cards | single/card carousel; module list | 2 cards/panels |
| Proposal/Finale | editorial layout | stack on pressure | pricing and one CTA, portrait crop | readable 2 columns or stack |

Fold: не угадывать hinge по UA или ширине. Auto реагирует на actual container/viewport resize, orientation, browser chrome; использовать viewport segment capability только если есть, fallback обычный contiguous viewport. Не создавать искусственный hinge. Manual layout — эмуляция, не физическое состояние; сохранять manual mode, selected page, chapter, scroll anchor, form inputs/session при раскрытии/закрытии. Desktop preview на narrow — читаемый обзор + expand или actual route; не допускать случайного clipping. Динамическая высота 100dvh fallback, safe-area, keyboard; measured header/dock padding. Fullscreen: доступная modal/overlay, close/Esc/back, единственный scroll owner, focus trap, body lock only open, возврат focus/scroll с учетом resize. Restore anchor или до 16 CSS px при неизменном размере. Не превращать страницу в nested scroll trap.

## 5. Пакеты работ Codex (точные пути выяснить в W00)
**Не исполнять на этапе аудита.** По последующему разрешению начать с W00, затем отдельные reviewable PR. Приоритет P0 раньше косметики, по каждому пакету реальные before/after и фактический тест.

### W00 — baseline, repository inventory
Найти точный актуальный repo/branch/SHA по мастер-шаблону; не угадывать из обрезанного URL. Изучить AGENTS.md, stack, package manager, route registry всех 15 глав, существующие компоненты/tokens, API/data/state/state machine, pricing/offer config, i18n, shared demo session, booking modes. Отделить живые функции от mock/simulation. Снять baseline на матрице размеров, запустить existing tests/build/lint/typecheck, фиксировать существующие дефекты.
AC: реестр реальных файлов, маршрутов, SHA и результатов, baseline screenshots, ноль runtime edits, не выдумывать интеграции; при неопределённом repo остановиться.

### W01 — Global shell and navigation (A03,A04,A05,A30)
Safe-area header, hero location ниже header, chapter rail с названием, 5 групп/15 глав, hash/id, scroll spy, history/back. Компактный header на всех устройствах, один menu. Не устанавливать обязательный scroll snap.
AC: 15 якорей работают, current chapter синхронизируется меню/scroll/back; на матрице нет наложения текста и controls, шапка не бликует, CTA доступна, body не overflow, клавиатурные Tab/Esc работают.

### W02 — Visual system and editorial sections (A01,A02,A04,A05,A14,A20,A29)
Постепенно перевести shared tokens/primitives, H1/H2 и typography, spacing, media crop; сохранить logo и фирменную палитру. Обновить Identity board и hero/finale: меньше декора, ясная primary CTA, редакционная композиция.
AC: review snapshots всех состояний/тем и 3 образцов media; contrast 4.5:1 normal /3:1 large/control target; длинные имена/локали wrap; не обрезаны подписи; без глобального изменения property-specific identity.

### W03 — Website Studio (A06–A08)
Один currentPage и viewMode; компактный toolbar; убрать дублирующий внешний pager, если tabs уже выполняют действие, или сделать вторичным. Внутренний guest-site nav остается функциональным. Tablet preview, Auto + manual preserve. Рамка preview по реальному контейнеру, фиксированные aspect ratio только где полезны, без clipping. Сохранить actual web links, различать concept/working demo. Accessible fullscreen/restore; не обходить CSP/изоляцию iframe.
AC: все 4 страницы × 5 режимов; no accidental horizontal overflow; выбор страницы/режима/данные сохраняются при переключениях, resize и Fold toggle; expand/close 5 циклов, Esc/Back, focus/scroll restore; фактический сайт открывается, не утверждать до проверки.

### W04 — Discovery (A09–A11)
Один activeStep 1–7, отображение 3 macro phases и соответствующего результата. Google Search, AI Overview, ChatGPT, Perplexity, Local, Website, Direct request — все сохранены. ATELVIAN simulation shell, не визуально точная имитация real provider; no-live заметно. Play/Pause/prev/next/replay без дублирующих controls, autoplay по явному выбору, остановка на exit/manual.
AC: последовательность 1→7→1, выбор канала синхронен результату, нет stale content; manual/pause/exit стоп, reduced motion доступен, все ссылки работают; fake live result/citation отсутствует.

### W05 — Direct reservations (A12,A13)
Room gallery + selected summary; форма с явным labels, крупных checkbox и buttons, validation/error, estimate рядом с review. Четко обозначить direct inquiry/booking mode и simulation, optional costs unit по текущим данным. Не менять price engine и payload/API; review не submit; existing explicit confirmation.
AC: captured La Mansarda €410 ×2 nights = €820; смена дат/rooms/guests/extras дает outputs baseline engine; ошибки invalid dates/capacity/required fields согласно реальному движку; no duplicate submit; loading/error/retry; inquiry-only не превращается в booking; никакого реального платежа/брони от просмотра.

### W06 — Revenue Intelligence (A14,A15)
Результат (estimated) focal point, model inputs рядом; comparison current→scenario одинаковая шкала с +10 п.п. из captured 50→60%; details fees/scenario table раскрываемые, период/валюта/допущения видимы. Формула и стоимость из конфигурации, не менять без разрешения.
AC: сравнить fixture 18 rooms, 30 days, 417 ADR, 65 occupancy, 50 OTA, 15 commission, 20 shift, setup €0, subscription €49. В видео €2,146.51/month и €25,758.06 year 1. Воспроизводимость/округление по engine baseline; если расходится, сообщить, не править формулу самовольно. Все 0/10/20/40 presets, zero/negative/boundary cases, без гарантированной экономии, table readable.

### W07 — Guest OS (A16)
Группировка 9 функций с 3 ключевыми сценариями, More/details, не удалять destinations. Phone usable width, понятные и неразорванные labels; QR specimen и direct link.
AC: 9 destinations доступны; при 320/344/360 нет «Concier/ge», «Service/s»; tap target 44×44 CSS px как цель, accessible labels, QR действительный только при проверенной ссылке, direct alternative, existing session/RBAC intact.

### W08 — Service journey (A17–A19)
Один illustrative timeline Requested/Assigned/Accepted/In progress/Completed; 3 roles desktop, adaptive 2/1; Guest, Reception, Staff синхронизированы, status text/icon, compact completed action, Replay, disabled Next, actual demo отдельно. Не вводить realtime/ETA/notifications без существующего backend.
AC: 5 stages ×3 roles согласованы; illustrative buttons не мутируют реальные демо-записи; actual route использует existing state machine; завершение текстом, accessible status announcement, честная refresh semantics.

### W09 — Owner Command Center (A20,A21)
Главные KPI booking value/bookings/open requests/tasks, prioritized actions, role selector, sample period. Chart единая легенда, zero baseline, доступное summary; booking value не accounting revenue. Убрать лишние рамки.
AC: сравнить sample chart 580/340/410/580/340/410/580; 4/7 =57% direct; data labels/currency/date readable; 6 workspace destinations с существующими правами; missing data не подменять нулём.

### W10 — Growth Observatory (A22)
Client-friendly readiness summary, существующие evidence items и derived action plan; отличие readiness от not measured/not connected. Без новых paid providers.
AC: 1/6 ready, 5 evidence-needed, organic visibility/AI citations not measured соответствуют состоянию; нет fake scores/rankings/citations; единый source checklist, links к evidence/workspace.

### W11 — Design Universe (A23)
3–4 релевантные editorial cards сначала, full 12 доступны; study честно labeled, фото только approved/licensed; preserve counts.
AC: все 12 directions доступны, 0/12 остается пока не одобрены реально; broken/placeholder assets не выглядят как реальные одобренные фото, клавиатура и responsive cards.

### W12 — Connected Ecosystem (A24,A25)
One selection state, схема, detail и workspace link synchronized. Mobile list вместо сжатия diagram. Session snapshot с honest empty state и refresh, начать сценарий явно.
AC: 6 modules Website/Booking/Guest OS/Staff OS/Owner OS/Growth ведут в правильные existing workspaces; session сохраняется/изолируется между гостиницами, visualization не мутирует данные, stale/error/zero states.

### W13 — Commercial proposal, activation, finale (A26–A29)
Personal cover, setup/monthly, approved scope, excluded domain/external cost, terms, one CTA; general pricing вторично. 6 milestones + deliverables + owner approval gates, не обозначать completion без данных. Финал с CTA того же offer.
AC: €0 + €49 только если текущий config этого offer; другой отель использует собственные цены, валюта/период корректны, не hardcode general tariff; missing/conflicting config flagged before sending. Review не создает payment/contract/publication. 6 milestones, invitation и Return to arrival работают; long locale fits.

### W14 — QA and controlled release
Run responsive, state, accessibility and performance matrix. Перед production обязательно preview и отдельное разрешение.
AC: 0 unresolved P0/P1; P2 documented, baseline logic/data parity, actual logs/screenshots, owner review. Нельзя объявлять 10/10 по одним HTTP-проверкам.

## 6. Motion & feedback
Существующая motion library или CSS; не добавлять лишнюю зависимость. Предлагаемые timings: micro 120–180 ms; tabs 160–240; modal 180–260; editorial reveal 300–550 ms; movement 4–12px. Не анимировать reflow на resize, prefer transform/opacity, резервировать aspect ratio. No scroll hijack, auto sound, repeat animation, задержки CTA. Reduced motion убирает parallax/large motion/autoplay; ручные controls. Hover не единственный способ. Loading/empty/error/retry и status feedback; не pretend live. Video не доказывает фактические milliseconds.

## 7. Reusable commercial template / data contract
Не клонировать 15 глав под каждый отель. Инвентаризация существующей модели; add presentation metadata only if needed using existing config, no schema/API change без решения. Hotel ID/slug/name/location/approved facts/locale; brand theme/logo; media provenance/approval/focal points; rooms/rates/currency/units; booking mode (informational/inquiry/native/connected/external только по реально поддержанным); enabled modules/routes; offer version/setup/monthly/scope/exclusions; demo mode/session. 
Проверить 3 fixtures: fictional Villa Aurelia, небольшой business hotel с длинным именем/мало фото, resort с длинными локалями. Никаких утечек чужих названий, фото, цен, demo session или contact details. Missing facts — draft/not verified или graceful omission, не придумывать реальные фото, отзывы, наличие, данные. Не публиковать до owner approval. Не менять auth, permissions, pricing, API/DB, state transitions, payments, external services без отдельного разрешения.

## 8. Quality gate / release criteria
- Geometry: document.scrollWidth ≤ viewport +1 CSS px; исключение только явного локального preview с понятным доступом. При 200% zoom/reflow, font scale, длинных локалях никаких скрытых controls, word splits, trap. Top/mid/bottom и safe-area, browser toolbar, клавиатура, portrait/landscape.
- Test current browser stack and Playwright if already present. Chromium mobile/desktop, WebKit/Safari, Firefox as supported. Physical Samsung Galaxy Z Fold 5 closed/open, auto/manual, orientation, keyboard, resize обязательны для окончательной приемки при наличии устройства. Emulation ≠ physical QA.
- Accessibility WCAG 2.2 AA target, not claimed compliance: semantic headings, labels, status aria, aria-expanded/selected, focus/keyboard, forms, contrast 4.5:1 normal and 3:1 large/control target, 44×44px tap design target; axe or equivalent 0 critical/serious + manual checks.
- Perf targets proposed: representative cold load, real field p75 LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1. Local median ≥3 runs on representative mobile throttle, not field. Compare baseline JS/media/network, target ≤10% uncontrolled JS growth; optimize hero/lazy below fold, no jank, no unused network. Report actual results.
- Functional baseline parity: direct request review/confirmation distinct, room/date/extras, no real payment from demo; calculator presets; 7-step discovery; service statuses; all 6 ecosystem modules and owner roles; all 15 chapters; offer/approval. Loading/error/back/refresh/session isolated, auth checks intact. No unexplained build/lint/typecheck/test failures.
- Commercial validation: 5 representative owners if available, target ≥4/5 can identify property, open demo site, understand direct request, distinction simulation/real, find price and review invitation within 3 minutes unaided. Evaluate proposal→site→invitation→contact only with existing consent/analytics policy. No guaranteed conversion.
- Evidence: baseline vs after screenshots at same route/state/viewport, videos for folded/inner/desktop, test command/results, unresolved register, actual SHA/PR, rollback. Visual review, not just counts of HTTP hits.
- DoD: no P0/P1, all 15 chapters available, logic/API/data parity, responsive and keyboard/touch tests passed, truthful simulation/offer, isolated per-hotel configuration, approved preview. No production release by default.

## 9. Prompt to Codex
Ты Senior Frontend Architect + Senior UX Engineer ATELVIAN (Markarian Technologies). Используй этот аудит и кадры как исходную доказательную базу. Не пересоздавай продукт. Сначала выполни только W00: идентифицируй актуальный репозиторий/SHA/branch, прочитай AGENTS.md, конкретные файлы/маршруты/данные, baseline screenshots и реальные тесты. Согласуй PR plan. Далее только по команде пользователя: W01 → W02 → W03 → W04 → W05 → W06 → W07 → W08 → W09 → W10 → W11 → W12 → W13 → W14, P0 приоритетно. Каждый пакет — отдельный проверяемый PR. Не изменять бизнес-логику, API/schema/auth/permissions, формулы, flow, prices и live-data без согласия. Не подключать платные сервисы, не тестировать реальные платежи/брони, не деплоить production без разрешения. Не имитировать настоящие integrations/AI citations/availability/approved media. Сохранять 15 глав и существующие маршруты, разделять illustration и actual demo, сохранить персонификацию и shared session. Если наблюдение видео не соответствует текущему коду — зафиксируй, не исправляй вслепую. Если визуальная функция требует backend — обозначь blocker вместо fake UI.

После каждого этапа: ID пакета + A-ID, реальные paths/SHA/PR, изменения, before/after одинакового viewport/state, фактические команды и результаты tests/lint/types/build, Desktop/Tablet/Mobile/Fold cover/inner acceptance pass/fail, baseline regression parity, accessibility/motion/perf, блокеры/остаток/rollback. Отдельно отмечать «physical Fold not tested», если только эмуляция. Процент готовности только на основе закрытых критериев, не выдумывать. Не заявлять 10/10 до визуальной и пользовательской приемки.

## 10. Решения и ограничения автора
Предложенные акты, tokens/HEX, новую компактную навигацию, Tablet selector, положения блоков, timings и quality budgets я рекомендовал самостоятельно; это не ранее утвержденные требования. Цена в записи €0 + €49 может быть легитимным частным предложением; проверять offer config. Аудит основан на видеозаписи, не live-продукте. Никаких реализаций, изменений репозитория, тестов, деплоев и API/DB операций не выполнялось.