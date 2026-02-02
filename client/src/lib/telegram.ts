/**
 * Telegram Web App Integration
 * Initializes Telegram WebApp API for use in the music player
 */

interface TelegramWebApp {
  initData: string;
  initDataUnsafe: {
    query_id?: string;
    user?: {
      id: number;
      is_bot: boolean;
      first_name: string;
      last_name?: string;
      username?: string;
      language_code?: string;
      is_premium?: boolean;
    };
    auth_date: number;
    hash: string;
  };
  version: string;
  platform: string;
  colorScheme: 'light' | 'dark';
  themeParams: {
    bg_color?: string;
    text_color?: string;
    hint_color?: string;
    link_color?: string;
    button_color?: string;
    button_text_color?: string;
    secondary_bg_color?: string;
  };
  isExpanded: boolean;
  viewportHeight: number;
  viewportStableHeight: number;
  isClosingConfirmationEnabled: boolean;
  headerColor: string;
  backgroundColor: string;
  bottomBarColor: string;
  
  // Methods
  ready(): void;
  expand(): void;
  close(): void;
  onEvent(eventType: string, callback: () => void): void;
  offEvent(eventType: string, callback: () => void): void;
  sendData(data: string): void;
  openLink(url: string, options?: { try_instant_view?: boolean }): void;
  openTelegramLink(url: string): void;
  openInvoice(url: string, callback?: (status: string) => void): void;
  showPopup(params: {
    title?: string;
    message: string;
    buttons?: Array<{ id: string; text: string; type?: 'default' | 'destructive' | 'ok' | 'cancel' }>;
  }, callback?: (buttonId: string) => void): void;
  showAlert(message: string, callback?: () => void): void;
  showConfirm(message: string, callback?: (confirmed: boolean) => void): void;
  showScanQrPopup(params: { text?: string }, callback?: (data: string) => void): void;
  closeScanQrPopup(): void;
  readTextFromClipboard(callback?: (text: string | null) => void): void;
  requestWriteAccess(callback?: (allowed: boolean) => void): void;
  requestContactAccess(callback?: (allowed: boolean) => void): void;
  invokeCustomMethod(method: string, params?: Record<string, any>, callback?: (result: any) => void): void;
  setHeaderColor(colorKey: string): void;
  setBackgroundColor(colorKey: string): void;
  setBottomBarColor(colorKey: string): void;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp: TelegramWebApp;
    };
  }
}

export function initTelegramWebApp(): TelegramWebApp | null {
  if (typeof window === 'undefined') return null;
  
  const webApp = window.Telegram?.WebApp;
  
  if (!webApp) {
    console.warn('[Telegram] WebApp not available - running in browser mode');
    return null;
  }

  try {
    // Initialize the Web App
    webApp.ready();
    
    // Expand the app to full height
    webApp.expand();
    
    // Set theme colors to match our glitch aesthetic
    webApp.setHeaderColor('bg_color');
    webApp.setBackgroundColor('bg_color');
    webApp.setBottomBarColor('bg_color');
    
    console.log('[Telegram] WebApp initialized successfully');
    return webApp;
  } catch (error) {
    console.error('[Telegram] Failed to initialize WebApp:', error);
    return null;
  }
}

export function getTelegramUser(): TelegramWebApp['initDataUnsafe']['user'] | null {
  if (typeof window === 'undefined') return null;
  
  const webApp = window.Telegram?.WebApp;
  if (!webApp) return null;
  
  return webApp.initDataUnsafe?.user || null;
}

export function getTelegramInitData(): string {
  if (typeof window === 'undefined') return '';
  
  const webApp = window.Telegram?.WebApp;
  if (!webApp) return '';
  
  return webApp.initData || '';
}

export function isTelegramWebApp(): boolean {
  if (typeof window === 'undefined') return false;
  return !!window.Telegram?.WebApp;
}

export function sendDataToTelegram(data: string): void {
  const webApp = window.Telegram?.WebApp;
  if (webApp) {
    webApp.sendData(data);
  }
}

export function closeTelegramApp(): void {
  const webApp = window.Telegram?.WebApp;
  if (webApp) {
    webApp.close();
  }
}
