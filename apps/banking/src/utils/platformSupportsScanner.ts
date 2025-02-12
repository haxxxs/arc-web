import { type Platform } from "@telegram-apps/sdk";

export const platformSupportsQRScan = (platform: Platform) =>
  platform === "android" || platform === "ios" || platform === "android_x";
