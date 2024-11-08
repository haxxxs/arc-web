import React, { useMemo } from "react";
import toast from "react-hot-toast";

import { useHapticFeedback } from "@telegram-apps/sdk-react";

import { Box } from "@arc/ui/box";
import { CopyIcon } from "@arc/ui/icons/copy";

import { MarketOrderDTO, OrderStatus } from "@/api/market/useOrders";
import { useOrderCancelCountdown } from "@/hooks/useOrderCancelCountdown";
import { useFormatter } from "@/utils/hooks/useFormatter";

import { OrderAsset } from "./OrderAsset";
import { OrderInfo } from "./OrderInfo";
import { OrderStatusAction } from "./OrderStatusAction";
import { StatusLabel } from "./StatusLabel";

interface OrderCardProps {
  order: MarketOrderDTO;
  remainingTime?: number;
  onCancel: (uuid: string) => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({ order, remainingTime = 0, onCancel }) => {
  const { formatDate, formatTime, formatTokenValue } = useFormatter();
  const haptic = useHapticFeedback();
  const { time, timerData } = useOrderCancelCountdown(remainingTime);

  const handleCopyAddress = async () => {
    haptic.impactOccurred("light");
    try {
      await navigator.clipboard.writeText(order.uuid);
      toast.success("Successfully copied!");
    } catch {
      toast.error("Failed to copy");
    }
  };

  const orderData = useMemo(() => {
    const createdAtDate = new Date(order.createdAt);
    return {
      ...order,
      fromAsset: order.isOwner ? order.fromAsset : order.toAsset,
      toAsset: order.isOwner ? order.toAsset : order.fromAsset,
      fromValue: order.isOwner ? order.fromValue : order.toValue,
      toValue: order.isOwner ? order.toValue : order.fromValue,
      date: formatDate(createdAtDate, false, { year: "numeric" }),
      time: formatTime(createdAtDate),
    };
  }, [order]);

  const partialUUID = useMemo(() => {
    return order.uuid.includes("-") ? order.uuid.split("-")[0] : order.uuid.slice(0, 8);
  }, [order.uuid]);

  if (!orderData) {
    return null;
  }

  return (
    <Box className="mb-1 mt-2 py-4">
      <div className="mb-3 flex w-full justify-between border-b border-black/5 p-3 pt-0 dark:border-white/5">
        <div className="flex grow items-center justify-between">
          <div className="text-text-secondary flex items-center justify-start gap-1 text-base">
            <div>Order</div>
            <div className="text-text w-auto text-nowrap">{`#${partialUUID}`}</div>
            <div onClick={handleCopyAddress} role="presentation">
              <CopyIcon bold className="stroke-accent ml-1 h-4 w-4 fill-none" />
            </div>
          </div>
          <div>
            <StatusLabel status={orderData.status} />
            <OrderStatusAction
              timerData={timerData}
              isCancelable={order.status === OrderStatus.ACTIVE || order.status === OrderStatus.CREATED}
              isLocked={time > 0}
              onCancel={() => onCancel(orderData.uuid)}
              isDisabled={orderData.status === OrderStatus.EXECUTING || orderData.status === OrderStatus.CANCELING}
            />
          </div>
        </div>
      </div>
      <div className="mb-3 flex w-full justify-between border-b border-black/5 p-3 pt-0 dark:border-white/5">
        <div className="text-title-2 flex grow flex-col gap-2 font-medium">
          <OrderAsset asset={orderData.toAsset} value={`+ ${formatTokenValue(orderData.toValue)}`} />
          <OrderAsset asset={orderData.fromAsset} value={`- ${formatTokenValue(orderData.fromValue)}`} />
        </div>
      </div>
      <div className="mb-3 flex w-full justify-between border-b border-black/5 p-3 pt-0 last:mb-0 last:border-b-0 last:pb-0 dark:border-white/5">
        <div className="flex w-full flex-col gap-1 text-base">
          <OrderInfo label="Type" value={<span className="capitalize">{orderData.type}</span>} />
          <OrderInfo label="Date" value={orderData.date} />
          {orderData.status !== OrderStatus.ACTIVE && <OrderInfo label="Time" value={orderData.time} />}
        </div>
      </div>
      {time > 0 && (
        <div className="px-3 pb-0 text-base">
          <OrderInfo label="Unlock" value={`${timerData[0]} m ${timerData[1]} s`} />
        </div>
      )}
    </Box>
  );
};
