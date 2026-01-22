# PlanGo

Чернетка структури для веб-платформи планування подій та подорожей.

## Структура
- `apps/web` — фронтенд (React + Vite + TypeScript).
- `apps/api` — бекенд (Express + TypeScript).
- `docker-compose.yml` — локальний запуск web, api та Postgres.

## Швидкий старт
1. Скопіюйте `.env.example` у `.env` і за потреби оновіть значення.
2. Встановіть залежності: `npm install` (з root, використовується workspaces).
3. Запустіть окремо:
	- Фронтенд: `npm run dev:web`
	- Бекенд: `npm run dev:api`
4. Або Docker: `docker compose up --build` (підніме db, api, web).

## База даних / Prisma
- У `.env` має бути `DATABASE_URL` (див. приклад). Для локального docker-compose це вже зібрано з змінних POSTGRES_*.
- Генерація клієнта: `npm run prisma:generate --workspace apps/api`
- Міграції: `npm run prisma:migrate --workspace apps/api`
- Інтерактивне редагування: `npm run prisma:studio --workspace apps/api`

## Наступні кроки
- Додати схему БД (Prisma + Postgres).
- Реалізувати auth (signup/login/refresh) і базові CRUD для подій/завдань/бюджетів.
- Додати інтеграції (Google Maps, SendGrid, Stripe) та колаборацію.