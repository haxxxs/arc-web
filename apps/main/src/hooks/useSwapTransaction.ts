import type { SwapQuoteParams } from "@/api/titan/useTitanMessage";
import type { TxParams } from "./useTransaction";

import { useCallback, useState } from "react";

import { useTonWallet } from "@arc/sdk";

import { useTitanMessage, useTitanQuote } from "@/api/titan/useTitanMessage";

import { useTransaction } from "./useTransaction";

export const useSwapTransaction = () => {
  const activeWallet = useTonWallet();
  const [swapQuoteParams, setSwapQuoteParams] = useState<SwapQuoteParams>();
  const { data: quote } = useTitanQuote(swapQuoteParams);
  const { mutateAsync: getTransactionMessages } = useTitanMessage(quote);
  const { sendTransaction, PincodeModalComponent } = useTransaction();

  const sendSwapTransaction = useCallback(async () => {
    if (quote && activeWallet) {
      const { messages } = (await getTransactionMessages(activeWallet?.address)) || {};
      const [message] = messages || [];
      if (message) {
        sendTransaction({
          body: message.payload,
          mode: message.sendMode,
          to: message.address,
          value: BigInt(message.amount),
        } as TxParams);
      }
    }
  }, [quote, activeWallet, getTransactionMessages, sendTransaction]);

  return { quoteData: quote, setSwapQuoteParams, sendSwapTransaction, PincodeModalComponent };
};
