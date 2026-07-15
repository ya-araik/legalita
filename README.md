# Legalita

Новая версия `legalita.ru`: Next.js App Router, Tailwind CSS и SQLite. Текущий релиз реализует консервативный этап A миграции с Tilda. SEO baseline и launch runbook находятся в [`docs/seo-migration.md`](docs/seo-migration.md).

## Локальный запуск

Требуется Node.js 24.

```bash
cp .env.example .env.local
npm install
npm run dev
```

По умолчанию локальная база создаётся в `./data/legalita.db`. В Docker используется `/app/data/legalita.db`.

## Проверки

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Для URL-матрицы сначала запустите production server:

```bash
SITE_ENV=production \
LEGAL_OPERATOR_NAME='Тестовый оператор' \
LEGAL_OPERATOR_REGISTRATION='ИНН 0000000000' \
RATE_LIMIT_SECRET='replace-with-at-least-32-random-characters' \
npm start

npm run test:url-matrix
```

## Docker

```bash
cp .env.example .env
docker compose up --build -d
docker compose ps
curl http://127.0.0.1:3000/api/health
```

Compose содержит один Next.js service и named volume `legalita_data:/app/data`. Приложение само создаёт каталог, файл, таблицы и индексы. На staging health возвращает 200 без заполненных реквизитов; в production — 503 до заполнения launch gate.

### Внешний reverse proxy

TLS не входит в Compose. Внешний proxy обязан:

- направлять `legalita.ru` и `www.legalita.ru` на порт 3000;
- передавать корректные `Host`, `X-Forwarded-Host`, `X-Forwarded-Proto`, `X-Forwarded-For`;
- не добавлять промежуточные redirects;
- сохранять access logs минимум на период миграционного мониторинга;
- обеспечивать один 308 от HTTP/`www` на `https://legalita.ru/<path>?<query>`.

Приложение также проверяет forwarded host/proto и выполняет canonical redirect, если запрос дошёл до него.

### Backup/restore volume

Для согласованной холодной копии сначала остановите приложение:

```bash
docker compose stop app
mkdir -p backups
docker run --rm \
  -v legalita_legalita_data:/data:ro \
  -v "$PWD/backups:/backup" \
  alpine sh -c 'tar czf /backup/legalita-data.tgz -C /data .'
docker compose start app
```

Имя volume проверьте через `docker volume ls`; оно зависит от имени Compose project.

Восстановление выполняется только в остановленное приложение:

```bash
docker compose stop app
docker run --rm \
  -v legalita_legalita_data:/data \
  -v "$PWD/backups:/backup:ro" \
  alpine sh -c 'rm -f /data/* && tar xzf /backup/legalita-data.tgz -C /data && chown -R 1001:1001 /data'
docker compose start app
```

После восстановления `/api/health` должен вернуть 200, а файл — оставаться доступным пользователю UID/GID 1001.

## Production gate

Перед запуском заполните реквизиты оператора данных, секрет rate limit и подтвердите review поискового baseline:

```bash
SITE_ENV=production \
SITE_URL=https://legalita.ru \
LEGAL_OPERATOR_NAME='...' \
LEGAL_OPERATOR_REGISTRATION='...' \
PRIVACY_CONTACT='...' \
RATE_LIMIT_SECRET='...' \
SEO_BASELINE_APPROVED=true \
npm run release:check
```

Пароли, секреты и `.env` не коммитятся. Аналитика отключена, пока `YANDEX_METRIKA_ID`/`GOOGLE_TAG_ID` пусты; после включения она запускается только после согласия пользователя.
