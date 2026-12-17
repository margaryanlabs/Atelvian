# ATELVIAN — UX / UI MASTERPLAN 10/10
Markarian Technologies · Chief Design Office · 17.12.2026
Версия: AUDIT-01 / план, не реализация

## 0. Мандат для Codex

Цель: превратить показанный публичный ATELVIAN showcase и встроенные демонстрации в премиальный, последовательный digital hospitality experience, не потеряв текущих возможностей. Не создавать новый продукт или параллельное приложение. Не менять бизнес-логику, формулы, данные, статусы, авторизацию, платежи, бронирования, API, DB, права, интеграции, маршруты и смысл условий подписки без отдельного согласования. Не подключать платные сервисы, не публиковать production автоматически.

Источник: видео 1000072852.mp4, 111.77 с, 1080×1298, просмотрены 112 отсчётов с шагом ~1 с. Время приближённое. Это запись браузера на широком мобильном экране; фактические CSS-ширина, модель устройства, desktop/tablet/cover layout, DOM, звуковые эффекты, fps переходов, производительность, доступность, сетевые ошибки и серверная логика не установлены. Пустые области в кадрах 00:25, 00:48–00:49 — наблюдение, причина не установлена. Системные уведомления о закрытых вкладках и системная панель/календарь не являются автоматически ошибками сайта. В записи есть честные обозначения fictional/sample, no live connection и отсутствие транзакций; сохранить их.

Экспертная оценка: 6.5/10. Сильные стороны: Quiet Luxury, редакционный serif, фирменные зелёный/ivory/champagne, архитектурные изображения, реальные интерактивные переключатели, демонстрация гость–команда и прозрачное разграничение концепта от production.

Принцип: разделить маркетинговый рассказ, полноценную интерактивную демо-среду и рабочие кабинеты; не превращать главную в 20 подряд идущих кабинетов. Не удалить нынешние 20 глав поверхностно: составить карту «существующая глава → новая точка входа» и сохранить deep links, CTA и функции. Предлагаемые layout, палитра токенов, тексты, брейкпоинты и motion timings — рекомендации для согласования, не утверждение текущих CSS.

## 1. Реестр видео: наблюдение → решение → критерий приёмки

| ID | Время | Экран / наблюдение | Решение | Приёмка |
|---|---|---|---|---|
| F01 | 00:00–00:03 | Welcome Studio: заголовок, 6 шагов в 2×3, крупные карточки ниже экрана. Дублируется вводная фраза, текущий этап выделен слабее, основной выбор требует прокрутки. | Компактный stepper «1 of 6», название текущего этапа, одна краткая подсказка, карточки вариантов в читаемой сетке, скрывать лишние повторения. | При первом открытии видны этап, минимум 2 варианта либо понятный следующий вариант; шаги достижимы без горизонтального скролла. |
| F02 | 00:04–00:07 | Property и Scale: новые состояния выглядят почти одинаково; голубовато-бирюзовая заливка выбора на 00:07 визуально отличается от лесной системы. | Единый selected/focus/pressed через семантические токены; галочка + контрастная рамка; сохранение выбора. | Все 6 шагов имеют одинаковую семантику статуса; Tab, Enter, касание; возврат сохраняет значения, не меняет сценарий. |
| F03 | 00:08–00:10 | Goals, Design: компактный текст и карточки, в дизайне фото дают ценность, но выбор направления конкурирует с подписью и сложным контентом. | В Goals ясный single selection; в Design карточки с визуалом, названием, 1–2 характеристиками, отдельным action. | 3 сценария из текущих данных читаемы; выбор доступен с клавиатуры; preview соответствует выбранной теме. |
| F04 | 00:11–00:13 | Preview: сводка journey/property/rooms/priority/membership и Create my private account/Sign in/Compare membership/Request presentation одинаково требуют внимания. | Результат как законченный concept card: превью, параметры, рекомендуемый тариф и основание, одно главное действие. | Результат совпадает с выбранными значениями; цена и ограничения не изменены; вторичные действия остаются доступны. |
| F05 | 00:14–00:18 | Private Workspace сообщает, что account access не включён; Continue exploring возвращает к концепту/выбору. На записи CTA регистрации до этого ведёт в недоступный сценарий. | Не обещать активный аккаунт. Если auth реально выключен — честный CTA «Continue exploring» или действующий request flow; существующий sign-in только при доступности. | Demo не обещает создание аккаунта, которое невозможно; ни один CTA не заканчивается на необъяснённом dead end; не активировать auth искусственно. |
| F06 | 00:19–00:23 | Hero: красивый фон, но логотип мал, на одном широком мобильном экране CTA в шапке и 2 полноширинные кнопки в hero; заголовок на 4 строки. | Выразительная первая композиция: читаемый текст, оптимальный image crop/scrim, одна основная «Create your hotel», вторичная «Explore the platform», адаптивная шапка. | CTA и value proposition видны без прокрутки в поддерживаемых viewport; светлый текст сохраняет контраст на всех кадрах фона. |
| F07 | 00:24–00:25 | Digital Hotel: Website / Guest Space / Architect; внешний device frame, 00:25 большая нейтральная зона в Guest Space. | Live demo gallery с постоянной геометрией и загрузкой изображения; отдельное раскрытие full preview; компактные вкладки, явный demo marker. | Media не остаётся пустым: skeleton/готовый asset/error-retry; отсутствует вложенный горизонтальный scroll; выбор не теряется при закрытии. |
| F08 | 00:26–00:30 | Four acts, 20 sections, трансформация Before/With ATELVIAN, затем connected journey и прямые резервации/guest experience/command. Много однотипных рамок и вложенных панелей. | 4 главных маршрута со смыслом и preview; сравнение before/after одной композиции; свёрнутые подробности, полноценная карта всех глав. | Из каждого act пользователь за ≤2 взаимодействия открывает относящуюся демонстрацию, all sections и прямые ссылки сохраняются. |
| F09 | 00:31–00:33 | Choose your hotel journey: Create/Operate/Grow и последовательности; похожие текстовые карточки, повторный выбор направления после Four Acts. | Сделать единую карту сценариев: одна видимая текущая ветвь, 3 кратких этапа, основной CTA; Discover остаётся доступен как отдельный маршрут. | Выбор ветви переключает только соответствующие данные; нет дублирующих конкурирующих CTA на одном экране. |
| F10 | 00:34–00:37 | Architect: Brief/Preview/Design и три направления; заголовок частично уходит наверх при скролле, controls похожи, preview частично внизу. | Выделить собственный Studio shell: brief, 3 карточки направления, preview, design inspector; desktop split, Fold split при достаточной ширине, mobile tabs. | Три направления различимы по типографике, фото, палитре; не сбрасывать brief; clear selected; нет ложной надписи AI generation. |
| F11 | 00:38–00:43 | Website Studio: Identity 3 tab, Pages 6 button, Desktop/Mobile, затем маленький внутренний экран. В Fold режим Desktop визуально становится узким; много контролов до результата. | Единый top toolbar: identity, page, Auto/Desktop/Tablet/Fold/Mobile, full preview; viewport frame явно масштабируется, реальная адаптивность отдельно. | Все имеющиеся страницы и направления доступны, выбранные значения остаются при смене viewport; масштаб preview не меняет внешнюю ширину и не ломает текст; возврат в ту же позицию. |
| F12 | 00:44–00:50 | Twelve worlds: 12 почти одинаковых текстовых кнопок в 3 колонки; 00:48–49 появляются большие бежевые области с подписью изображения, Coastal/Tide House загружается далее. | Коллекция как editorial gallery с thumbnail, кратким названием/стилем, featured preview, 12 вариантов; cache/prefetch и явное loading/error для каждой темы. | Все 12 направлений выбираются; корректный img/focal point/credits, не спутать тему при быстрых переключениях; никаких необъяснённых пустых изображений после загрузки. |
| F13 | 00:51–00:55 | Premium Reserve: повтор hero, поля дат и гостей, системный Android date picker на 00:53; комнаты и rates ниже. | Показывать booking в одном ясном flow «Dates → Rooms → Review»; адаптивный range picker (если замена безопасна), доступная альтернатива/native input, summary. | Check-out после check-in, ограничения прежние, selected dates/guest count сохраняются; sample room/rate и отсутствие live booking обозначены до action. |
| F14 | 00:56–00:57 | 0%: крупная цифра и тарифные строки; важная оговорка мелкая. | Экономика через короткое сравнение OTA vs Direct, рядом комиссия ATELVIAN и другие расходы; полноценный calculator по ссылке. | 0% означает только target ATELVIAN commission, не гарантирует отсутствие payment/marketing/OTA расходов; ограничения читаются рядом с цифрой. |
| F15 | 00:58–01:05 | Guest Space: длинный вводный контент; внутри мини-app пять вкладок My stay/Concierge/Dining/Requests/Hotel guide, интерфейс меняет содержимое. Вложенная навигация у нижнего края записи и повторяющееся фото номера. | Guest App как самостоятельное immersive demo, компактный header, room context, actionable cards, app bottom nav в собственном scroll scope. | Все 5 вкладок доступны без выхода; таббар не перекрывает содержимое, сохраняет внутренний scroll и состояние; кнопки действительно ведут к существующим демо-действиям. |
| F16 | 01:06–01:09 | SYNAPSE: Received/Assigned/Accepted/In progress/Completed и два perspective. Это сильный сценарий, но status selector и timeline дублируются, текст мелок. | Один timeline + playback controls, Guest/Hotel segmented perspective, чёткая карточка «текущее состояние / следующее действие». | Каждая из 5 стадий показывает согласованные существующие данные в 2 перспективах; навигация назад/вперёд без изменения бизнес workflow. |
| F17 | 01:10–01:13 | Physical Collection: welcome card, room plaque, guide, QR; много таблицеобразного мелкого текста, ссылки SVG и цифровое demo. | Предметные mockup gallery с full image inspect, download и короткими спецификациями; явное разделение публичного QR и локального образца. | QR public preview scan тестируется на внешнем устройстве, локальный файл маркируется non-production; SVG download соответствует выбранной текущей теме; не раскрывать guest token. |
| F18 | 01:14–01:19 | Brand Studio: снова 12 кнопок и palette, разные стили (Metropolitan, Urban Loft, Avant-Garde), затем branded printed mockups. | Переиспользовать World selector и brand kit preview; каждой теме настоящий образ, palette, type pairing, application examples; сохранить связь с hotel identity. | Изменение темы согласованно обновляет logo/palette/specimens; фиолетовый допустим внутри Avant-Garde hotel brand, не в фирменной оболочке ATELVIAN без утверждения. |
| F19 | 01:20–01:21 | Hotel Command: вкладки Today/Reservations/Rooms/Operations/Finance в сетке; ledger выглядит карточкой landing, один пример GEL. | Самостоятельный reference workspace с операционной иерархией: context bar, workspace nav, primary data, inspector. | Все существующие разделы и записи видимы; никакой новой/выдуманной статистики; статус/валюта/сумма полностью читаемы, пустые состояния явны. |
| F20 | 01:22–01:26 | Living Hotel / Room Care: Assigned/Accepted/In progress/Completed и Privacy mode; 204, occupied, privacy, service task; DND блокирует обычную уборку. | Room readiness, guest privacy и task status отображать отдельными строками, объединить guidance/timeline без смешения состояний. DND — визуально блокирующий warning и явное объяснение. | При DND любой уже существующий запрет сохраняется; невозможное действие disabled с причиной; изменение статуса задания не меняет автоматически occupancy/privacy. |
| F21 | 01:27–01:31 | Commerce: изображения, Breakfast/Airport transfer/extended stay, select quantity, review; CTA и карточки растягивают страницу. | Компактный service catalog с ценой/единицей, детали по запросу, step-by-step review, итоговая сумма и currency. | Текущие услуги, цены GEL и правила approval сохранены; quantity и review работают по текущим правилам; sample vs real order отделены. |
| F22 | 01:32–01:39 | Growth Intelligence: Overview/AURORA/HORIZON/Direct business/Action plan; Google mock, AIs not measured, source coverage; навигация 2×2+1, много вложенных рамок и мелкого текста. | Growth workspace: отдельные табы, overview insights, SEO search+inspection, GEO providers/cards, source coverage, action list с responsibility; badge sample/no coverage, незамеренное ≠ 0. | Все пять разделов и данные сохранены; mock явно подписан; никаких fabricated mentions/citations/search metrics; «not measured» не преобразуется в нули; action owner читаем. |
| F23 | 01:40–01:42 | Economics: плотная форма 2 колонки, RevPAR/shifted booking value, monthly saving и sensitivity table. | Desktop two-pane inputs/results, mobile последовательные cards и collapsible sensitivity; унифицировать financial number formatting и assumptions. | Формула и дефолты сохранены, golden fixture: показанные $756 gross monthly saving и $707 after subscription/entered incremental costs при исходных параметрах, если воспроизводятся репозиторным fixture. Не подгонять расчёт под видео; расхождения расследовать. |
| F24 | 01:43–01:47 | Intelligence Core, conceptual journeys, hospitality stories, снова Tide House; repeated green panels; сложно оценить связь модулей. | Архитектуру показывать читаемой картой «Website → Reserve → Guest Space → Hotel Command → Growth», с раскрытием demo journey и ссылками; fictional stories обозначены. | Все текущие links/сценарии достижимы, связи не заявляют несуществующую реактивную интеграцию; истории не выдаются за кейсы клиентов. |
| F25 | 01:48–01:51.8 | Membership, final CTA, footer: похожие предложения, много мелких ссылок, цены разных тарифов. | Pricing comparison с recommended plan согласно текущим правилам (не навязывать), implementation + monthly явно; сильная final CTA и сгруппированный footer. | 4 тарифа и текущие цены сохранены; ссылки footer работают; CTA не ведёт к выключенной регистрации/бронированию, если такая функция отсутствует. |

## 2. Целевая архитектура опыта

### A. Публичный showroom (marketing)
1. Hero: value proposition для независимого отеля, один основной и один вторичный CTA.
2. Четыре маршрута Create / Operate / Grow / Discover. Каждому — одно сильное изображение/мини-превью и понятный результат.
3. Transformation: before/after в одной системе координат.
4. Featured demos: Architect, Website Studio, Premium Reserve, Guest Space, Hotel Command, Growth. Не встраивать полные кабинеты по умолчанию; содержимое исходных глав сохранить по ссылкам или в раскрытии.
5. Концепции 12 Worlds, identity & physical brand — галерея с качественным референсом.
6. Economics (объяснение и ссылка), membership, final CTA, footer.
7. На desktop sticky nav с 4 маршрутами + Create your hotel; на compact — компактная шапка, меню и CTA. Контекст главы должен быть доступен, но не создавать ещё одну постоянно видимую громоздкую панель.

### B. Workspace shell (публичное demo, не production)
Каждый demo получает собственный layout с контекстом и отдельной прокруткой основного контента:
- header: back to platform, модуль, Demo/Reference, full-screen (если применимо);
- nav: только внутренние разделы этого модуля;
- canvas: основной результат;
- inspector: настройки/уточнения — справа на wide, ниже или bottom sheet на compact;
- close/back возвращают на исходную главу, исходный scroll position и selection;
- deep links открывают нужную главу, включая refresh и browser back/forward. Не вводить новый роутер, если существующего достаточно.

### C. Guided Concept
Сохранить существующие шесть шагов Direction → Property → Scale → Goals → Design → Preview. На первом экране — выбрать; после выборов — исходная сводка и next step. Не запрашивать email/телефон, если концепт требует no details/card/account. Процесс регистрации отдельно и только если доступен. Кнопку назад, restart и подтверждение reset делать предсказуемыми.

## 3. Design System — предлагаемые стартовые токены (проверить существующие)

Не подменять фирменную палитру копированием чужого UI. Сначала инвентаризация CSS variables/theme. Следующие значения — предложенный fallback, адаптировать к реальным утверждённым токенам, проверить контраст:
- ink #18231E; forest #15362C; dark forest #10251E;
- warm ivory #F4F1E8; paper #FCFAF4; subtle #EAE4D8;
- champagne #C9AE7A; on-champagne #17231C; muted text #536159;
- border #D8D3C6; error #A33832; warning #8C581E; success #28704F.
- Selected: forest background + white, либо forest border + icon и tint; никогда лишь смена цвета. Hover/pressed/focus distinct. Внутренние темы отелей имеют свои токены и не заражают ATELVIAN shell.
- Типографика: использовать существующий serif для editorial display, sans для навигации, labels, data, body. Не загружать дополнительные шрифты без надобности. Font sizes: display clamp(36px, 5vw, 76px); section H2 clamp(28px, 3.2vw, 48px); H3 20–28; body 16–18; data 14–16; caption 12–14, важные ограничения 14–16. Интерлиньяж body 1.5–1.65; display 1.05–1.18. Числа tabular-nums.
- Space scale 4/8/12/16/24/32/48/64/96. Desktop section padding 72–112, tablet/Fold 40–64, mobile 32–48. max-width 1280–1440px для showroom, 65–75ch для prose. Workspace ширина fluid.
- Radius 4–12; умеренные границы, фоновые уровни; избегать box-inside-box без смысла. Не вводить повсеместные большие радиусы/градиенты/стекло.
- Action styles: primary forest или champagne по контексту, secondary outline, tertiary text link. Один primary на decision group. 44×44 CSS px target минимум (рекомендация 48 mobile); видимый focus 2px и offset; disabled с причиной при необходимости.
- Layout media: predetermined aspect-ratio, object-fit, focal point, responsive srcset/sizes, image credits рядом/в info; не выдавать референсы за фото реальных клиентских отелей.
- Components (имена условные, найти существующие аналоги): Header, ChapterNav, DemoShell, Stepper, SelectionCard, SegmentedTabs, MediaFrame, PreviewToolbar, Gallery, Modal/Drawer, StatusChip, Timeline, EmptyState, ErrorState, Notice, BookingSummary, DataCard, AccessibleTable, PriceCard.

## 4. Responsive / device contract

CSS pixels/container width, а не UA detection. Предложенные контрольные ширины: 320/360/390/412/480/600/768/820/1024/1280/1440/1920. Фактическое устройство Fold проверить отдельно в portrait/landscape, cover/unfolded и multi-window. Скрин из видео не доказывает точную CSS-ширину.

| Режим | Showroom | Workspace | Поведение |
|---|---|---|---|
| Desktop ≥1280 | 12-column grid, 2-column hero, image-led 4 journeys | nav / main / inspector, inspector около 320–380 px только при достаточном пространстве | keyboard, focus, pointer, deep links; full preview не ломает scroll |
| Compact desktop / Tablet 768–1279 | 8-column; 2-column cards; ограничить line length | adaptive split, inspector collapsible/drawer, не сжимать основное содержимое | portrait/landscape; минимум две читаемые колонки только при фактической вместимости |
| Mobile ≤767 | 4-column, одна основная колонка, hero без микротекста | top context + fullwidth canvas, sticky bottom action без перекрытия, sheet для инспектора | touch 44/48 px, safe-area, viewport height, keyboard, native back |
| Fold cover | правила компактной ширины, в т.ч. 320 CSS px | один panel; controls wrap/select; no desktop miniature | проверка узкого ввода и клавиатуры |
| Fold unfolded | adaptive tablet / split при реальной ширине ≥примерно 760–800 и min widths | main + inspector если помещается; при недостатке — full canvas + sheet | open/close не сбрасывает состояние; без UA sniffing, ResizeObserver/container queries, media queries |
| Split/multi-window | независимая адаптация по container | collapse panels при нехватке ширины | проверить изменение viewport live |

Особые правила:
- 100dvh с fallback, env(safe-area-inset-*); sticky элементы не закрывают табы/формы, body scroll lock только у modal.
- CSS grid minmax(0,1fr), min-width:0, text wrap, ограничить overflow только по компоненту (не скрывать глобально дефекты).
- Возможное сегментированное viewport/foldable API — progressive enhancement, не обязательная зависимость.
- Website Studio preview mode не равен viewport приложения; preview emulation ширины/рамки внутри, режим Auto следует доступному контейнеру. Сохранять Manual mode отдельно от Auto; если current repo не имеет Tablet/Fold — добавить только presentation features, не изменять hotel data.
- Shift between cover/unfolded: preserve URL, step, chosen world, active tab, form draft, demo stage, scroll/anchor; cross-resize не должен приводить к reload.
- Контрольные действия 10 циклов fold/unfold в активном Studio, форма Reserve, wizard, Guest Space, Growth; не потерять значения. Проверить Android Chrome на реальном Fold и iOS Safari/desktop browsers. Эмуляция = предварительная проверка, не сертификат устройства.

## 5. Motion / interaction contract

Из видео видно быстрое касание и скролл; невозможно доказать точный timing/fps или наличие spring. Не добавлять агрессивный scroll hijack, постоянный parallax, cross-page effects. Элегантность = отзывчивость.
- button feedback 100–150 ms; tabs 150–220 ms; panel/modal 220–320 ms; media fade 180–250 ms после decode; easing standard ease-out; animate transform/opacity, не layout.
- Сохранять размеры при смене контента; skeleton соответствует конечному aspect ratio; отменять/игнорировать устаревшие media responses (last selection wins).
- prefers-reduced-motion: выключить несущественное движение, auto-scroll/loop pause; без обязательного animation delay.
- Синхронно обновлять active state; не блокировать ввод на анимации; loading/error/empty/success в каждом действительно асинхронном состоянии.
- Full-screen/dialog: Escape, кнопка Close, pointer/touch, фокус внутри, восстановление фокуса/scroll; browser back не уходит неожиданно; не использовать произвольное двойное модальное окно.

## 6. Backlog — порядок реализации и acceptance

### S00 · Baseline / evidence / no regression (P0)
- Найти репозиторий/ветку, зафиксировать HEAD, routes, components, styles, assets, tests, фактические доступные CTA и flags. Ничего не менять на этапе baseline.
- Снять screenshots before по контрольным viewport и существующим 20 главам; зафиксировать справочник current routes/IDs; mapping F01–F25 → реальные файлы. Составить inventory of demo vs live и цена/формулы/permission.
- Запустить существующие unit/integration/e2e/build/lint; задокументировать baseline failures, не приписывать себе исправление без теста. Если тестов нет — добавить characterization tests в scope этапа.
- Выход: baseline.md + screenshot list + supported paths + зафиксированная матрица функциональных сценариев. Принять только после сравнения.

### S01 · Foundations and accessibility (P0)
- Переразметить токены, typography, spacing, selected/hover/focus/disabled. Компоненты переиспользовать; не переписывать роутинг.
- Исправить responsive containers, sticky/scroll collision, 320px overflow, safe areas, accessible labels, tab semantics.
- Приёмка: 4.5:1 обычный текст, 3:1 крупный/значимые визуальные границы и фокус; keyboard all actions, focus visible; labels announce; no axe critical/serious on in-scope routes (автотест не заменяет manual). На 200% zoom текст/контент доступен, 320px без горизонтального скролла страницы; локальные широкие таблицы имеют доступный скролл с видимой подсказкой.
- Все existing tokens mapping, единая документация; сравнить скриншоты before/after.

### S02 · Global navigation and landing narrative (P0)
- Hero, header/mobile menu, sticky chapter nav, four act cards, before/after, final CTA, footer. Полная карта текущих секций, сохранение якорей/links, не менять копирайт смысловых условий.
- Приёмка: из hero до guided concept 1 клик; до каждой из 4 ветвей ≤2 действия; любая из прежних 20 глав достижима; back/forward и direct link сохраняют правильный state; логотип/CTA читаемы; нет перекрытий при scroll и menu open; no fake customer results.

### S03 · Guided Concept and Private access (P0)
- F01–F05: компактный 6-step form, reusable selection cards, title/step, image gallery, preview summary. В disabled auth — честная ветка. Не реализовывать новую регистрацию.
- Приёмка: пройти полный flow минимум по 3 направлениям и 2 размерам отеля; все defaults и tariff suggestion прежние; back сохраняет выбор; restart очищает только по установленному правилу; CTA целевой route соответствует capabilities; no new personal data requests.

### S04 · Architect, Website Studio, Twelve Worlds, Brand Studio (P1; media bug P0)
- F07/F10–F12/F18: DemoShell, preview toolbar, media states and asset audit, world selection. Gallery + filtered primary preview. Modal/full-screen restore. Theme boundaries.
- Приёмка: проверить 3 existing Architect directions, 6 текущих Website pages и все 12 worlds/brand kits. Матрица fast-switch (10 последовательных переключений), offline/error, reload, open/close preview; последний выбор = показанный контент. Fullscreen keyboard/back/click close/scroll restore. No blank media after load; error displayed within defined network timeout. Ни один fictional property не становится client claim.
- Все наличные image credits и лицензии сохранены, новых фотографий отелей без права не брать.

### S05 · Premium Reserve, accommodation and membership (P1)
- F13–F14/F25: dates/rooms/review, summary, cards, pricing comparison. Existing native date input допустим, если сохраняется корректная доступность; custom range picker только с эквивалентной клавиатурой и поддержкой ввода.
- Приёмка: valid/invalid date range, leap/month boundaries, guests min/max согласно текущей логике, locale correctness, back, no live transaction. Prices from same current source of truth, no invented discounts, plan availability unchanged.

### S06 · Guest Space, SYNAPSE and physical collection (P1)
- F15–F17: mobile app shell, 5 sections, status timeline, Guest vs Hotel, physical mockups and downloadable files.
- Приёмка: traverse 5× guest sections, 5 service stages × 2 perspectives; compare exact record state; current requests workflow intact; QA QR with phone/APIs only when existing real link; no personal token in public demo.

### S07 · Hotel Command, Living Hotel, Commerce (P1)
- F19–F21: operational shell, workspace nav, distinguish active stay/room readiness/privacy/task, disabled with reason, service catalog and review.
- Приёмка: 5 current command tabs, correct GEL units, data table readable on 320/360; DND/accepted/in progress/completed scenario golden tests; no dnd bypass or new state changes; basket quantity and amounts unchanged; sample vs real operation persistent.

### S08 · Growth & Economics (P1)
- F22–F23: five growth tabs, SEO search/inspection, GEO providers/not measured, Direct Business source coverage, action cards, calculator two-pane & responsive metrics/sensitivity.
- Приёмка: verify all five tabs, examples/provider visibility, current semantics and disclaimers, no actual provider query performed unless it already works and is intended. No measured/verified claims for synthetic data. Compare existing economics fixtures on ≥10 scenarios incl. 0 OTA share, 0 shifted share, 0/100 occupancy, boundary values, paid cost, decimals, invalid input per original validation. Currency units/rounding and formula unchanged.
- Use $756 / $707 example as investigation reference, not new hardcoded data.

### S09 · Intelligence Core, stories, final narrative (P2)
- F24–F25: map actual conceptual relationships, unambiguously label isolated scenarios, fictional stories, visual finale. Group footer by actual routes.
- Приёмка: trace 3 existing journeys with no missing steps; accessible interactive links; not claim live orchestration; pricing and demo labels persist.

### S10 · Motion, performance, cross-device QA and release candidate (P1)
- Measure existing baseline and after on stated fixture; optimize lazy image loading below fold; preload only critical hero assets; avoid blocking font/image fetches; reserve layout.
- Proposed quality budgets: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 on defined comparable mobile test; lab INP where measurable or use interaction traces/TBT as proxy, not claim field INP. For test device/network record tool/method, medians of 3+ runs; field p75 only with RUM dataset. If baseline cannot reach target, document bottleneck and delta rather than fabricating.
- Playwright or repo equivalent: screenshots desktop 1440×900 and 1920×1080, tablet 768×1024 and 1024×768, mobile 320×700/390×844/412×915, cover 360×800, unfolded representative 768×930/820×1100 (not device hardware sizes), actual Fold open/close and Chrome/Safari separately. Screenshot every changed route/section, capture initial/loading/empty/error/selected/modal and long names/RU if supported. Include all browser viewport widths. Review at actual size.
- No unrelated changes, no production deploy; issue report for blockers.

## 7. Acceptance gate (release candidate)

1. Functional regression: existing passing checks remain green; no new console unhandled errors, missing assets or 404 on changed routes. Baseline failures separately recorded; no hiding tests.
2. Navigation: 20 chapter mapping, no dead-end CTA, no duplicate primary actions within same decision group, back/forward/close preserves context.
3. Layout: no unintended clip/overlap, no document-wide overflow at 320/360/390/412/480/600/768/820/1024/1280/1440/1920, overflow only in intentional component scroll; screenshot proof of each.
4. Accessibility: focus, keyboard, screen reader practical checks, contrast, zoom 200%, reduced motion, target size. Don't state WCAG conformance until actual audit.
5. Media: all assets referenced by 12 collections/brand kits/room examples, appropriate credit/alt; decode, lazy load, fallback and rapid switching.
6. Fold: cover/unfolded/landscape/multi-window while interacting; preserve user-entered values and selected preview modes, no reload or content loss; physical-device check marked required/pending until performed.
7. Trust: no fabrication of bookings, live rooms, AI search mentions, payment readiness, hotel customer cases; prominent sample/reference context; financial conditions unchanged.
8. Motion and performance: recorded comparable traces; no unnecessary animation, no layout jumps and no excessive input delay in tested interactions. Budgets in S10.
9. Code quality: reuse existing components and routing, test changed paths, lint/build, no secrets/API/DB changes, no new dependency without justification.
10. Human quality review: Design Office approve before deployment. «10/10» is target, not automated score; release requires human visual comparison.

## 8. Codex execution protocol

- Work in isolated branch based on actual current HEAD; after S00 report exact repo/branch/commit and blockers. Do not guess file paths. No production deployment.
- Implement per section S01…S10 with small reviewable commits; priorities P0 first (including media handling). Do not skip unfinished tests. Use available preview build only when explicitly approved.
- Per milestone deliver: scope; F IDs; real touched files; before/after screenshots for each required viewport; changes + rationale; tests exact command/output; regression proof, remaining issues, PR/commit SHA (only actual); no claims of finished live features based on demo.
- If code reveals logic risk, stop that subtask, explain the minimal proposed change, ask approval. Preserve unmodified business logic.
- Keep full persistent backlog with statuses Not started / In progress / Blocked / Verified. Nothing is verified until it passes defined checks. If actual test is impossible, mark pending, not success.

## 9. Действия, которые не выполнять в этом заказе

Ни одного коммита, PR, деплоя или изменения production. Не менять тарифы/денежные формулы/политику privacy/PMS/reservation/AI, не создавать мнимые production integrations. Этот документ является техническим планом для следующего, отдельно подтвержденного этапа.
