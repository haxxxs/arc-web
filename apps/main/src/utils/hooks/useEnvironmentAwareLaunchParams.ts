/* eslint-disable dot-notation */
import { isTmaEnvironmentAtom } from "@/atoms/ui";
import { useLaunchParams as useTelegramLaunchParams, type LaunchParams as TelegramLaunchParams } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";


export const detectPlatform = (): string => {
  if (typeof window !== "undefined" && "Capacitor" in window) {
    const capacitor = (window as Record<string, unknown>)["Capacitor"];
    
    if (typeof capacitor === 'object' && capacitor !== null) {
      if ('isNativePlatform' in capacitor && 
          typeof capacitor.isNativePlatform === 'function' && 
          capacitor.isNativePlatform()) {
        
        if ('getPlatform' in capacitor && 
            typeof capacitor.getPlatform === 'function') {
          const platform = capacitor.getPlatform();
          if (platform === "ios") return "ios";
          if (platform === "android") return "android";
        }
      }
    }
  }

  return "web";
};

const createMockLaunchParams = (platform: string): TelegramLaunchParams => {
  const mockUser = {
    id: 99281932,
    firstName: "Mockccc", 
    lastName: "User",   
    username: "mockuserrr",
    languageCode: "en", 
  };
  
  const mockInitDataRaw = new URLSearchParams([
    ["user", JSON.stringify({
      id: mockUser.id,
      firstName: mockUser.firstName,
      lastName: mockUser.lastName,
      username: mockUser.username,
      languageCode: mockUser.languageCode
    })],
    ["hash", "89d6079ad6762351f38c6dbbc41bb53048019256a9443988af7a48bcad16ba31"],
    ["auth_date", "1716922846"],
    ["signature", "123"],
    ["chat_type", "sender"],
    ["chat_instance", "8428209589180549439"],
  ]).toString();
  
  return {
    initData: {
      user: mockUser,
      authDate: new Date(1716922846000),
      hash: "89d6079ad6762351f38c6dbbc41bb53048019256a9443988af7a48bcad16ba31",
      signature: "123",
      chatInstance: "8428209589180549439",
    },
    initDataRaw: mockInitDataRaw,
    platform,
    version: "8",
    themeParams: {
      accentTextColor: "#6ab2f2",
      bgColor: "#17212b",
      buttonColor: "#5288c1",
      buttonTextColor: "#ffffff",
      destructiveTextColor: "#ec3942",
      headerBgColor: "#17212b",
      hintColor: "#708499",
      linkColor: "#6ab3f3",
      secondaryBgColor: "#232e3c",
      sectionBgColor: "#17212b",
      sectionHeaderTextColor: "#6ab3f3",
      subtitleTextColor: "#708499",
      textColor: "#f5f5f5",
    },
  };
};

export const useEnvironmentAwareLaunchParams = (): TelegramLaunchParams => {
  const telegramParams = useTelegramLaunchParams();
  
  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const [platform, setPlatform] = useState<string>("web");
  const [mockParams, setMockParams] = useState<TelegramLaunchParams | null>(null);
  
  useEffect(() => {
    const detectedPlatform = detectPlatform();
    setPlatform(detectedPlatform);
    toast.success(`Platform: ${detectedPlatform}`);
  }, []);
  
  useEffect(() => {
    try {
      const params = createMockLaunchParams(platform);
      setMockParams(params);
    } catch (error) {
      console.error("Error creating mock params:", error);
    }
  }, [platform]);
  
  if (isTma) {
    try {
      if (telegramParams && telegramParams.initData) {
        return telegramParams;
      }
    } catch (error) {
      console.error("Error using Telegram params:", error);
    }
  }
  
  return mockParams || createMockLaunchParams(platform);
};

export const useLaunchParams = useEnvironmentAwareLaunchParams;