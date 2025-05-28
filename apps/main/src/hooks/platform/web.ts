import toast from "react-hot-toast";

import { type PlatformData, type QrScanResult, type TelegramData, type UsePlatformFeature } from "./types";

export const usePlatformFeature = (): UsePlatformFeature => ({
  usePlatformData: (): PlatformData => {
    const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
    return {
      platform: "web",
      isMobileWeb: isMobile,
      user: {
        id: localStorage.getItem("user_id") || "web_user",
        username: localStorage.getItem("username") || "web_user",
      },
      startParam: new URLSearchParams(window.location.search).get("startapp") || undefined,
    };
  },

    useTelegramData: (): TelegramData => {
      const userId = Number(localStorage.getItem('mock_telegram_user_id')) || 12345678;
      const username = localStorage.getItem('mock_telegram_username') || 'web_user';
      const firstName = localStorage.getItem('mock_telegram_first_name') || 'Web';
      const lastName = localStorage.getItem('mock_telegram_last_name') || 'User';
      
      const startParam = new URLSearchParams(window.location.search).get('startapp') || undefined;
      
      const userData = {
        id: userId,
        first_name: firstName,
        last_name: lastName,
        username,
        language_code: 'en',
        photoUrl: "https://t.me/i/userpic/320/EeLzhdhuh6uQchDHg54OyZ7CdUoj9lH6eM9wyfxwntruSEiZ6dgtUMCuUIrN3pCN.svg",
        allows_write_to_pm: true
      };
      
      const authDate = Math.floor(Date.now() / 1000);
      
      const initDataRawParams = new URLSearchParams([
        ['user', JSON.stringify(userData)],
        ['hash', '89d6079ad6762351f38c6dbbc41bb53048019256a9443988af7a48bcad16ba31'],
        ['auth_date', authDate.toString()],
        ['signature', 'mock_signature_web'],
        startParam ? ['start_param', startParam] : null,
        ['chat_type', 'sender'],
        ['chat_instance', '8428209589180549439'],
      ].filter(Boolean) as [string, string][]).toString();
      
      const mockInitData = {
        user: userData,
        startParam,
        canSendAfter: 0,
        authDate,
        hash: '89d6079ad6762351f38c6dbbc41bb53048019256a9443988af7a48bcad16ba31'
      };
      
      return {
        initData: mockInitData,
        initDataRaw: initDataRawParams,
        platform: 'web',
        version: '1.0'
      };
    },

    scanQrCode: async (): Promise<QrScanResult> => {
      try {
        toast.error("QR scanning not available in web version. Please enter code manually.");
        return {
          text: '',
          cancelled: true
        };
      } catch (error) {
        console.error("Error in web QR scanner:", error);
        return {
          text: '',
          cancelled: true
        };
      }
    }
  },

  showNotification: (message: string): void => {
    toast(message, {
      duration: 4000,
      position: "top-center",
    });
  },

  useTelegramData: (): TelegramData => {
    const userId = Number(localStorage.getItem("mock_telegram_user_id")) || 12345678;
    const username = localStorage.getItem("mock_telegram_username") || "web_user";
    const firstName = localStorage.getItem("mock_telegram_first_name") || "Web";
    const lastName = localStorage.getItem("mock_telegram_last_name") || "User";

    const startParam = new URLSearchParams(window.location.search).get("startapp") || undefined;

    const userData = {
      id: userId,
      first_name: firstName,
      last_name: lastName,
      username,
      language_code: "en",
      photoUrl: "https://t.me/i/userpic/320/EeLzhdhuh6uQchDHg54OyZ7CdUoj9lH6eM9wyfxwntruSEiZ6dgtUMCuUIrN3pCN.svg",
    };

    const authDate = Math.floor(Date.now() / 1000);

    const initDataRawParams = new URLSearchParams(
      [
        ["user", JSON.stringify(userData)],
        ["hash", "89d6079ad6762351f38c6dbbc41bb53048019256a9443988af7a48bcad16ba31"],
        ["auth_date", authDate.toString()],
        ["signature", "mock_signature_web"],
        startParam ? ["start_param", startParam] : null,
        ["chat_type", "sender"],
        ["chat_instance", "8428209589180549439"],
      ].filter(Boolean) as [string, string][],
    ).toString();

    const mockInitData = {
      user: userData,
      startParam,
      canSendAfter: 0,
      authDate,
      hash: "89d6079ad6762351f38c6dbbc41bb53048019256a9443988af7a48bcad16ba31",
    };

    return {
      initData: mockInitData,
      initDataRaw: initDataRawParams,
      platform: "web",
      version: "1.0",
    };
  },

  scanQrCode: async (): Promise<QrScanResult> => {
    try {
      toast.error("QR scanning not available in web version. Please enter code manually.");
      return {
        text: "",
        cancelled: true,
      };
    } catch (error) {
      console.error("Error in web QR scanner:", error);
      return {
        text: "",
        cancelled: true,
      };
    }
  },
  hapticFeedback: async (): Promise<void> => {
    console.warn("Haptic feedback not available in web version");
  },
});
