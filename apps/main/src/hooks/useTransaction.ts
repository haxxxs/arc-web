import { useCallback } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";

import { Address } from "@ton/core";

import { useSendTransaction, useTonWallet } from "@arc/sdk";

import { usePincodeModal } from "@/components/Pincode/usePincodeModal";

export interface TxParams {
  to: string;
  body: string;
  value: bigint;
  mode: number;
  bodyHash: string;
}

export const useTransaction = () => {
  const activeWallet = useTonWallet();
  const send = useSendTransaction();
  const { t } = useTranslation();
  const { promptPincode, PincodeModalComponent } = usePincodeModal();

  const sendTransaction = useCallback(
    async (tx?: TxParams) => {
      if (!tx) {
        toast.error(t("TRANSACTION.TOAST.ERROR"));
        return;
      }
      if (!activeWallet) {
        toast.error(t("TRANSACTION.TOAST.NO_WALLET_CONNECTED"));
        return;
      }

      try {
        console.log("before mnemonics");
        const mnemonics = await promptPincode("decode");
        console.log("mnemonics", mnemonics);
        if (mnemonics) {
          const promise = send.mutateAsync({
            publicKey: activeWallet.publicKey,
            mnemonics,
            walletVersion: activeWallet.walletVersion,

            value: BigInt(tx.value),
            to: Address.parse(tx.to),
            body: tx.body,
            mode: tx.mode,
          });

          toast.promise(promise, {
            loading: t("TRANSACTION.TOAST.LOADING"),
            success: t("TRANSACTION.TOAST.SUCCESS"),
            error: t("TRANSACTION.TOAST.ERROR"),
          });
        } else {
          toast.error(t("TRANSACTION.TOAST.CANCEL"));
        }
      } catch {
        toast.error(t("TRANSACTION.TOAST.ERROR"), { id: "error-send-transaction" });
      }
    },
    [activeWallet, promptPincode, send, t],
  );

  return { sendTransaction, PincodeModalComponent };
};
