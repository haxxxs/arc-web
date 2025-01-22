import type { SwapQuoteParams } from "@/api/titan/useTitanMessage";
import type { TxParams } from "./useTransaction";

import { useCallback, useState } from "react";

import { useTonWallet } from "@arc/sdk";

import { useTitanQuote } from "@/api/titan/useTitanMessage";

import { useTransaction } from "./useTransaction";

export const useSwapTransaction = () => {
  const activeWallet = useTonWallet();
  const [swapQuoteParams, setSwapQuoteParams] = useState<SwapQuoteParams>();
  const { data: quoteMessages } = useTitanQuote(swapQuoteParams);
  const { sendTransaction, PincodeModalComponent } = useTransaction();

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

  return { quoteData: quoteMessages, setSwapQuoteParams, sendSwapTransaction, PincodeModalComponent };
};
