import { retrieveLaunchParams } from "@telegram-apps/sdk";
import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

export const showMenuAtom = atom(true);

export const isTmaEnvironmentAtom = atom(() => {
  try {
    retrieveLaunchParams();
    return true;
  } catch {
    return false;
  }
});

export const mainButtonAtom = atom<{
  title?: string;
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
  hidden?: boolean;
  hasSecondaryButton?: boolean;
}>({});

export const secondaryButtonAtom = atom<{
  title?: string;
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
  hidden?: boolean;
}>({});

export const selectedLanguageAtom = atomWithStorage<string | undefined>(
  "@arc/main/selectedLanguage",
  undefined,
  undefined,
  {
    getOnInit: true,
  },
);
