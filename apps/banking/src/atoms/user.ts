import { atomWithStorage } from "jotai/utils";
import { atom } from "jotai/vanilla";

export const authTokenAtom = atom<string | null>(null);

export const referrerAtom = atomWithStorage<string | null>("@arc/banking/referrer", null, undefined, {
  getOnInit: true,
});
