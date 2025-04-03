/* eslint-disable dot-notation */
import { useLaunchParams as useTelegramLaunchParams, type LaunchParams as TelegramLaunchParams } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { isTmaEnvironmentAtom } from "@/atoms/ui";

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

// Создаем мок данных для использования вне Telegram
const createMockLaunchParams = (platform: string): TelegramLaunchParams => {
  // Создаем минимальную структуру данных для initData в соответствии с типом User
  const mockUser = {
    id: 99281932,
    firstName: "Mock", // Используем camelCase вместо snake_case
    lastName: "User",   // Используем camelCase вместо snake_case
    username: "mockuser",
    languageCode: "en", // Используем camelCase вместо snake_case
  };
  
  // Для initDataRaw используем snake_case, так как это формат Telegram API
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
  
  // Создаем объект LaunchParams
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
  // Всегда вызываем хук на верхнем уровне, но используем его результат только если нужно
  const telegramParams = useTelegramLaunchParams();
  
  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const [platform, setPlatform] = useState<string>("web");
  const [mockParams, setMockParams] = useState<TelegramLaunchParams | null>(null);
  
  // Определяем платформу
  useEffect(() => {
    const detectedPlatform = detectPlatform();
    setPlatform(detectedPlatform);
    // Для отладки
    toast.success(`Platform: ${detectedPlatform}`);
  }, []);
  
  // Создаем мок-параметры при изменении платформы
  useEffect(() => {
    try {
      const params = createMockLaunchParams(platform);
      setMockParams(params);
    } catch (error) {
      console.error("Error creating mock params:", error);
    }
  }, [platform]);
  
  // Если мы в Telegram и telegramParams доступны, используем их
  // В противном случае используем мок-параметры
  if (isTma) {
    try {
      // Проверяем, что параметры действительно получены
      if (telegramParams && telegramParams.initData) {
        return telegramParams;
      }
    } catch (error) {
      console.error("Error using Telegram params:", error);
    }
  }
  
  // Возвращаем мок-параметры или создаем новые, если они еще не созданы
  return mockParams || createMockLaunchParams(platform);
};

export const useLaunchParams = useEnvironmentAwareLaunchParams;