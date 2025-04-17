import { type PlatformData, type TelegramData, type UsePlatformFeature } from "./types";

export const usePlatformFeature = (): UsePlatformFeature => ({
    usePlatformData: (): PlatformData => 
       ({
        platform: 'android',
        user: {
          id: 'android_user',
          username: 'android_user'
        },
        startParam: undefined
      })
    ,
    
    openLink: async (url: string): Promise<boolean> => {
      try {
        window.open(url, '_blank');
        return true;
      } catch (e) {
        console.error("Error opening link on Android:", e);
        return false;
      }
    },
    
    showNotification: (message: string): void => {
      alert(`[Android] ${message}`);
    },

    useTelegramData: (): TelegramData => {
      const deviceId = 'android_' + Math.floor(Math.random() * 10000);
      
      const userData = {
        id: 87654321,
        first_name: 'Android',
        last_name: 'User',
        username: 'android_' + deviceId,
        language_code: 'en',
        photoUrl: "https://t.me/i/userpic/320/EeLzhdhuh6uQchDHg54OyZ7CdUoj9lH6eM9wyfxwntruSEiZ6dgtUMCuUIrN3pCN.svg"
      };
      
      const authDate = Math.floor(Date.now() / 1000);
      
      const initDataRawParams = new URLSearchParams([
        ['user', JSON.stringify(userData)],
        ['hash', '89d6079ad6762351f38c6dbbc41bb53048019256a9443988af7a48bcad16ba31'],
        ['auth_date', authDate.toString()],
        ['signature', 'mock_signature_android'],
        ['chat_type', 'sender'],
        ['chat_instance', '8428209589180549439'],
      ].filter(Boolean) as [string, string][]).toString();
      
      const mockInitData = {
        user: userData,
        startParam: undefined,
        canSendAfter: 0,
        authDate,
        hash: '89d6079ad6762351f38c6dbbc41bb53048019256a9443988af7a48bcad16ba31'
      };
      
      return {
        initData: mockInitData,
        initDataRaw: initDataRawParams,
        platform: 'android',
        version: '1.0'
      };
    }
  }); 