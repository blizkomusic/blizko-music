import { Router, Request, Response } from 'express';
import crypto from 'crypto';

const router = Router();

// Telegram bot token
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const BOT_USERNAME = process.env.TELEGRAM_BOT_USERNAME || 'blizko_music_bot';
const WEB_APP_URL = process.env.WEB_APP_URL || 'https://your-domain.com';

/**
 * Verify Telegram Web App data signature
 */
export function verifyWebAppData(initData: string, botToken: string): boolean {
  try {
    const params = new URLSearchParams(initData);
    const hash = params.get('hash');
    
    if (!hash) return false;

    // Remove hash from params
    params.delete('hash');

    // Sort and create data check string
    const dataCheckString = Array.from(params.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');

    // Create HMAC
    const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
    const computedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

    return computedHash === hash;
  } catch (error) {
    console.error('Web app verification error:', error);
    return false;
  }
}

/**
 * Handle Telegram bot webhook
 */
router.post('/webhook', async (req: Request, res: Response) => {
  try {
    const { message, web_app_data } = req.body;

    // Handle regular messages
    if (message) {
      const chatId = message.chat.id;
      const text = message.text;

      if (text === '/start') {
        // Send Web App button
        await sendMessage(chatId, {
          text: '🎵 Welcome to Blizko Music! Open the player to enjoy your music.',
          reply_markup: {
            inline_keyboard: [[
              {
                text: '▶️ Open Player',
                web_app: { url: `${WEB_APP_URL}?tgWebAppStartParam=player` }
              }
            ]]
          }
        });
      }
    }

    res.json({ ok: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ ok: false, error: 'Internal server error' });
  }
});

/**
 * Send message via Telegram Bot API
 */
async function sendMessage(chatId: number, options: any) {
  try {
    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        ...options
      })
    });

    if (!response.ok) {
      throw new Error(`Telegram API error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Send message error:', error);
    throw error;
  }
}

/**
 * Set webhook for Telegram bot
 */
export async function setWebhook(webhookUrl: string) {
  try {
    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/setWebhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: webhookUrl,
        allowed_updates: ['message', 'callback_query', 'web_app_data']
      })
    });

    const data = await response.json();
    console.log('Webhook set:', data);
    return data;
  } catch (error) {
    console.error('Set webhook error:', error);
    throw error;
  }
}

export default router;
