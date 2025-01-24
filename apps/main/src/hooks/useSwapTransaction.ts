import type { SwapQuoteParams } from "@/api/titan/useTitanQuoteAndMessage";
import type { TxParams } from "./useTransaction";

import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";

import { useTitanQuoteAndMessage } from "@/api/titan/useTitanQuoteAndMessage";

import { useTransaction } from "./useTransaction";

export const useSwapTransaction = () => {
  const { t } = useTranslation("swap");
  const activeWallet = useTonWallet();
  const ref = useRef<NodeJS.Timeout | null>(null);

  const [quoteParams, setQuoteParams] = useState<SwapQuoteParams>();
  const [quoteKey, setQuoteKey] = useState<number>(0);

  const {
    data: quoteMessages,
    isFetching,
    isError: isQueryError,
  } = useTitanQuoteAndMessage(quoteParams, quoteKey, activeWallet?.address);
  const { sendTransaction, PincodeModalComponent } = useTransaction();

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
      setIsError(isQueryError);
    }
  }, [isFetching, isQueryError]);

  useEffect(() => {
    if (isError) toast.error(t("ERRORS.QUOTE"), { id: "quote-error" });
  }, [isError, t]);

  const sendSwapTransaction = useCallback(async () => {
    if (quoteMessages?.quote && quoteMessages?.messages && activeWallet) {
      const [message] = quoteMessages.messages;
      if (message) {
        sendTransaction({
          body: message.payload,
          mode: message.sendMode,
          to: message.address,
          value: BigInt(message.amount),
        } as TxParams);
      }
    }
  }, [quoteMessages, activeWallet, sendTransaction]);

  return {
    quoteData: quoteMessages,
    isLoading,
    isError,
    setSwapQuoteParams,
    sendSwapTransaction,
    PincodeModalComponent,
  };
};
