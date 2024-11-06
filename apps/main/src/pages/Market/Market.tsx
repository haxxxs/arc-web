import React, { useCallback } from "react";

import { useUtils } from "@telegram-apps/sdk-react";
import { useAtomValue, useSetAtom } from "jotai";

import { MainPage } from "@arc/ui/features/market/main-page";

import { myOrdersListTypeAtom } from "@/atoms/market";
import { isTmaEnvironmentAtom } from "@/atoms/ui";
import { OrdersHistoryList } from "@/components/Market/OrdersHistoryList";

export const Market: React.FC = () => {
  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const utils = useUtils();
  const ordersListType = useAtomValue(myOrdersListTypeAtom);
  const setOrdersListType = useSetAtom(myOrdersListTypeAtom);

  const supportHandler = useCallback(() => {
    if (isTma) {
      utils.openTelegramLink("https://t.me/architecton_support");
    } else {
      window.open("https://t.me/architecton_support", "__blank");
    }
  }, [isTma, utils]);

  const onHistoryChange = (k: "active" | "history") => {
    setOrdersListType(k);
  };

  return (
    <MainPage
      onBuyClick={() => {}}
      onSellClick={() => {}}
      onSupportClick={supportHandler}
      onOrderCreate={() => {}}
      onHistoryChange={onHistoryChange}
      ordersListType={ordersListType}
    >
      <OrdersHistoryList />
    </MainPage>
  );
};
