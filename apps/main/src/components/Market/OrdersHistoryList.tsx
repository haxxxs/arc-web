import React, { useEffect } from "react";

import { useAtomValue } from "jotai";

import { Box } from "@arc/ui/box";

import { OrderStatus, useMyOrders } from "@/api/market/useOrders";
import { myOrdersListTypeAtom } from "@/atoms/market";

import { OrderCard } from "./OrderCard";

export const OrdersHistoryList: React.FC = () => {
  const ordersListType = useAtomValue(myOrdersListTypeAtom);
  const { data: myOrders, isLoading, isPending, refetch } = useMyOrders();

  useEffect(() => {
    if (ordersListType) {
      refetch();
    }
  }, [ordersListType]);

  if (isLoading || isPending) {
    return <Box className="animate-pulse px-3 py-20" />;
  }

  return (
    <>
      {!myOrders?.items.length && (
        <Box className="text-text-secondary flex items-center justify-center px-3 py-20">
          Your orders will apear here
        </Box>
      )}
      {!!myOrders?.items.length &&
        myOrders.items.map((order) => (
          <OrderCard
            key={order.uuid}
            order={order}
            onCancel={() => {}}
            disabled={[OrderStatus.CREATED, OrderStatus.EXECUTING, OrderStatus.CANCELING].includes(order.status)}
          />
        ))}
    </>
  );
};
