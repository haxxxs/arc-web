import type { SwapQuoteParams } from "@/api/titan/useTitanQuoteAndMessage";
import type { TxParams } from "@/hooks/useTransaction";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";

import { useTitanQuoteAndMessage } from "@/api/titan/useTitanQuoteAndMessage";
import { useTransaction } from "@/hooks/useTransaction";

export const useSwapTransaction = () => {
  const { t } = useTranslation("swap");
  const activeWallet = useTonWallet();

  const [quoteParams, setQuoteParams] = useState<SwapQuoteParams>();
  const [quoteKey, setQuoteKey] = useState<number>(0);
  const [isPrepared, setIsPrepared] = useState<boolean>(false);

  const {
    data: quoteAndMessages,
    isFetching,
    isError: isQueryError,
  } = useTitanQuoteAndMessage(quoteParams, quoteKey, activeWallet?.address);
  const { sendTransaction, PincodeModalComponent } = useTransaction();

  const prepareSwapTransaction = useCallback((params: SwapQuoteParams) => {
    setQuoteParams(params);
    setQuoteKey((_quoteKey) => _quoteKey + 1);
    setIsPrepared(true);
  }, []);

  useEffect(() => {
    if (isQueryError) toast.error(t("ERRORS.QUOTE"), { id: "quote-error" });
  }, [isQueryError, t]);

  useEffect(() => {
    if (quoteAndMessages?.quote && quoteAndMessages?.messages && isPrepared) {
      const [message] = quoteAndMessages.messages;
      if (message) {
        sendTransaction({
          body: message.payload,
          mode: message.sendMode,
          to: message.address,
          value: BigInt(message.amount),
        } as TxParams);
      }
      setIsPrepared(false);
    }
  }, [quoteAndMessages, isPrepared, sendTransaction]);

  return {
    isLoading: isFetching,
    prepareSwapTransaction,
    PincodeModalComponent,
  };
};
