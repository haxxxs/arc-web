import { useCallback } from "react";
import toast from "react-hot-toast";

import { Address } from "@ton/core";

import { useTranslation } from "@arc/i18n";
import { useSendTransaction, useTonWallet } from "@arc/sdk";

import { usePincodeModal } from "@/components/Pincode/usePincodeModal";

interface TransactionMessage {
  value: bigint;
  to: Address;
  body?: string;
  bounce?: boolean;
}

export interface TxParams {
  to?: string;
  body?: string;
  value?: bigint;
  mode?: number;
  bodyHash?: string;
  messages?: TransactionMessage[];
}

export const useTransaction = () => {
  const activeWallet = useTonWallet();
  const send = useSendTransaction();
  const { t } = useTranslation();
  const { promptPincode, PincodeModalComponent } = usePincodeModal();

  const sendTransaction = useCallback(
    async (tx?: TxParams) => {
      if (!tx) {
        toast.error(t("TRANSACTION.ERROR"));
        return;
      }

      if (!activeWallet) {
        toast.error(t("ERRORS.WALLET_NOT_CONNECTED"));
        return;
      }

      try {
        const mnemonics = await promptPincode("decode");

        if (!mnemonics) {
          toast.error(t("ERRORS.OPERATION_CANCELLED"));
          return;
        }

        const txObject = tx.messages
          ? { messages: tx.messages }
          : {
              value: BigInt(tx.value!),
              to: Address.parse(tx.to!),
              body: tx.body,
              mode: tx.mode,
              bodyHash: tx.bodyHash,
            };

        const promise = send.mutateAsync({
          publicKey: activeWallet.publicKey,
          mnemonics,
          walletVersion: activeWallet.walletVersion,
          ...txObject,
        });

        toast.promise(promise, {
          loading: t("TRANSACTION.LOADING"),
          success: t("TRANSACTION.SUCCESS"),
          error: t("TRANSACTION.ERROR"),
        });
      } catch {
        toast.error(t("TRANSACTION.ERROR"), { id: "error-send-transaction" });
      }
    },
    [activeWallet, promptPincode, send, t],
  );

  // TODO: придумать как уйти от этого, может всегда показывать модалку пинкода на уровне App?
  return { sendTransaction, PincodeModalComponent };
};
