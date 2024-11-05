import React, { useCallback } from "react";

import { useUtils } from "@telegram-apps/sdk-react";
import { MainPage } from "@arc/ui/features/market/main-page";
import { useAtomValue } from "jotai";
import { isTmaEnvironmentAtom } from "@/atoms/ui";
import { Box } from "@arc/ui/box";
import { OrderStatus, useMyOrders } from "@/api/market/useOrders";
import { OrderCard } from "@/components/Market/OrderCard";

export const Market: React.FC = () => {
  const { data: myOrders, isLoading } = useMyOrders()
  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const utils = useUtils()
  
  const supportHandler = useCallback(() => {
    if (isTma) {
      utils.openTelegramLink("https://t.me/architecton_support");
    } else {
      window.open("https://t.me/architecton_support", "__blank");
    }
  }, [isTma])
  
    if (isLoading) {
      // TODO: return ordercard skeleton
      return null
    }

  return (
    <MainPage
      buyActionHandler={()=> {}}
      sellActionHandler={() => {}}
      supportHandler={supportHandler}
    >
      {(!isLoading && !myOrders?.items.length) && <Box className="flex items-center justify-center text-text-secondary py-20 px-3">Your orders will apear here</Box>}
      {!!myOrders?.items.length && myOrders.items.map(order => (
        <OrderCard
          order={order}
          onCancel={() => {}}
          disabled={[OrderStatus.CREATED, OrderStatus.EXECUTING, OrderStatus.CANCELING].includes(order.status)}
          isActive={![OrderStatus.CANCELED, OrderStatus.FINISHED, OrderStatus.EXPIRED].includes(order.status)}
        />
      ))}
    </MainPage>
  )
}
