import { type PlatformData, type QrScanResult, type TelegramData, type UsePlatformFeature } from "./types";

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
    },

    scanQrCode: async (options?: { text?: string }): Promise<QrScanResult> => {
      try {
        if (typeof window !== "undefined" && "Capacitor" in window) {
          // eslint-disable-next-line dot-notation
          const capacitor = (window as unknown as Record<string, unknown>)["Capacitor"];
          if (
            typeof capacitor === "object" &&
            capacitor !== null &&
            "Plugins" in capacitor &&
            typeof capacitor.Plugins === "object" &&
            capacitor.Plugins !== null &&
            "BarcodeScanner" in capacitor.Plugins
          ) {
            const plugins = capacitor.Plugins as Record<string, unknown>;
            // eslint-disable-next-line dot-notation
            const barcodeScanner = plugins["BarcodeScanner"] as {
              scan: (options: { prompt?: string }) => Promise<{ text?: string; hasContent?: boolean }>
            };
            
            const barcodeScannerResult = await barcodeScanner.scan({
              prompt: options?.text || 'Scan QR Code'
            });
            
            return {
              text: barcodeScannerResult?.text || '',
              cancelled: !barcodeScannerResult?.hasContent
            };
          }
        }
        
        console.warn("No QR scanner available on this Android platform");
        return {
          text: '',
          cancelled: true
        };
      } catch (error) {
        console.error("Error scanning QR code on Android:", error);
        return {
          text: '',
          cancelled: true
        };
      }
    }
  }); 