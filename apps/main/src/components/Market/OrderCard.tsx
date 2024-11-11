import React, { useMemo } from "react";
import toast from "react-hot-toast";

import { useHapticFeedback } from "@telegram-apps/sdk-react";

import { Box } from "@arc/ui/box";
import { OrderAsset } from "@arc/ui/features/market/order-asset";
import { OrderInfo } from "@arc/ui/features/market/order-info";
import { OrderStatusAction } from "@arc/ui/features/market/order-status-action";
import { StatusLabel } from "@arc/ui/features/market/order-status-label";
import { CloseCircleIcon } from "@arc/ui/icons/close-circle";
import { CopyIcon } from "@arc/ui/icons/copy";
import { LoaderIcon } from "@arc/ui/icons/loader";
import { MinusIcon } from "@arc/ui/icons/minus";
import { PlusIcon } from "@arc/ui/icons/plus";
import { TickCircleIcon } from "@arc/ui/icons/tick-circle";

import { MarketOrderDTO, OrderStatus, OrderStatusType } from "@/api/market/useOrders";
import { useOrderCancelCountdown } from "@/hooks/useOrderCancelCountdown";
import { useFormatter } from "@/utils/hooks/useFormatter";

interface OrderCardProps {
  order: MarketOrderDTO;
  remainingTime?: number;
  onCancel: (uuid: string) => void;
}

interface StatusConfig {
  label: string;
  icon: React.ReactNode;
}

const statusConfig: Record<OrderStatusType, StatusConfig | undefined> = {
  [OrderStatus.FINISHED]: {
    label: "Done",
    icon: <TickCircleIcon className="stroke-text-secondary" />,
  },
  [OrderStatus.CANCELED]: {
    label: "Canceled",
    icon: <CloseCircleIcon className="stroke-text-secondary" />,
  },
  [OrderStatus.EXPIRED]: {
    label: "Expired",
    icon: <CloseCircleIcon className="stroke-text-secondary" />,
  },
  [OrderStatus.EXECUTING]: {
    label: "Executing",
    icon: <LoaderIcon className="stroke-accent animate-spin" />,
  },
  [OrderStatus.CANCELING]: {
    label: "Canceling",
    icon: <LoaderIcon className="stroke-accent animate-spin" />,
  },
  [OrderStatus.ACTIVE]: undefined,
  [OrderStatus.CREATED]: undefined,
};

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
            {statusConfig[orderData.status] && (
              <StatusLabel label={statusConfig[orderData.status]?.label} icon={statusConfig[orderData.status]?.icon} />
            )}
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
          <OrderAsset
            image={orderData.toAsset.meta?.image}
            imageData={orderData.toAsset.meta?.imageData}
            name={orderData.toAsset.meta?.name}
            symbol={orderData.toAsset.meta?.symbol}
            value={formatTokenValue(orderData.toValue)}
            icon={<PlusIcon className="stroke-text" />}
          />
          <OrderAsset
            image={orderData.fromAsset.meta?.image}
            imageData={orderData.fromAsset.meta?.imageData}
            name={orderData.fromAsset.meta?.name}
            symbol={orderData.fromAsset.meta?.symbol}
            value={formatTokenValue(orderData.fromValue)}
            icon={<MinusIcon className="stroke-text" />}
          />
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
