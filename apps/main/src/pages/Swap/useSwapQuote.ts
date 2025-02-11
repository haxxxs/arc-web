import type { SwapQuoteParams } from "@/api/titan";

import { useCallback, useEffect, useRef, useState } from "react";

import { useTitanQuote } from "@/api/titan/useTitanQuote";

export const useSwapQuote = () => {
  const ref = useRef<NodeJS.Timeout | null>(null);

  const { data: quote, mutate: getQuote, isSuccess, isError: isQuoteQueryError } = useTitanQuote();

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isError, setIsError] = useState<boolean>(false);

  const setSwapQuoteParams = useCallback(
    (params: SwapQuoteParams) => {
      if (ref.current) clearTimeout(ref.current);
      if (!Number.isNaN(params.amount) && Number(params.amount) > 0) {
        setIsLoading(true);
        setIsError(false);

        ref.current = setTimeout(() => {
          getQuote(params);
        }, 2000);
      } else if (ref.current) {
        setIsLoading(false);
        clearTimeout(ref.current);
      }
    },
    [ref, getQuote],
  );

  useEffect(() => {
    if (isSuccess || isQuoteQueryError) {
      setIsLoading(false);
      setIsError(isQuoteQueryError);
    }
  }, [isSuccess, isQuoteQueryError]);

  return {
    quote,
    isLoading,
    isError,
    setSwapQuoteParams,
  };
};
