import { retrieveLaunchParams } from "@telegram-apps/sdk";
import { hapticFeedback, openTelegramLink, popup, qrScanner, useLaunchParams as useTelegramLaunchParams } from "@telegram-apps/sdk-react";
import { type PlatformData, type QrScanResult, type TelegramData, type UsePlatformFeature } from "./types";


export const usePlatformFeature = (): UsePlatformFeature => ({
    usePlatformData: (): PlatformData => {
      try {
        const launchParams = retrieveLaunchParams();
        
        const raw = launchParams;
        
        return {
          platform: 'tma',
          user: {
            id: raw.initData?.user?.id,
            username: raw.initData?.user?.username,
            firstName: raw.initData?.user?.firstName,
            lastName: raw.initData?.user?.lastName
          },
          startParam: launchParams.startParam,
          chatType: raw.initData?.chatType,
          queryId: raw.initData?.queryId,
          raw: launchParams
        };
      } catch (error) {
        console.error("Error retrieving TMA launch params:", error);
        return {
          platform: 'tma'
        };
      }
    },
    
    openLink: async (url: string): Promise<boolean> => {
      try {
        openTelegramLink(url);
        return true;
      } catch (e) {
        console.error("Error opening link:", e);
        window.open(url, '_blank');
        return false;
      }
    },
    
    showNotification: (message: string): void => {
      try {
        popup.open({
          title: "Уведомление",
          message,
          buttons: [
            {
              type: "close",
            },
          ],
        });
        hapticFeedback.impactOccurred("light");
      } catch (e) {
        console.error("Error showing notification:", e);
      }
    },

    useTelegramData: (): TelegramData => {
      try {
        const telegramParams = useTelegramLaunchParams();
        
        const result: TelegramData = {
          platform: 'tma',
          version: telegramParams.version,
          initDataRaw: telegramParams.initDataRaw
        };
        
        if (telegramParams.initData) {
          const rawInitData = telegramParams.initData;
          
          const user = rawInitData.user || {
            id: 0,
            first_name: 'Unknown',
            username: 'unknown_user'
          };
          
          interface UserWithPhoto {
            id?: number;
            first_name?: string;
            last_name?: string;
            username?: string;
            language_code?: string;
            photoUrl?: string;
          }
          
          const photoUrl = 'photoUrl' in user ? (user as UserWithPhoto).photoUrl : 
            "https://t.me/i/userpic/320/EeLzhdhuh6uQchDHg54OyZ7CdUoj9lH6eM9wyfxwntruSEiZ6dgtUMCuUIrN3pCN.svg";
            
          result.initData = {
            user: {
              ...user,
              photoUrl
            },
            startParam: telegramParams.startParam,
            canSendAfter: rawInitData.canSendAfter,
            authDate: rawInitData.authDate instanceof Date ? 
              Math.floor(rawInitData.authDate.getTime() / 1000) : 
              undefined,
            hash: rawInitData.hash
          };
        }
        
        return result;
      } catch (error) {
        console.error("Error retrieving Telegram data:", error);
        const authDate = Math.floor(Date.now() / 1000);
        const userData = {
          id: 0,
          first_name: 'Unknown',
          username: 'unknown_user',
          photoUrl: "https://t.me/i/userpic/320/EeLzhdhuh6uQchDHg54OyZ7CdUoj9lH6eM9wyfxwntruSEiZ6dgtUMCuUIrN3pCN.svg"
        };
        
        const initDataRawParams = new URLSearchParams([
          ['user', JSON.stringify(userData)],
          ['hash', '89d6079ad6762351f38c6dbbc41bb53048019256a9443988af7a48bcad16ba31'],
          ['auth_date', authDate.toString()],
          ['signature', 'mock_signature_tma_fallback'],
          ['chat_type', 'sender'],
          ['chat_instance', '8428209589180549439'],
        ].filter(Boolean) as [string, string][]).toString();
        
        return {
          platform: 'tma',
          version: '1.0',
          initDataRaw: initDataRawParams,
          initData: {
            user: userData,
            authDate,
            hash: '89d6079ad6762351f38c6dbbc41bb53048019256a9443988af7a48bcad16ba31'
          }
        };
      }
    },
    
    scanQrCode: async (options?: { text?: string }): Promise<QrScanResult> => {
      try {
        const result = await qrScanner.open({ text: options?.text || 'Scan QR Code' });
        return {
          text: result || '',
          cancelled: !result
        };
      } catch (error) {
        console.error("Error scanning QR code:", error);
        return {
          text: '',
          cancelled: true
        };
      }
    }
  }); 