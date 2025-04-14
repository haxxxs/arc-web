import { detectPlatform } from "@/utils/hooks/useEnvironmentAwareLaunchParams";
import { retrieveLaunchParams } from "@telegram-apps/sdk";
import { atom } from "jotai";

export const showMenuAtom = atom(true);

export const isTmaEnvironmentAtom = atom(() => {
  if (
    detectPlatform() !== "web" &&
    detectPlatform() !== "android" &&
    detectPlatform() !== "ios"
  ) {
    try {
      retrieveLaunchParams();
      return true;
    } catch {
      return false;
    }
  }
  return false;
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
