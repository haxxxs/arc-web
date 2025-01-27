import type { SwapQuoteParams } from "@/api/titan/useTitanQuoteAndMessage";

import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";

import { useTitanQuote } from "@/api/titan/useTitanQuoteAndMessage";

export const useSwapQoute = () => {
  const { t } = useTranslation("swap");
  const activeWallet = useTonWallet();
  const ref = useRef<NodeJS.Timeout | null>(null);

  const [quoteParams, setQuoteParams] = useState<SwapQuoteParams>();
  const [quoteKey, setQuoteKey] = useState<number>(0);

  const {
    data: quote,
    isFetching,
    isError: isQuoteQueryError,
  } = useTitanQuote(quoteParams, quoteKey, activeWallet?.address);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isError, setIsError] = useState<boolean>(false);

  const setSwapQuoteParams = useCallback(
    (params: SwapQuoteParams) => {
      if (ref.current) clearTimeout(ref.current);
      if (!Number.isNaN(params.amount) && Number(params.amount) > 0) {
        setIsLoading(true);
        setIsError(false);

        ref.current = setTimeout(() => {
          setQuoteParams(params);
          setQuoteKey((_quoteKey) => _quoteKey + 1);
        }, 2000);
      } else if (ref.current) {
        setIsLoading(false);
        clearTimeout(ref.current);
      }
    },
    [ref],
  );

  useEffect(() => {
    if (!isFetching) {
      setIsLoading(false);
      setIsError(isQuoteQueryError);
    }
  }, [isFetching, isQuoteQueryError]);

  useEffect(() => {
    if (isError) toast.error(t("ERRORS.QUOTE"), { id: "quote-error" });
  }, [isError, t]);

  return {
    quoteData: quote,
    isLoading,
    isError,
    setSwapQuoteParams,
  };
};
