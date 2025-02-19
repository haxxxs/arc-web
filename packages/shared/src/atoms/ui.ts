import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

export const showMenuAtom = atom(true);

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

export const selectedLanguageAtom = atomWithStorage<string | undefined>(
  "@arc/shared/selectedLanguage",
  undefined,
  undefined,
  {
    getOnInit: true,
  },
);
