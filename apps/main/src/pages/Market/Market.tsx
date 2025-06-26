import type { MyOrder, MyOrdersStatusType } from "@arc/shared/api/market/useMyOrders";

import React, { useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { popup } from "@telegram-apps/sdk-react";
import { useQueryState } from "nuqs";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { useCancelOrderMutation } from "@arc/shared/api/market/useCancelOrderMutation";
import { useMyOrders } from "@arc/shared/api/market/useMyOrders";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { MainPage } from "@arc/ui/features/market/main-page";

import { ORDER_EXPIRED_TIME } from "@/constants/market";
import { MarketRoute } from "@/constants/routes";
import { useTransaction } from "@/hooks/useTransaction";
import { usePlatformFeature } from "@/hooks/platform";
import { useOrderShareLink } from "@/utils/generateOrderShareLink";

export const Market: React.FC = () => {
  const { t } = useTranslation("market");
  const navigate = useNavigate();
  const lp = usePlatformFeature();
  const { openLink } = lp;

  const { formatDate, formatTime, formatTokenValue } = useFormatter();
  const activeWallet = useTonWallet();

  const [ordersListType, setOrdersListType] = useQueryState<MyOrdersStatusType>("type", {
    defaultValue: "active",
    parse: (value) => value as MyOrdersStatusType,
  });

  const { sendTransaction, PincodeModalComponent } = useTransaction();

  const { data: myOrders, isLoading, isPending } = useMyOrders(ordersListType, activeWallet?.address);
  const { mutateAsync: sendOrderCancelRequest } = useCancelOrderMutation();

  const { generateOrderLink } = useOrderShareLink();

  const handleCopyAddress = useCallback((uuid: string) => {
    if (!uuid) return;
    try {
      const textarea = document.createElement("textarea");
      textarea.value = uuid;
      textarea.style.position = "fixed";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const success = document.execCommand("copy");
      document.body.removeChild(textarea);

      if (success) {
        toast.success(t("UI.SUCCESSFULLY_COPIED"));
      } else {
        toast.error(t("UI.FAILED_TO_COPY"));
      }
    } catch (err) {
      toast.error(t("UI.FAILED_TO_COPY"));
    }
  },
    [t],
  );

  const handleShareOrder = useCallback((uuid: string) => {
    if (!uuid) return;
    const orderUrl = generateOrderLink(uuid);

    try {
      const textarea = document.createElement("textarea");
      textarea.value = orderUrl;
      textarea.style.position = "fixed";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const success = document.execCommand("copy");
      document.body.removeChild(textarea);

      if (success) {
        toast.success(t("ORDER.ORDER_LINK_COPIED"));
      } else {
        toast.error(t("UI.FAILED_TO_COPY"));
      }
    } catch (err) {
      toast.error(t("UI.FAILED_TO_COPY"));
    }
  }, [generateOrderLink, t]);

  // const onSupportLinkClick = useCallback(() => {
  //   if (isTma) {
  //     // TODO: add support link env
  //     openTelegramLink("https://t.me/architecton_support");
  //   } else {
  //     window.open("https://t.me/architecton_support", "__blank");
  //   }
  // }, [isTma]);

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
    [sendCancelTransaction, t],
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
        onOrderShare={handleShareOrder}
        onSellClick={() => navigate(MarketRoute.create)}
        onSupportLinkClick={openLink}
        onUUIDCopy={handleCopyAddress}
      />

      {PincodeModalComponent}
    </>
  );
};
