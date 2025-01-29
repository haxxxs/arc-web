import type { SwapQuoteParams } from "@/api/titan/useTitanQuoteAndMessage";

import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import { useTranslation } from "@arc/i18n";

import { useTitanQuote } from "@/api/titan/useTitanQuote";

export const useSwapQoute = () => {
  const { t } = useTranslation("swap");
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

  useEffect(() => {
    if (isError) toast.error(t("ERRORS.QUOTE"), { id: "quote-error" });
  }, [isError, t]);

  return {
    quote,
    isLoading,
    isError,
    setSwapQuoteParams,
  };
};
