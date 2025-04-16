import { retrieveLaunchParams } from "@telegram-apps/sdk";
import { atom } from "jotai";

export const showMenuAtom = atom(true);

export const isIosEnvironmentAtom = atom(() => {
  if (typeof window === "undefined") return false;

  if (typeof window.Capacitor !== "undefined") {
    try {
      if (typeof window.Capacitor.getPlatform === "function") {
        return window.Capacitor.getPlatform() === "ios";
      }
    } catch (e) {
      console.error(e);
    }
  }

  return false;
});

export const isAndroidEnvironmentAtom = atom(() => {
  if (typeof window === "undefined") return false;

  if (typeof window.Capacitor !== "undefined") {
    try {
      if (typeof window.Capacitor.getPlatform === "function") {
        return window.Capacitor.getPlatform() === "android";
      }
    } catch (e) {
      console.error(e);
    }
  }

  return false;
});

export const isTmaEnvironmentAtom = atom((get) => {
  const isIos = get(isIosEnvironmentAtom);
  const isAndroid = get(isAndroidEnvironmentAtom);

  if (isIos || isAndroid) return false;

  try {
    retrieveLaunchParams();
    return true;
  } catch {
    return false;
  }
});

export const isWebEnvironmentAtom = atom((get) => {
  const isTma = get(isTmaEnvironmentAtom);
  const isIos = get(isIosEnvironmentAtom);
  const isAndroid = get(isAndroidEnvironmentAtom);

  return !isTma && !isIos && !isAndroid;
});

export const mainButtonAtom = atom<{
  title?: string;
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
  hidden?: boolean;
}>({});

export const secondaryButtonAtom = atom<{
  title?: string;
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
  hidden?: boolean;
}>({});

export const catalogScrollPositionAtom = atom<number>(0);

declare global {
  interface Window {
    Capacitor?: {
      getPlatform?: () => string;
      isNativePlatform?: () => boolean;
    };
  }
}
