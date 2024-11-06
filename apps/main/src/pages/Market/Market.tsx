import React, { useCallback } from "react";

import { useUtils } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";

import { Box } from "@arc/ui/box";
import { MainPage } from "@arc/ui/features/market/main-page";

import { OrderStatus, useMyOrders } from "@/api/market/useOrders";
import { isTmaEnvironmentAtom } from "@/atoms/ui";
import { OrderCard } from "@/components/Market/OrderCard";

export const Market: React.FC = () => {
  const { data: myOrders, isLoading } = useMyOrders();
  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const utils = useUtils();

  const supportHandler = useCallback(() => {
    if (isTma) {
      utils.openTelegramLink("https://t.me/architecton_support");
    } else {
      window.open("https://t.me/architecton_support", "__blank");
    }
  }, [isTma]);

  if (isLoading) {
    // TODO: return ordercard skeleton
    return null;
  }

  return (
    <MainPage onBuyClick={() => {}} onSellClick={() => {}} onSupportClick={supportHandler} onOrderCreate={() => {}}>
      {!isLoading && !myOrders?.items.length && (
        <Box className="text-text-secondary flex items-center justify-center px-3 py-20">
          Your orders will apear here
        </Box>
      )}
      {!!myOrders?.items.length &&
        myOrders.items.map((order) => (
          <OrderCard
            order={order}
            onCancel={() => {}}
            disabled={[OrderStatus.CREATED, OrderStatus.EXECUTING, OrderStatus.CANCELING].includes(order.status)}
            isActive={![OrderStatus.CANCELED, OrderStatus.FINISHED, OrderStatus.EXPIRED].includes(order.status)}
          />
        ))}
    </MainPage>
  );
};
