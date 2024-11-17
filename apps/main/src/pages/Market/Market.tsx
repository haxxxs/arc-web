import React, { useCallback, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { useHapticFeedback, useUtils } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";

import { MainPage } from "@arc/ui/features/market/main-page";

import { MyOrder, MyOrdersStatusType, useMyOrders } from "@/api/market/useMyOrders";
import { isTmaEnvironmentAtom } from "@/atoms/ui";
import { ORDER_EXPIRED_TIME } from "@/constants/market";
import { MarketRoute } from "@/constants/routes";
import { useFormatter } from "@/utils/hooks/useFormatter";

export const Market: React.FC = () => {
  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const utils = useUtils();
  const navigate = useNavigate();
  const { formatDate, formatTime, formatTokenValue } = useFormatter();
  const [ordersListType, setOrdersListType] = useState<MyOrdersStatusType>("active");
  const { data: myOrders, isLoading, isPending } = useMyOrders(ordersListType);
  const haptic = useHapticFeedback();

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
    <MainPage
      onBuyClick={() => navigate(MarketRoute.list, { state: { mode: "buy" } })}
      onSellClick={() => navigate(MarketRoute.list, { state: { mode: "sell" } })}
      onSupportLinkClick={onSupportLinkClick}
      onOrderCreate={() => {}}
      onHistoryChange={onHistoryChange}
      onUUIDCopy={handleCopyAddress}
      ordersListType={ordersListType}
      orders={orders}
      isLoading={isLoading}
      isPending={isPending}
    />
  );
};
