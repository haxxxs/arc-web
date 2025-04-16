/* eslint-disable import/named */
/* eslint-disable dot-notation */
import { useLaunchParams as useTelegramLaunchParams, type LaunchParams } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";
import {
  isTmaEnvironmentAtom,
  isIosEnvironmentAtom,
  isAndroidEnvironmentAtom,
  isWebEnvironmentAtom,
} from "@/atoms/ui";
import toast from "react-hot-toast";

export const useEnvironmentAwareLaunchParams = (): LaunchParams => {
  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const isIos = useAtomValue(isIosEnvironmentAtom);
  const isAndroid = useAtomValue(isAndroidEnvironmentAtom);
  const isWeb = useAtomValue(isWebEnvironmentAtom);

  let platform = "tma";
  if (isWeb) platform = "web";
  else if (isIos) platform = "ios";
  else if (isAndroid) {
    platform = "android";
    toast.success(platform);
  }

  const telegramParams = useTelegramLaunchParams();

  if (isTma) {
    try {
      if (telegramParams && telegramParams.initData) {
        return {
          ...telegramParams,
          platform,
        };
      }
    } catch (error) {
      console.error(error);
    }
  }


  return {
    ...telegramParams,
    platform,
  };
};

export const useLaunchParams: () => LaunchParams = useEnvironmentAwareLaunchParams;
