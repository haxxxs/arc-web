import type { MyOrder, MyOrdersStatusType } from "@/api/market/useMyOrders";

import React, { useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { useHapticFeedback, usePopup, useUtils } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";
import { useQueryState } from "nuqs";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { MainPage } from "@arc/ui/features/market/main-page";

import { useCancelOrderMutation } from "@/api/market/useCancelOrderMutation";
import { useMyOrders } from "@/api/market/useMyOrders";
import { isTmaEnvironmentAtom } from "@/atoms/ui";
import { ORDER_EXPIRED_TIME } from "@/constants/market";
import { MarketRoute } from "@/constants/routes";
import { useTransaction } from "@/hooks/useTransaction";
import { useFormatter } from "@/utils/hooks/useFormatter";

export const Market: React.FC = () => {
  const { t } = useTranslation("market");
  const { formatDate, formatTime, formatTokenValue } = useFormatter();

  const navigate = useNavigate();
  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const haptic = useHapticFeedback();
  const utils = useUtils();
  const popup = usePopup();

  const [ordersListType, setOrdersListType] = useQueryState<MyOrdersStatusType>("type", {
    defaultValue: "active",
    parse: (value) => value as MyOrdersStatusType,
  });

  const activeWallet = useTonWallet();
  const { sendTransaction, PincodeModalComponent } = useTransaction();

  const { data: myOrders, isLoading, isPending } = useMyOrders(ordersListType);
  const { mutateAsync: sendOrderCancelRequest } = useCancelOrderMutation();

  const handleCopyAddress = useCallback(
    (uuid: string) => {
      haptic.impactOccurred("light");
      const promise = navigator.clipboard.writeText(uuid);
      toast.promise(promise, {
        loading: t("UI.COPYING"),
        success: t("UI.SUCCESSFULLY_COPIED"),
        error: t("UI.FAILED_TO_COPY"),
      });
    },
    [haptic, t],
  );

  const onSupportLinkClick = useCallback(() => {
    if (isTma) {
      // TODO: add support link env
      utils.openTelegramLink("https://t.me/architecton_support");
    } else {
      window.open("https://t.me/architecton_support", "__blank");
    }
  }, [isTma, utils]);

  const onHistoryChange = (k: "active" | "history") => {
    setOrdersListType(k);
  };

  const sendCancelTransaction = useCallback(
    async (uuid: string) => {
      const tx = await sendOrderCancelRequest(uuid);
      await sendTransaction(tx);
    },
    [sendOrderCancelRequest, sendTransaction],
  );

  const onOrderCancel = useCallback(
    (uuid: string) => {
      popup
        .open({
          message: t("POPUP.CANCEL_MESSAGE"),
          buttons: [{ type: "cancel" }, { type: "destructive", id: "confirm", text: t("POPUP.CONFIRM") }],
        })
        .then((buttonId) => {
          if (buttonId === "confirm") {
            sendCancelTransaction(uuid);
          }
        });
    },
    [popup, sendCancelTransaction, t],
  );

  // TODO: remove this, refactor
  const orders = useMemo(() => {
    if (!isLoading && !isPending && !!myOrders?.items.length) {
      return myOrders.items.map((currentOrder) => {
        const createdAtDate = new Date(currentOrder.finishedAt || currentOrder.createdAt);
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
  }, [isLoading, isPending, myOrders?.items, formatTokenValue, formatDate, formatTime]);

  return (
    <>
      <MainPage
        isLoading={isLoading}
        isPending={isPending}
        isWalletConnected={!!activeWallet}
        orders={orders}
        ordersListType={ordersListType}
        onBuyClick={() => navigate(`${MarketRoute.list}?mode=buy`)}
        onHistoryChange={onHistoryChange}
        onOrderCancel={onOrderCancel}
        onOrderCreate={() => navigate(MarketRoute.create)}
        onSellClick={() => navigate(`${MarketRoute.list}?mode=sell`)}
        onSupportLinkClick={onSupportLinkClick}
        onUUIDCopy={handleCopyAddress}
      />

      {PincodeModalComponent}
    </>
  );
};
