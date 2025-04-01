import { type SetStateAction } from "jotai";
import { atomWithStorage } from "jotai/utils";

type RateLimitRecord = {
  [key: string]: number;
};

export const rateLimitAtom = atomWithStorage<RateLimitRecord>("@arc/shared/rate_limits", {});

export const createRateLimiter = (key: string, cooldownMs: number) => ({
  canExecute: (get: (atom: typeof rateLimitAtom) => RateLimitRecord): boolean => {
    const limits = get(rateLimitAtom);
    const lastExecution = limits[key];
    return !lastExecution || Date.now() - lastExecution >= cooldownMs;
  },
  recordExecution: (set: (atom: typeof rateLimitAtom, value: SetStateAction<RateLimitRecord>) => void): void => {
    set(rateLimitAtom, (prev) => ({
      ...prev,
      [key]: Date.now(),
    }));
  },
});
