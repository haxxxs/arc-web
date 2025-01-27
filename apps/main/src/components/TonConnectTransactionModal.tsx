import type { SendTransactionAppRequest } from "@/utils/tonConnect/hooks";

import { useCallback } from "react";
import toast from "react-hot-toast";

import { Address } from "@ton/core";

import { Trans, useTranslation } from "@arc/i18n";
import { trimAddress, useSendTransaction, useTonWallet } from "@arc/sdk";
import { cn } from "@arc/ui/cn";
import { Drawer } from "@arc/ui/drawer";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { useFormatter } from "@/utils/hooks/useFormatter";

import { usePincodeModal } from "./Pincode/usePincodeModal";

export const TonConnectTransactionModal = ({
  transaction,
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  transaction: SendTransactionAppRequest | null;
  onClose: (boc?: string) => void;
}) => {
  const { t } = useTranslation("wallet");
  const { formatFromNano } = useFormatter();

  const { promptPincode, PincodeModalComponent } = usePincodeModal();

  const { mutateAsync } = useSendTransaction();

  const activeWallet = useTonWallet();

  const handleConfirmTx = useCallback(async () => {
    if (!transaction || !activeWallet) return;

    try {
      const mnemonics = await promptPincode("decode");
      if (!mnemonics) {
        toast.error(t("ERRORS.OPERATION_CANCELLED"));
        onClose();
        return;
      }

      if (!transaction.payload.messages[0]?.address || !transaction.payload.messages[0]?.amount) {
        toast.error(t("ERRORS.OPERATION_CANCELLED"));
        onClose();
        return;
      }

      const promise = mutateAsync({
        mnemonics,
        publicKey: activeWallet.publicKey,
        walletVersion: activeWallet.walletVersion,
        value: BigInt(transaction.payload.messages[0]?.amount),
        to: Address.parse(transaction.payload.messages[0]?.address),
        body: transaction.payload.messages[0]?.payload,
      });

      toast.promise(promise, {
        loading: t("TRANSACTION.LOADING"),
        success: t("TRANSACTION.SUCCESS"),
        error: t("TRANSACTION.ERROR"),
      });

      onClose(transaction.payload.messages[0]?.payload);
    } catch (err) {
      console.error(err);
      onClose();
    }
  }, [transaction, promptPincode, onClose, activeWallet, mutateAsync, t]);

  const amount = transaction?.payload.messages.reduce((acc, message) => acc + BigInt(message.amount), BigInt(0));

  const txMessagesLength = transaction?.payload.messages.length ?? 0;

  if (!activeWallet) {
    return null;
  }

  return (
    <>
      <Drawer height="full" isOpen={isOpen} onClose={() => onClose()}>
        <div className="flex h-full flex-col items-center bg-[url('/images/connect-bg.svg')] bg-contain bg-[0px_-47px] bg-no-repeat p-4">
          <div className="mt-16 flex w-full flex-col items-center justify-center">
            <div className="border-accent bg-tonconnect-app-logo-light dark:bg-tonconnect-app-logo-dark shadow-tonconnect-app-logo-light dark:shadow-tonconnect-app-logo-dark rounded-3xl border-4">
              <img
                alt={transaction?.connection.manifest?.name}
                className="h-24 w-24 rounded-3xl p-5"
                src={transaction?.connection.manifest.iconUrl}
              />
            </div>
            <div className="text-title-2 text-text mt-4 text-center font-medium">
              {transaction?.connection.manifest?.name}
            </div>
          </div>

          <div className="text-text mt-2 w-4/5 text-center text-base">{t("TONCONNECT.APP_ASK_CONFIRM")}</div>

          <div className="mt-12 w-full">
            <h3 className="text-caption-1 text-text-secondary mb-2 font-medium uppercase">{t("CHECKOUT.TITLE")}</h3>
            <List>
              <ListItem leftTopText={t("CHECKOUT.WALLET")} rightTopText={activeWallet.walletName} />
              <ListItem leftTopText={t("CHECKOUT.ADDRESS")} rightTopText={trimAddress(activeWallet.address)} />
              <ListItem leftTopText={t("CHECKOUT.SUMMARY")} rightTopText={`${formatFromNano(amount)} TON`} />
            </List>
          </div>

          {/* TODO: support of multi-message transactions */}
          {txMessagesLength > 1 && (
            <div className="text-subhead text-text-secondary mt-4 w-4/5 text-center">
              <span className="text-negative">
                <Trans components={{ strong: <strong /> }} i18nKey="TONCONNECT.MULTI_MESSAGE_WARNING" ns="wallet" />
              </span>
            </div>
          )}

          {txMessagesLength <= 1 && (
            <button
              className={cn("bg-accent mt-auto w-full rounded-2xl p-3 text-white disabled:opacity-50")}
              disabled={!transaction}
              type="button"
              onClick={handleConfirmTx}
            >
              {t("UI.CONFIRM")}
            </button>
          )}
        </div>
      </Drawer>

      {isOpen && PincodeModalComponent}
    </>
  );
};
