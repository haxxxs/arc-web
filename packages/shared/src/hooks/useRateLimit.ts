import { useAtom } from "jotai";

import { createRateLimiter, rateLimitAtom } from "@/atoms/rateLimiter";

export const useRateLimit = (key: string, cooldownMs: number) => {
  const [rateLimits, setRateLimits] = useAtom(rateLimitAtom);
  const limiter = createRateLimiter(key, cooldownMs);

  return {
    canExecute: () => limiter.canExecute((_atom) => rateLimits),
    recordExecution: () => limiter.recordExecution((_atom, value) => setRateLimits(value)),
  };
};
