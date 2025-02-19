import { atomWithStorage } from "jotai/utils";

export const selectedLanguageAtom = atomWithStorage<string | undefined>(
  "@arc/shared/selectedLanguage",
  undefined,
  undefined,
  {
    getOnInit: true,
  },
);
