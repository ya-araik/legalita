# SEO migration record: legalita.ru

Статус: **этап A реализован по публичным данным; поисковые выгрузки и реквизиты оператора ожидаются**.  
Дата публичного аудита: 15 июля 2026 года.  
Canonical host: `https://legalita.ru`.

## 1. Назначение документа

Документ является источником истины для миграции с Tilda на Next.js. Он фиксирует публичный baseline, URL-матрицу, критичные DNS/SEO-сигналы, ограничения аудита, launch gates и будущую волну SEO-изменений. Домен не меняется, поэтому Change of Address в Google Search Console и «Переезд сайта» в Яндекс Вебмастере не применяются.

Официальные руководства:

- [Google: hosting move without URL changes](https://developers.google.com/search/docs/crawling-indexing/site-move-no-url-changes)
- [Google: site moves and migrations](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)
- [Google: JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Яндекс: смена структуры и дизайна](https://yandex.ru/support/webmaster/ru/recommendations/changing-site-structure)
- [Next.js: Metadata API](https://nextjs.org/docs/app/getting-started/metadata-and-og-images)

## 2. Публичный baseline старого сайта

### URL и индексируемость

| URL | Старый ответ | Старый canonical | Состояние | Новый ответ |
|---|---:|---|---|---:|
| `https://legalita.ru/` | 200 | `https://legalita.ru` | В sitemap, index/follow по умолчанию | 200 |
| `/page39572984.html` | 200 | self | Политика, в sitemap, фактически orphan | 200 |
| `/page39563705.html` | 200 | canonical на главную | Полная копия главной вне sitemap | 308 → `/` |
| `/politika.html` | 404 сейчас | — | Обнаружен в Common Crawl 2021 | 308 → `/page39572984.html` |
| HTTPS `www` | 200 | canonical без `www` | Дубль host | 308 → apex с тем же path/query |
| HTTP apex | 301 → HTTPS | — | Корректно | один 308 → HTTPS apex |
| `/page39572984.html/` | 404 | — | Не нормализовать | 404 |
| Неизвестные пути | 404 | — | Hard 404 | hard 404/410 |

Query-параметры, включая UTM, отдавали 200, а canonical очищал параметры. Новая версия сохраняет это поведение. Для host/protocol redirect query не удаляется.

Старые якоря, сохранённые как alias рядом с новыми семантическими секциями:

- `#rec639895199` — о компании;
- `#rec645503304` — услуги;
- `#rec639903368` — процесс;
- `#rec639938586` — отзывы;
- `#rec639938959` — контакты.

### Metadata и семантика

| Параметр | Главная Tilda | Политика Tilda |
|---|---|---|
| Title | `Легалита` | `Политика конфиденциальности` |
| Meta description | отсутствует | отсутствует |
| Canonical | `https://legalita.ru` | self |
| OG description | пустой | пустой |
| OG image | относительный logo 63×57 | нет полезного изображения |
| Twitter Card | отсутствует | отсутствует |
| H1 | `Наш спектр услуг` | H1–H6 отсутствуют |
| Основной контент | около 1 500 слов в исходном HTML | около 734 слов |
| JSON-LD | отсутствует | отсутствует |
| Microdata | 5 повторяющихся ImageObject | отсутствует |
| `html lang` | отсутствует | отсутствует |

На этапе A сохранены title и H1 главной, чтобы не смешивать смену стека с новой семантической стратегией. Добавлены `lang="ru"`, абсолютный canonical, корректные Open Graph URL, crawlable policy link и осмысленная доступность. Коммерческий description и новый LegalService graph относятся к этапу B.

### Контент и internal linking

Сохранены:

- Legalita / «Легалита», Бадалян Цагик Аршалуйсовна и начало работы в 2014 году;
- адрес Бардина, 32/1, два мобильных телефона, email, Telegram, WhatsApp и Instagram;
- общие услуги, семейное и наследственное право, недвижимость/ЖКХ, трудовые и долговые споры, банкротство, страховые споры и автоюрист;
- процесс работы, электронный документооборот, конфиденциальность, бюджет, честность, открытость и отчётность;
- пять исторических анонимных отзывов 2016–2023 годов;
- Yandex Maps с координатами `56.801582, 60.570139`.

Исправлены явные опечатки и пунктуация без изменения смысла. Не перенесены ошибочный marker title `Гелалита`, дефолтный центр карты Нью-Йорка, Tilda badge и пустой placeholder. Политика теперь является настоящей ссылкой, а не визуальным текстом.

### Формы

Старый сайт содержал две Tilda POST-формы с JS-перехватом и Yandex SmartCaptcha. Inline-форма требовала имя и телефон, popup-форма — только checkbox согласия; текст политики не был ссылкой.

Новая версия использует единый контракт: обязательные имя, телефон, unchecked consent и версия политики; комментарий опционален. Серверные меры: Zod validation, Origin validation, honeypot, time-trap, HMAC rate limit. Заявки записываются в SQLite; публичного чтения нет.

### Robots и sitemap

Старый `robots.txt` разрешал общий crawl, блокировал `/tilda/*`, содержал `Host` и sitemap. Новый `robots.ts` удаляет несуществующие Tilda-служебные пути, запрещает `/api/`, сохраняет canonical host и sitemap.

Старый sitemap:

- 2 canonical HTTPS URL;
- оба отвечали 200;
- одинаковый `lastmod=2023-10-04`, хотя HTTP Last-Modified главной был `2026-05-22`.

Новый sitemap содержит те же две canonical страницы и реальную дату существенной миграции. `priority` и `changefreq` не добавляются.

### Медиа

Полный машинный инвентарь: [`docs/media-manifest.json`](./media-manifest.json).

- 16 внутренних image URL, 975 252 bytes;
- исходные Tilda-имена и `/images/*` URL сохранены;
- hero 1680×942, 330 KB;
- декоративная архитектура 1680×1124, 254 KB;
- два основных PNG-портрета 181 KB и 152 KB;
- старые `<img>` не имели alt, содержательные изображения часто были CSS backgrounds;
- новая версия использует `next/image`, dimensions, `sizes`, AVIF/WebP, priority только для hero/первого экрана и осмысленный alt для портрета.

### Производительность и headers

Лабораторный Lighthouse старой главной, mobile, 15.07.2026:

- Performance 93, SEO 92, Accessibility 85;
- FCP 1,9 s; LCP 2,63 s; CLS 0; TBT 50 ms; Speed Index 4,3 s;
- 43 запроса, около 1,14 MB transfer;
- LCP-элементом стал крупный cookie banner;
- PSI/CrUX field data недоступны из-за quota, поэтому показатели не являются полевыми.

Старый сервер имел HTTPS, HTTP/2 и gzip, но не отдавал HSTS, CSP, frame-ancestors/X-Frame-Options, X-Content-Type-Options и Referrer-Policy. Новое приложение добавляет эти заголовки; HSTS намеренно не включает поддомены из-за отдельного `mail.legalita.ru`.

### DNS, который нельзя заменять целиком

```text
TXT google-site-verification=S2_yBmhlTcms56d9npLEF0sro0Vh8LVvRjxXJNMMhE0
TXT yandex-verification: 077fca2f73b28531
TXT v=spf1 a mx ip6:2a0a:2b42:18:7623:: ip4:141.8.192.16 ~all
MX  10 mail.legalita.ru.
A   mail.legalita.ru = 141.8.192.16
```

При cutover изменяются только требуемые A/AAAA для apex и `www`. Verification, SPF, MX и `mail` сохраняются.

### Local SEO и E-E-A-T

- Эталон сайта: Академика Бардина, 32/1 и оба мобильных номера.
- Внешний каталог YP показывает конфликтующий адрес Белинского, 111, старые контакты и ошибочную категорию. После подтверждения доступа карточку нужно исправить.
- Flamp и другие открытые источники подтверждают Бардина, 32/1, но внешние карточки требуют отдельной ручной сверки.
- На сайте нет полных реквизитов организации, профилей команды, проверяемых credentials, кейсов с источниками и свежих подписанных отзывов.
- Старые анонимные отзывы не размечаются Review/AggregateRating.

## 3. Реализованная URL/SEO-конфигурация

- Next.js App Router, Server Components, основной индексируемый текст в initial HTML.
- `skipTrailingSlashRedirect: true`, отдельный 404 для `/page39572984.html/`.
- 308 для legacy paths и canonical host/protocol в `next.config.ts`/`proxy.ts`.
- Staging: `X-Robots-Tag: noindex, nofollow, nosnippet`; опциональный Basic Auth.
- Production: API/health всегда `noindex`; public pages index/follow.
- API responses и персональные ответы `Cache-Control: no-store`.
- Security headers и CSP учитывают только self, Yandex Maps и выключенные по умолчанию analytics.
- Неизвестные страницы возвращают реальный 404.

Автоматическая проверка после запуска приложения:

```bash
npm run test:url-matrix
```

## 4. PENDING DATA — обязательные поисковые выгрузки

Эти поля пока нельзя заполнить по публичному crawl. После получения данных документ и redirect-map пересматриваются до production либо отсутствие данных явно принимается через release gate.

### Google Search Console — последние 16 месяцев

- Performance/Search results: queries, pages, clicks, impressions, CTR, position;
- разрезы device, country и search appearance;
- Page indexing: indexed/not indexed и причины;
- Crawl Stats, Sitemaps, Core Web Vitals, Links;
- URL Inspection для `/`, `/page39572984.html`, `/page39563705.html`, `/politika.html`;
- Google-selected canonical и дата последнего crawl.

### Яндекс Вебмастер — последние 16–24 месяца

- поисковые запросы и страницы;
- страницы в поиске и исключённые страницы с причинами;
- статистика обхода и диагностика;
- внешние ссылки;
- обработка robots.txt и sitemap;
- проверка ответа сервера ключевых URL.

### Яндекс Метрика

- organic landing pages;
- search engine/source, device, region;
- цели и отправки форм;
- сопоставимые дни недели и сезонность.

### Дополнительно

- access logs старого хоста;
- backlink export;
- официальные карточки Яндекс Бизнес, 2GIS, Flamp, Zoon, YP, Правовед и их эталонный NAP.

После загрузки данных необходимо:

1. Добавить все обнаруженные traffic/index/backlink URL в матрицу.
2. Сравнить landing pages и запросы до и после миграции.
3. Зафиксировать числовой baseline кликов, показов, organic sessions и заявок.
4. Пересмотреть metadata и приоритеты этапа B.
5. Установить `SEO_BASELINE_APPROVED=true` только после review либо письменного принятия риска.

## 5. Этап B — после стабилизации

Не начинать ранее 28 дней после cutover и 14 последовательных стабильных дней без новых index/crawl ошибок и просадки более 15% относительно сопоставимого baseline.

Планируемые изменения:

- title: `Юридические услуги в Екатеринбурге — «Легалита»`;
- H1: `Юридическая компания «Легалита» в Екатеринбурге`;
- description: `Юридические консультации и представительство в суде для граждан и бизнеса: семейные, наследственные, трудовые и долговые споры, недвижимость, автоюрист.`;
- server-rendered graph `LegalService` + `WebSite` + `WebPage` после подтверждения реквизитов, часов и sameAs;
- отдельные service pages только с уникальным экспертным содержанием;
- ProfilePage/Person только с проверяемыми credentials;
- реальные кейсы, прозрачный принцип цены, источники и даты отзывов.

Запрещено использовать `Attorney`, коммерческий `FAQPage`, неподтверждённый AggregateRating и гарантии судебного результата.

## 6. Launch gates и мониторинг

До production обязательны:

- заполненные `LEGAL_OPERATOR_NAME`, `LEGAL_OPERATOR_REGISTRATION`, `PRIVACY_CONTACT`;
- утверждённая оператором политика и проверка уведомления Роскомнадзора;
- `RATE_LIMIT_SECRET` длиной не менее 32 символов;
- SEO export review или явное принятие риска;
- полный `npm test`, `npm run typecheck`, `npm run build`, URL matrix и Docker smoke;
- DNS snapshot и сохранение Tilda минимум 30 дней.

Проверка release-конфигурации:

```bash
SITE_ENV=production SEO_BASELINE_APPROVED=true npm run release:check
```

Мониторинг: первые 2 часа каждые 5 минут; до 48 часов ежечасно; дни 3–14 ежедневно; недели 3–8 дважды в неделю; до 12 недель еженедельно. Метрики: 4xx/5xx, p95 TTFB, рестарты, bot crawl, sitemap, selected canonical, indexed pages, organic pages/queries и сохранённые заявки.

Немедленный rollback: sitewide noindex/Disallow, чужой canonical, loop, недоступность canonical URL, отсутствие основного raw HTML, неработающие формы/SQLite или TLS/DNS failure. Технические пороги: 5xx >0,5% за 10 минут, ошибка >1% URL-матрицы или p95 TTFB >2 s в течение 30 минут.
