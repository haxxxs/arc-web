import type { MarketModeType } from "@/api/market/useMyOrders";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { Address } from "@ton/core";
import { useAtomValue, useSetAtom } from "jotai";

import { useSendTransaction, useTonWallet } from "@arc/sdk";
import { ConfirmCreateOrderPage } from "@arc/ui/features/market/confirm-create-order-page";

import { useCreateOrderMutation } from "@/api/market/useCreateOrderMutation";
import { CreateOrderRequestQuery } from "@/api/market/useMyOrders";
import { orderDataAtom } from "@/atoms/market";
import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { usePincodeModal } from "@/components/Pincode/usePincodeModal";
import { ORDER_EXPIRED_TIME } from "@/constants/market";

import { MarketMode } from "./CreateOrder";

export const ConfirmCreateOrder: React.FC = () => {
  const showMenu = useSetAtom(showMenuAtom);
  const navigate = useNavigate();
  const activeWallet = useTonWallet();
  const send = useSendTransaction();
  const { t } = useTranslation();
  const { fromAsset, toAsset, fromValue, toValue, type: orderMode } = useAtomValue(orderDataAtom);
  const { mutateAsync: confirmOrder } = useCreateOrderMutation();

  const { promptPincode, PincodeModalComponent } = usePincodeModal();

  const [isShowMainButton, setIsShowMainButton] = useState(true);

  const textContents =
    orderMode === MarketMode.BUY
      ? { primaryTitle: t("MARKET.ORDER_CONFIRM.YOU_BUY"), secondaryTitle: t("MARKET.ORDER_CONFIRM.YOU_GIVE") }
      : { primaryTitle: t("MARKET.ORDER_CONFIRM.YOU_SELL"), secondaryTitle: t("MARKET.ORDER_CONFIRM.YOU_RECEIVE") };

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
  }, []);

  const onConfirmClick = async (): Promise<any> => {
    setIsShowMainButton(false);
    const _fromAsset = orderMode === MarketMode.BUY ? toAsset : fromAsset;
    const _toAsset = orderMode === MarketMode.BUY ? fromAsset : toAsset;
    const _fromValue = orderMode === MarketMode.BUY ? toValue : fromValue;
    const _toValue = orderMode === MarketMode.BUY ? fromValue : toValue;

    const data: CreateOrderRequestQuery = {
      type: orderMode as MarketModeType,
      fromAsset: { type: _fromAsset?.type as string, address: _fromAsset?.meta?.address as string },
      toAsset: { type: _toAsset?.type as string, address: _toAsset?.meta?.address as string },
      fromValue: Number(_fromValue),
      toValue: Number(_toValue),
    };

    const order = await confirmOrder(data);
    if (order && order.rawTxn) {
      if (!activeWallet) {
        toast.error("No wallet connected");
        return;
      }

      try {
        const mnemonics = await promptPincode("decode");
        const tx = order.rawTxn;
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
            loading: "Sending transaction",
            success: "Transaction sent successfully",
            error: "Transaction failed. Please try again.",
          });

          return;
        } else {
          toast.error("You are cancelling the transaction");
        }
      } catch (error) {
        toast.error("Transaction failed. Please try again.", { id: "error-send-transaction" });
      }
    }
    navigate("/market", { replace: true });
  };

  return (
    <ShowMainButton hidden={!isShowMainButton} title={t("MARKET.CREATE_AD")} onClick={onConfirmClick}>
      <ConfirmCreateOrderPage
        orderMode={orderMode}
        fromAsset={fromAsset}
        toAsset={toAsset}
        fromValue={fromValue}
        toValue={toValue}
        orderExpiredTime={ORDER_EXPIRED_TIME}
        textContents={textContents}
        pincodeModalComponent={PincodeModalComponent}
        translate={t}
      />
    </ShowMainButton>
  );
};
