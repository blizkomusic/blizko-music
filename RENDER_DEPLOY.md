# Развёртывание Blizko Music на Render.com

## Шаг 1: Подготовка

1. Перейди на https://render.com
2. Нажми "Get Started" и создай аккаунт (или войди в существующий)
3. Подтверди email

## Шаг 2: Создание Web Service

1. В дашборде Render нажми "New +" → "Web Service"
2. Выбери "Deploy an existing repository" или "Build and deploy from a Git repository"
3. Если нужно, авторизуйся с GitHub
4. Выбери репозиторий `blizko-music-bot`

## Шаг 3: Конфигурация сервиса

Заполни следующие поля:

| Поле | Значение |
|------|----------|
| **Name** | blizko-music-bot |
| **Environment** | Node |
| **Build Command** | `pnpm install && pnpm build` |
| **Start Command** | `pnpm start` |
| **Plan** | Free |

## Шаг 4: Переменные окружения

Добавь следующие переменные в разделе "Environment":

```
NODE_ENV=production
TELEGRAM_BOT_TOKEN=8561923474:AAFPVIDl6kz1W_lH2OChW_PT4hxOhYgoqyU
TELEGRAM_BOT_USERNAME=blizko_music_bot
JWT_SECRET=your-secret-key-12345
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im
VITE_APP_ID=your-app-id
OWNER_OPEN_ID=your-owner-id
OWNER_NAME=Your Name
BUILT_IN_FORGE_API_KEY=your-api-key
BUILT_IN_FORGE_API_URL=https://api.manus.im
VITE_FRONTEND_FORGE_API_KEY=your-frontend-key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
VITE_APP_TITLE=Blizko Music
VITE_APP_LOGO=/logo.png
```

**Важно:** Замени значения на реальные!

## Шаг 5: Создание базы данных

1. В том же проекте нажми "New +" → "Postgres"
2. Выбери "Free" план
3. Создай базу с именем `blizko_music`
4. Скопируй строку подключения (CONNECTION STRING)
5. Добавь переменную окружения:
   ```
   DATABASE_URL=<скопированная строка подключения>
   ```

## Шаг 6: Развёртывание

1. Нажми "Create Web Service"
2. Render начнёт сборку и развёртывание
3. Дождись завершения (обычно 3-5 минут)
4. Скопируй URL вашего сервиса (например, `https://blizko-music-bot.onrender.com`)

## Шаг 7: Настройка Telegram Web App

1. Открой Telegram и найди @BotFather
2. Отправь команду `/mybots`
3. Выбери `@blizko_music_bot`
4. Нажми "Bot Settings" → "Menu Button"
5. Нажми "Web App"
6. Введи URL вашего Render сервиса:
   ```
   https://blizko-music-bot.onrender.com
   ```
7. Сохрани изменения

## Шаг 8: Синхронизация треков

После развёртывания нужно синхронизировать треки с Google Drive:

1. В Render дашборде перейди в "Shell" вкладку вашего сервиса
2. Выполни команду:
   ```bash
   node sync-simple.mjs
   ```
3. Дождись завершения синхронизации

## Шаг 9: Тестирование

1. Открой Telegram
2. Найди @blizko_music_bot
3. Нажми "Open App"
4. Проверь, что треки загружаются и воспроизводятся

## Решение проблем

### Ошибка "Build failed"
- Проверь, что все зависимости установлены
- Убедись, что `package.json` содержит все необходимые скрипты
- Посмотри логи сборки в Render дашборде

### Ошибка подключения к БД
- Проверь, что `DATABASE_URL` скопирована правильно
- Убедись, что база данных создана в Render
- Проверь, что переменная окружения добавлена в Web Service

### Треки не загружаются
- Убедись, что скрипт синхронизации выполнен
- Проверь логи в Render: "Logs" → "Deploy Logs"
- Убедись, что Google Drive доступна

### Telegram Web App не открывается
- Проверь, что URL в BotFather правильный
- Убедись, что сервис развёрнут и работает
- Проверь логи сервиса в Render

## Поддержка

Если что-то не работает, проверь:
1. Логи в Render дашборде
2. Консоль браузера (F12) на странице Web App
3. Убедись, что все переменные окружения установлены

---

**Поздравляем! Ваш Blizko Music бот готов к использованию!** 🎵
