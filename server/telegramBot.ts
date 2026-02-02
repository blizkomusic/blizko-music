import axios from 'axios';

/**
 * Telegram Bot API integration
 * Handles bot commands and Web App configuration
 */

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;
const WEB_APP_URL = process.env.TELEGRAM_WEB_APP_URL || 'https://opg-music-bot.example.com';

/**
 * Initialize bot commands
 */
export async function initializeBot() {
  try {
    if (!BOT_TOKEN) {
      console.warn('[Telegram Bot] No bot token provided');
      return;
    }

    // Set bot commands
    const commands = [
      {
        command: 'start',
        description: 'Start the music player',
      },
      {
        command: 'play',
        description: 'Open the music player',
      },
      {
        command: 'help',
        description: 'Show help information',
      },
      {
        command: 'about',
        description: 'About OPG Music Player',
      },
    ];

    await axios.post(`${API_URL}/setMyCommands`, { commands });
    console.log('[Telegram Bot] Commands initialized');

    // Set default Web App menu button
    await setWebAppMenuButton();
  } catch (error) {
    console.error('[Telegram Bot] Failed to initialize:', error);
  }
}

/**
 * Set Web App as the default menu button
 */
export async function setWebAppMenuButton() {
  try {
    if (!BOT_TOKEN) return;

    await axios.post(`${API_URL}/setChatMenuButton`, {
      menu_button: {
        type: 'web_app',
        text: '🎵 Open Player',
        web_app: {
          url: WEB_APP_URL,
        },
      },
    });

    console.log('[Telegram Bot] Web App menu button set');
  } catch (error) {
    console.error('[Telegram Bot] Failed to set menu button:', error);
  }
}

/**
 * Send a message to a user
 */
export async function sendMessage(chatId: number, text: string, keyboard?: any) {
  try {
    if (!BOT_TOKEN) throw new Error('No bot token');

    const payload: any = {
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
    };

    if (keyboard) {
      payload.reply_markup = keyboard;
    }

    const response = await axios.post(`${API_URL}/sendMessage`, payload);
    return response.data;
  } catch (error) {
    console.error('[Telegram Bot] Failed to send message:', error);
    throw error;
  }
}

/**
 * Send Web App keyboard
 */
export function getWebAppKeyboard() {
  return {
    inline_keyboard: [
      [
        {
          text: '🎵 Open Music Player',
          web_app: {
            url: WEB_APP_URL,
          },
        },
      ],
    ],
  };
}

/**
 * Handle /start command
 */
export async function handleStartCommand(chatId: number) {
  const keyboard = getWebAppKeyboard();
  const message = `
🎵 <b>Welcome to OPG Music Player!</b>

This is your personal music streaming bot with a retro-futuristic glitch aesthetic.

<b>Features:</b>
• Stream your music from Google Drive
• Beautiful glitch-style interface
• Organize tracks by playlists
• Track play history
• Custom volume and preferences

Tap the button below to open the player!
  `;

  await sendMessage(chatId, message, keyboard);
}

/**
 * Handle /help command
 */
export async function handleHelpCommand(chatId: number) {
  const message = `
<b>OPG Music Player - Help</b>

<b>Commands:</b>
/start - Start the bot and open player
/play - Open the music player
/help - Show this help message
/about - About the bot

<b>How to use:</b>
1. Tap "Open Music Player" to launch the Web App
2. Browse your music library
3. Click on any track to play
4. Use controls to play/pause, skip, adjust volume
5. Create playlists to organize your music

<b>Features:</b>
• Stream audio directly from Google Drive
• Beautiful retro-futuristic interface
• Track play history
• User preferences (volume, theme)
• Playlist management

Need more help? Contact @OPGMusicBot support.
  `;

  await sendMessage(chatId, message);
}

/**
 * Handle /about command
 */
export async function handleAboutCommand(chatId: number) {
  const message = `
<b>About OPG Music Player</b>

Version: 1.0.0
Created: 2026

A Telegram Web App for streaming your personal music collection with a stunning retro-futuristic glitch aesthetic.

<b>Technology Stack:</b>
• React + TypeScript for frontend
• Express + tRPC for backend
• Google Drive API for file storage
• MySQL for database
• Telegram Bot API

<b>Features:</b>
✨ Glitch-style UI with neon colors
🎵 Stream audio from Google Drive
📱 Mobile-optimized interface
🎨 Dark theme with cyan & magenta accents
⚡ Fast and responsive
🔐 Secure authentication

Enjoy your music! 🎧
  `;

  await sendMessage(chatId, message);
}

/**
 * Verify Telegram Web App data
 */
export function verifyWebAppData(initData: string): boolean {
  try {
    if (!BOT_TOKEN) return false;

    // In production, verify the signature
    // For now, just check if data exists
    return !!(initData && initData.length > 0);
  } catch (error) {
    console.error('[Telegram Bot] Failed to verify Web App data:', error);
    return false;
  }
}

/**
 * Get bot info
 */
export async function getBotInfo() {
  try {
    if (!BOT_TOKEN) throw new Error('No bot token');

    const response = await axios.get(`${API_URL}/getMe`);
    return response.data.result;
  } catch (error) {
    console.error('[Telegram Bot] Failed to get bot info:', error);
    throw error;
  }
}
