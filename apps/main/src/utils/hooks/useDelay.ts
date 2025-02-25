import { useCallback, useEffect, useRef } from "react";

// TODO: refactor, delete this
export const useDelay = () => {
  const timeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(
    () => () => {
      if (timeout.current !== null) {
        clearTimeout(timeout.current);
      }
    },
    [timeout],
  );

  const delay = useCallback(
    (callback: CallableFunction, delayTimeout: number) => {
      if (timeout.current !== null) {
        clearTimeout(timeout.current);
      }

      timeout.current = setTimeout(() => {
        callback();
      }, delayTimeout);
    },
    [timeout],
  );

  return delay;
};
