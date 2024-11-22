import type { MyOrder, MyOrdersStatusType } from "@/api/market/useMyOrders";

import React, { useCallback, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { useHapticFeedback, usePopup, useUtils } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";

import { MainPage } from "@arc/ui/features/market/main-page";

import { useCancelOrderMutation } from "@/api/market/useCancelOrderMutation";
import { useMyOrders } from "@/api/market/useMyOrders";
import { isTmaEnvironmentAtom } from "@/atoms/ui";
import { ORDER_EXPIRED_TIME } from "@/constants/market";
import { MarketRoute } from "@/constants/routes";
import { useTransaction } from "@/hooks/useTransaction";
import { useFormatter } from "@/utils/hooks/useFormatter";

export const Market: React.FC = () => {
  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const utils = useUtils();
  const popup = usePopup();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { formatDate, formatTime, formatTokenValue } = useFormatter();
  const [ordersListType, setOrdersListType] = useState<MyOrdersStatusType>("active");
  const { data: myOrders, isLoading, isPending, refetch: refetchMyOrders } = useMyOrders(ordersListType);
  const haptic = useHapticFeedback();
  const { sendTransaction, PincodeModalComponent } = useTransaction();
  const { mutateAsync: cancelOrderApi } = useCancelOrderMutation();

  const handleCopyAddress = useCallback((uuid: string) => {
    haptic.impactOccurred("light");
    const promise = navigator.clipboard.writeText(uuid);
    toast.promise(promise, {
      loading: "Copying...",
      success: "Successfully copied!",
      error: "Failed to copy",
    });
  }, []);

  const onSupportLinkClick = useCallback(() => {
    if (isTma) {
      utils.openTelegramLink("https://t.me/architecton_support");
    } else {
      window.open("https://t.me/architecton_support", "__blank");
    }
  }, [isTma, utils]);

  const onHistoryChange = (k: "active" | "history") => {
    setOrdersListType(k);
  };

  const sendCancelTransaction = async (uuid: string) => {
    const tx = await cancelOrderApi(uuid);
    await sendTransaction(tx);
    refetchMyOrders();
  };

  const onOrderCancel = useCallback((uuid: string) => {
    if (!isTma) {
      popup
        .open({
          message: t("MARKET.POPUP.CANCEL_MESSAGE"),
          buttons: [{ type: "cancel" }, { type: "destructive", id: "confirm", text: t("MARKET.POPUP.CONFIRM") }],
        })
        .then((buttonId) => {
          if (buttonId === "confirm") {
            sendCancelTransaction(uuid);
          }
        });
    } else {
      sendCancelTransaction(uuid);
    }
  }, []);

  const orders = useMemo(() => {
    if (!isLoading && !isPending && !!myOrders?.items.length) {
      return myOrders.items.map((currentOrder) => {
        const createdAtDate = new Date(currentOrder.createdAt);
        const timeDelta = Date.now() - createdAtDate.valueOf();
        const fromValue = formatTokenValue(currentOrder.fromValue);
        const toValue = formatTokenValue(currentOrder.toValue);
        const order: MyOrder = {
          ...currentOrder,
          fromAsset: currentOrder.isOwner ? currentOrder.fromAsset : currentOrder.toAsset,
          toAsset: currentOrder.isOwner ? currentOrder.toAsset : currentOrder.fromAsset,
          formatedFromValue: currentOrder.isOwner ? fromValue : toValue,
          formatedToValue: currentOrder.isOwner ? toValue : fromValue,
          date: formatDate(createdAtDate, false, { year: "numeric" }),
          time: formatTime(createdAtDate),
          remainingTime: Math.floor((ORDER_EXPIRED_TIME - timeDelta) / 1000),
        };
        return order;
      });
    }
    return [];
  }, [myOrders, isLoading, isPending]);

  return (
    <>
      <MainPage
        onBuyClick={() => navigate(MarketRoute.list, { state: { mode: "buy" } })}
        onSellClick={() => navigate(MarketRoute.list, { state: { mode: "sell" } })}
        onSupportLinkClick={onSupportLinkClick}
        onOrderCancel={onOrderCancel}
        onOrderCreate={() => navigate(MarketRoute.create)}
        onHistoryChange={onHistoryChange}
        onUUIDCopy={handleCopyAddress}
        ordersListType={ordersListType}
        orders={orders}
        isLoading={isLoading}
        isPending={isPending}
      />
      {PincodeModalComponent}
    </>
  );
};
