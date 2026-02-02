# 🎵 Blizko Music - Быстрый старт

## Что готово?

✅ **Web App плеер** с ретро-футуристическим дизайном  
✅ **Telegram бот** (@blizko_music_bot)  
✅ **14 треков** синхронизировано с Google Drive:
- 8 альбомов (SLAVIC, WILD, CHINASKI, BAOBAD, BROKE, MMMM, NLO, VIBE)
- 6 синглов (Бошки, Бред, Будем знакомы, Вдох-выдох, Завтрак, Молодость)

## Что нужно сделать?

### 1. Развернуть на Render.com (5 минут)

Следуй инструкциям в файле `RENDER_DEPLOY.md`

Коротко:
1. Зайди на https://render.com
2. Создай Web Service
3. Выбери этот репозиторий
4. Добавь переменные окружения
5. Создай Postgres базу
6. Нажми Deploy

### 2. Настроить Telegram Web App (2 минуты)

1. Открой @BotFather в Telegram
2. Выбери /mybots → @blizko_music_bot
3. Bot Settings → Menu Button → Web App
4. Введи URL вашего Render сервиса
5. Сохрани

### 3. Синхронизировать треки (1 минута)

После развёртывания:
1. Открой Shell в Render дашборде
2. Выполни: `node sync-simple.mjs`
3. Готово!

## Структура проекта

```
blizko-music-bot/
├── client/              # React фронтенд (плеер)
├── server/              # Express бэкенд (API)
├── drizzle/             # База данных (MySQL)
├── Dockerfile           # Docker конфиг
├── render.yaml          # Render конфиг
├── sync-simple.mjs      # Скрипт синхронизации треков
├── RENDER_DEPLOY.md     # Подробная инструкция Render
└── README.md            # Полная документация
```

## Технологический стек

- **Frontend:** React 19, Tailwind CSS 4, Vite
- **Backend:** Express.js, tRPC, Node.js 22
- **Database:** MySQL (TiDB Cloud)
- **Bot:** Telegram Bot API
- **Deployment:** Docker, Render.com
- **Storage:** Google Drive (rclone), S3

## Особенности дизайна

🎨 **Ретро-футуристический стиль:**
- Чёрный фон с эффектом сканирования
- Неоновые голубой (#00FFFF) и розовый (#FF00FF) цвета
- Эффекты глитча и цифровых артефактов
- Монопространный шрифт для технического вида

## Функциональность плеера

🎮 **Управление:**
- Play/Pause
- Skip Previous/Next
- Volume Control
- Progress Bar с Seek
- Category Selection (Альбомы, Синглы, Фиты, Демки)

📊 **Данные:**
- Список треков с длительностью
- История прослушивания
- Сохранение настроек (громкость, последний трек)

## Поддерживаемые форматы

- MP3
- WAV
- FLAC
- M4A
- AAC

## Переменные окружения

Основные (обязательные):
```
DATABASE_URL=mysql://...
TELEGRAM_BOT_TOKEN=...
NODE_ENV=production
```

Дополнительные:
```
JWT_SECRET=...
OAUTH_SERVER_URL=https://api.manus.im
VITE_APP_ID=...
OWNER_OPEN_ID=...
```

Полный список в `RENDER_DEPLOY.md`

## Команды для разработки

```bash
# Установка зависимостей
pnpm install

# Запуск в режиме разработки
pnpm dev

# Сборка для продакшена
pnpm build

# Запуск продакшена
pnpm start

# Синхронизация треков
pnpm sync:tracks

# Запуск тестов
pnpm test

# Проверка типов
pnpm check
```

## Что дальше?

После развёртывания ты можешь:

1. **Добавить больше треков** — просто загрузи их в Google Drive в папку `MUSIC/XXX` и запусти `sync-simple.mjs`

2. **Изменить дизайн** — отредактируй `client/src/pages/MusicPlayer.tsx`

3. **Добавить новые категории** — обнови `CATEGORIES` в `sync-simple.mjs` и `drizzle/schema.ts`

4. **Добавить обложки альбомов** — загрузи PNG/JPG в Google Drive рядом с треками

5. **Настроить бота** — отредактируй `server/botHandler.ts`

## Контакты поддержки

Если что-то не работает:
1. Проверь логи в Render дашборде
2. Посмотри консоль браузера (F12)
3. Убедись, что все переменные окружения установлены

---

**Готово! Твой Blizko Music бот работает! 🚀**
