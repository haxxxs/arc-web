export interface PlatformUser {
  id?: string | number;
  username?: string;
  firstName?: string;
  lastName?: string;
}

export interface QrScanResult {
  text: string;
  cancelled: boolean;
}

export interface PlatformData {
  platform: "tma" | "web" | "android" | "ios";
  user?: PlatformUser;
  startParam?: string;
  isMobileWeb?: boolean;
  chatType?: string;
  queryId?: string;
  raw?: unknown;
}

export interface TelegramData {
  initDataRaw?: string;
  initData?: {
    user?: {
      id?: number;
      first_name?: string;
      last_name?: string;
      username?: string;
      language_code?: string;
      photoUrl?: string;
    };
    startParam?: string;
    canSendAfter?: number;
    authDate?: number;
    hash?: string;
  };
  platform?: string;
  version?: string;
}

export interface UsePlatformFeature {
  usePlatformData(): PlatformData;

  openLink(url: string): Promise<boolean>;

  showNotification(message: string): void;

  useTelegramData(): TelegramData;

  scanQrCode(options?: { text?: string }): Promise<QrScanResult>;

  hapticFeedback(strength: "light" | "medium" | "heavy"): Promise<void>;
}
