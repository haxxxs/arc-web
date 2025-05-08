import { BarcodeScanner, SupportedFormat } from "@capacitor-community/barcode-scanner";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";

import { type PlatformData, type QrScanResult, type TelegramData, type UsePlatformFeature } from "./types";

export const usePlatformFeature = (): UsePlatformFeature => ({
  usePlatformData: (): PlatformData => ({
    platform: "android",
    isMobileWeb: false,
    user: {
      id: "android_user",
      username: "android_user",
    },
    startParam: undefined,
  }),
  openLink: async (url: string): Promise<boolean> => {
    try {
      window.open(url, "_blank");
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
    const deviceId = "android_" + Math.floor(Math.random() * 10000);

    const userData = {
      id: 87654321,
      first_name: "Android",
      last_name: "User",
      username: "android_" + deviceId,
      language_code: "en",
      photoUrl: "https://t.me/i/userpic/320/EeLzhdhuh6uQchDHg54OyZ7CdUoj9lH6eM9wyfxwntruSEiZ6dgtUMCuUIrN3pCN.svg",
    };

    const authDate = Math.floor(Date.now() / 1000);

    const initDataRawParams = new URLSearchParams(
      [
        ["user", JSON.stringify(userData)],
        ["hash", "89d6079ad6762351f38c6dbbc41bb53048019256a9443988af7a48bcad16ba31"],
        ["auth_date", authDate.toString()],
        ["signature", "mock_signature_android"],
        ["chat_type", "sender"],
        ["chat_instance", "8428209589180549439"],
      ].filter(Boolean) as [string, string][],
    ).toString();

    const mockInitData = {
      user: userData,
      startParam: undefined,
      canSendAfter: 0,
      authDate,
      hash: "89d6079ad6762351f38c6dbbc41bb53048019256a9443988af7a48bcad16ba31",
    };

    return {
      initData: mockInitData,
      initDataRaw: initDataRawParams,
      platform: "android",
      version: "1.0",
    };
  },

  scanQrCode: async (): Promise<QrScanResult> => {
    const checkPermissions = async (): Promise<boolean> => {
      try {
        const status = await BarcodeScanner.checkPermission({ force: false });
        if (status.granted) {
          return true;
        }
        if (status.denied) {
          return false;
        }
        if (status.restricted || status.unknown) {
          return false;
        }

        if (status.neverAsked || status.asked) {
          const { granted: permissionGranted } = await BarcodeScanner.checkPermission({ force: true });
          if (permissionGranted) {
            return true;
          } else {
            return false;
          }
        }

        return false;
      } catch (e) {
        console.error(e);
        return false;
      }
    };

    if (!Capacitor || !Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable("BarcodeScanner")) {
      return { text: "", cancelled: true };
    }

    const hasPermission = await checkPermissions();
    if (!hasPermission) {
      return { text: "", cancelled: true };
    }

    try {
      await BarcodeScanner.hideBackground();
      document.body.classList.add("scanner-active");

      const result = await BarcodeScanner.startScan({
        targetedFormats: [SupportedFormat.QR_CODE],
      });

      if (result.hasContent && result.content) {
        return {
          text: result.content,
          cancelled: false,
        };
      } else {
        return {
          text: "",
          cancelled: true,
        };
      }
    } catch (error) {
      console.error(error);
      return {
        text: "",
        cancelled: true,
      };
    } finally {
      await BarcodeScanner.showBackground();
      document.body.classList.remove("scanner-active");
    }
  },
  hapticFeedback: async (strength: "light" | "medium" | "heavy"): Promise<void> => {
    const styleMap = {
      light: ImpactStyle.Light,
      medium: ImpactStyle.Medium,
      heavy: ImpactStyle.Heavy,
    };
    await Haptics.impact({ style: styleMap[strength] });
  },
});
