# Blizko Music Bot - Deployment Guide

## Environment Variables Required

```
# Database
DATABASE_URL=mysql://user:password@host:3306/blizko_music

# Telegram Bot
TELEGRAM_BOT_TOKEN=8561923474:AAFPVIDl6kz1W_lH2OChW_PT4hxOhYgoqyU
TELEGRAM_BOT_USERNAME=blizko_music_bot
TELEGRAM_APP_URL=https://your-domain.com

# OAuth (Manus)
JWT_SECRET=your-secret-key
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im
VITE_APP_ID=your-app-id
OWNER_OPEN_ID=your-open-id
OWNER_NAME=Your Name

# API Keys
BUILT_IN_FORGE_API_KEY=your-api-key
BUILT_IN_FORGE_API_URL=https://api.manus.im
VITE_FRONTEND_FORGE_API_KEY=your-frontend-key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im

# Analytics
VITE_ANALYTICS_ENDPOINT=https://analytics.example.com
VITE_ANALYTICS_WEBSITE_ID=your-website-id

# App Settings
VITE_APP_TITLE=Blizko Music
VITE_APP_LOGO=/logo.png
NODE_ENV=production
```

## Deployment Steps

### 1. Railway.app Deployment

1. Go to https://railway.app
2. Sign in with GitHub
3. Click "New Project"
4. Select "Deploy from GitHub Repo"
5. Select the `blizko-music-bot` repository
6. Configure environment variables in Railway dashboard
7. Railway will auto-detect Node.js and build the project
8. Your app will be deployed at `https://your-project.up.railway.app`

### 2. Render.com Deployment

1. Go to https://render.com
2. Sign in with GitHub
3. Click "New +"
4. Select "Web Service"
5. Connect your GitHub repository
6. Configure:
   - Build Command: `pnpm build`
   - Start Command: `pnpm start`
   - Environment: Node
7. Add environment variables
8. Deploy

### 3. Local Testing

```bash
# Install dependencies
pnpm install

# Set environment variables
export DATABASE_URL="mysql://..."
export TELEGRAM_BOT_TOKEN="..."

# Run development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

## Post-Deployment Configuration

### 1. Update Telegram Bot Web App

1. Go to @BotFather in Telegram
2. Select `/mybots` → `@blizko_music_bot`
3. Click "Bot Settings" → "Menu Button"
4. Set Web App URL to your deployment URL (e.g., `https://your-domain.com`)
5. Save

### 2. Configure Webhook

```bash
curl -X POST https://api.telegram.org/bot{TOKEN}/setWebhook \
  -H "Content-Type: application/json" \
  -d '{"url":"https://your-domain.com/api/telegram/webhook"}'
```

### 3. Sync Tracks from Google Drive

```bash
# Run the sync script
node sync-simple.mjs
```

This will populate the database with all tracks from your Google Drive folders:
- `MUSIC/XXX` → Albums
- `MUSIC/БРОСЬ` → Singles
- `MUSIC/DEMO` → Demos

## Troubleshooting

### Database Connection Issues
- Verify `DATABASE_URL` format: `mysql://user:password@host:port/database`
- Check MySQL server is accessible from your hosting provider
- Ensure firewall allows connections

### Telegram Bot Not Responding
- Verify `TELEGRAM_BOT_TOKEN` is correct
- Check webhook URL is publicly accessible
- Review logs for error messages

### Audio Streaming Issues
- Ensure Google Drive folder is accessible via rclone
- Check file permissions and CORS headers
- Verify audio files are in supported formats (MP3, WAV, FLAC, M4A, AAC)

## Support

For issues or questions, check the logs in your hosting provider's dashboard.
