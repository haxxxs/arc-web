import React, { useEffect } from "react";

import { Box } from "@arc/ui/box";

import { MyOrdersStatusType, useMyOrders } from "@/api/market/useOrders";
import { ORDER_EXPIRED_TIME } from "@/constants/market";

import { OrderCard } from "./OrderCard";

export const OrdersHistoryList: React.FC<{ status: MyOrdersStatusType }> = ({ status }) => {
  const { data: myOrders, isLoading, isPending, refetch } = useMyOrders(status);

  useEffect(() => {
    if (status) {
      refetch();
    }
  }, [status]);

  const getRemainingTime = (createdAt: string) => {
    const timeDelta = Date.now() - new Date(createdAt).valueOf();
    return Math.floor((ORDER_EXPIRED_TIME - timeDelta) / 1000);
  };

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
            remainingTime={getRemainingTime(order.createdAt)}
            onCancel={() => {}}
          />
        ))}
    </>
  );
};
