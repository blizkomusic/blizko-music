# Telegram Web App Setup Guide

## Overview
This guide explains how to configure the Blizko Music bot as a Telegram Web App so it works directly in the Telegram app on your phone.

## Prerequisites
- Telegram bot created via @BotFather (already done: @blizko_music_bot)
- Bot token: `8561923474:AAFPVIDl6kz1W_lH2OChW_PT4hxOhYgoqyU`
- Web App deployed and running on a public URL

## Step 1: Get Your Web App URL

After deploying to Render.com or another hosting service, you'll have a public URL like:
```
https://blizko-music.onrender.com
```

## Step 2: Configure Web App in BotFather

1. Open Telegram and go to @BotFather
2. Send the command: `/mybots`
3. Select **Blizko Music** bot
4. Click **Bot Settings**
5. Click **Menu Button**
6. Click **Edit Menu Button**
7. Enter the following:
   - **Text**: `🎵 Open Player`
   - **Web App URL**: `https://blizko-music.onrender.com`
8. Click **Save**

## Step 3: Add Commands (Optional)

You can also add commands that open the Web App:

1. In BotFather, select your bot
2. Click **Edit Commands**
3. Add:
   ```
   play - Open the music player
   ```
4. In the bot code, handle `/play` command to open the Web App

## Step 4: Test the Bot

1. Go to @blizko_music_bot in Telegram
2. You should see a button "🎵 Open Player" at the bottom
3. Click it to open the Web App
4. The music player should load and work on your phone

## How It Works

- The bot sends a message with a button that opens the Web App
- The Web App is a React application that runs inside Telegram
- All music playback happens in the browser
- The Telegram WebApp API provides theme colors and device info

## Troubleshooting

### Web App doesn't load
- Check that your deployment URL is correct and accessible
- Make sure CORS is enabled on your server
- Check browser console for errors (F12 in desktop Telegram)

### Audio doesn't play
- Verify that the audio streaming endpoint `/api/audio/stream/:id` is working
- Check that Google Drive files are accessible
- Ensure CORS headers are set correctly

### Buttons don't work
- Make sure the Web App URL is set correctly in BotFather
- Try restarting Telegram app
- Clear Telegram cache and try again

## Deployment Options

### Render.com (Recommended)
1. Push code to GitHub
2. Connect Render.com to your GitHub repo
3. Create a new Web Service
4. Set environment variables
5. Deploy

### Railway.app
1. Connect Railway to GitHub
2. Create new project from repo
3. Set environment variables
4. Deploy

### Heroku (Free tier removed)
Heroku no longer offers free tier, but you can use Render or Railway instead.

## Environment Variables Required

```
DATABASE_URL=mysql://user:password@host:port/database
TELEGRAM_BOT_TOKEN=8561923474:AAFPVIDl6kz1W_lH2OChW_PT4hxOhYgoqyU
NODE_ENV=production
```

## Security Notes

- Never commit your bot token to public repositories
- Use environment variables for sensitive data
- Enable HTTPS for your Web App URL
- Validate all requests from Telegram using the initData signature
