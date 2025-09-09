# TMA Conference App - Frontend

Telegram Mini App для видеоконференций на основе Next.js 14.

## Технологии

- Next.js 14 с App Router
- TypeScript
- Tailwind CSS
- Telegram WebApp SDK
- Jitsi Meet Integration

## Установка

```bash
npm install
```

## Запуск в разработке

```bash
npm run dev
```

## Сборка для продакшена

```bash
npm run build
npm start
```

## Переменные окружения

Создайте файл `.env.local`:

```
TELEGRAM_BOT_TOKEN=your_bot_token
DATABASE_URL=sqlite:./dev.db
JITSI_APP_ID=your_jitsi_app_id
```

## Развертывание на Vercel

1. Перейдите на https://vercel.com
2. Импортируйте этот репозиторий
3. Установите переменные окружения
4. Разверните проект

Vercel автоматически определит Next.js и настроит сборку.

## Структура проекта

```
app/                    # Next.js App Router
├── layout.tsx         # Основной лейаут
├── page.tsx           # Главная страница
├── conference/        # Страницы конференций
└── rooms/            # Управление комнатами

components/            # React компоненты
hooks/                # Custom hooks
├── useTelegram.ts    # Telegram WebApp интеграция
types/                # TypeScript типы
├── telegram.ts       # Типы Telegram WebApp
```

## Интеграция с Telegram Bot

После развертывания обновите URL в конфигурации бота:
- Замените все `localhost` на ваш домен Vercel
- Убедитесь что используется HTTPS

## Функционал

- ✅ Интеграция с Telegram WebApp
- ✅ Отзывчивый дизайн
- 🚧 Создание видеокомнат
- 🚧 Присоединение по коду
- 🚧 Управление участниками
- 🚧 Интеграция с Jitsi Meet