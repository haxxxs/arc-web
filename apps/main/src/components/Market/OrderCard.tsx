import React, { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";

import { useHapticFeedback } from "@telegram-apps/sdk-react";

import { Box } from "@arc/ui/box";
import { CloseCircleIcon } from "@arc/ui/icons/close-circle";
import { CopyIcon } from "@arc/ui/icons/copy";
import { LoaderIcon } from "@arc/ui/icons/loader";
import { TickCircleIcon } from "@arc/ui/icons/tick-circle";

import { MarketOrderDTO, OrderStatus } from "@/api/market/useOrders";

interface OrderCardProps {
  order: MarketOrderDTO;
  disabled?: boolean;
  onCancel: (uuid: string) => void;
}

type OrderDataType = MarketOrderDTO & {
  date: string;
  time: string;
  isActive: boolean;
  isDone: boolean;
  isCanceled: boolean;
  isExecuting: boolean;
  isExpired: boolean;
};

const ORDER_EXPIRED_TIME = 10 * 60000;

const StatusLabel: React.FC<{ label: string; icon: React.ReactNode }> = ({ label, icon }) => {
  return (
    <div className="text-text-secondary flex items-center gap-0.5 rounded-lg bg-black/5 px-2 pb-0.5 pt-1 dark:bg-white/5">
      <div>{label}</div>
      {icon}
    </div>
  );
};

export const OrderCard: React.FC<OrderCardProps> = ({ order, disabled, onCancel }) => {
  const haptic = useHapticFeedback();
  const timer = useRef<NodeJS.Timeout | null>(null);
  const [time, setTime] = useState<number>(0);
  const [timerData, setTimerData] = useState<string[]>([]);

  const handleCopyAddress = () => {
    if (order) {
      haptic.impactOccurred("light");
      const promise = navigator.clipboard.writeText(order.uuid);
      toast.promise(promise, {
        loading: "Copying...",
        success: "Successfully copied!",
        error: "Failed to copy",
      });
    }
  };

  const orderData = useMemo<OrderDataType | undefined>(() => {
    if (order) {
      const { createdAt } = order;
      const createdAtDate = new Date(createdAt);
      return {
        ...order,
        fromAsset: order.isOwner ? order.fromAsset : order.toAsset,
        toAsset: order.isOwner ? order.toAsset : order.fromAsset,
        fromValue: order.isOwner ? order.fromValue : order.toValue,
        toValue: order.isOwner ? order.toValue : order.fromValue,
        date: createdAtDate.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" }),
        time: createdAtDate.toLocaleTimeString("en-EN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }),
        isActive: order?.status === OrderStatus.ACTIVE,
        isDone: order?.status === OrderStatus.FINISHED,
        isExecuting: [OrderStatus.EXECUTING, OrderStatus.CANCELING].includes(order?.status),
        isCanceled: order?.status === OrderStatus.CANCELED,
        isExpired: order?.status === OrderStatus.EXPIRED,
      };
    }
    return undefined;
  }, [order]);

  useEffect(() => {
    if (orderData) {
      const timeDelta = Date.now() - new Date(orderData.createdAt).valueOf();
      const remainingTime = Math.floor((ORDER_EXPIRED_TIME - timeDelta) / 1000);
      if (remainingTime > 0) {
        setTime(remainingTime);
      }
    }
  }, [orderData]);

  useEffect(() => {
    if (time > 0) {
      timer.current = setTimeout(() => {
        setTime((t) => t - 1);
      }, 1000);
    } else if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [time]);

  useEffect(() => {
    const minutes: number | string = Math.floor(time / 60);
    let seconds: number | string = time % 60;
    if (seconds < 10) seconds = `0${seconds}`;
    setTimerData([minutes.toString(), seconds.toString()]);
  }, [time]);

  if (!orderData) {
    return null;
  }

  return (
    <Box className="mb-1 mt-2 py-4">
      <div className="mb-3 flex w-full justify-between border-b border-black/5 p-3 pt-0">
        <div className="flex grow items-center justify-between">
          <div className="text-text-secondary flex items-center justify-start gap-1 text-base">
            <div>Order</div>
            <div className="text-text w-auto text-nowrap">{`#${order.uuid.split("-")[0]}`}</div>
            <div onClick={handleCopyAddress} role="presentation">
              <CopyIcon bold className="stroke-accent ml-1 h-4 w-4 fill-none" />
            </div>
          </div>
          <div>
            {orderData.isDone && <StatusLabel label="Done" icon={<TickCircleIcon />} />}
            {orderData.isCanceled && <StatusLabel label="Canceled" icon={<CloseCircleIcon />} />}
            {(orderData.isActive || orderData.status === OrderStatus.CREATED) && time <= 0 && (
              <button
                className="bg-accent w-20 rounded-2xl px-3 py-0.5 text-white disabled:opacity-50"
                onClick={() => onCancel(orderData.uuid)}
                disabled={disabled}
              >
                Cancel
              </button>
            )}
            {(orderData.isActive || orderData.status === OrderStatus.CREATED) && time > 0 && (
              <div className="bg-accent w-20 rounded-2xl px-3 py-0.5 text-center text-white">
                {`${timerData[0]}:${timerData[1]}`}
              </div>
            )}
            {orderData.isExecuting && (
              <StatusLabel
                label={(orderData.status === OrderStatus.EXECUTING && "Executing") || "Canceling"}
                icon={<LoaderIcon className="animate-spin" />}
              />
            )}
            {orderData.isExpired && <StatusLabel label="Expired" icon={<CloseCircleIcon />} />}
          </div>
        </div>
      </div>
      <div className="mb-3 flex w-full justify-between border-b border-black/5 p-3 pt-0">
        <div className="text-title-2 flex grow flex-col gap-2 font-medium">
          <div className="flex items-center gap-2">
            <img
              src={
                orderData.toAsset?.meta?.image ||
                (orderData.toAsset?.meta?.imageData && `data:image/png;base64, ${orderData.toAsset?.meta?.imageData}`)
              }
              alt=""
              className="h-8 w-8 rounded-2xl"
            />
            <div className="asset-value grow">
              + {orderData.toValue.toLocaleString("fr-FR")}
              <span className="asset-symbol text-text-secondary pl-2 text-xs font-normal">
                {orderData.toAsset.meta?.symbol}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <img
              src={
                orderData.fromAsset?.meta?.image ||
                (orderData.fromAsset?.meta?.imageData &&
                  `data:image/png;base64, ${orderData.fromAsset?.meta?.imageData}`)
              }
              alt=""
              className="h-8 w-8 rounded-2xl"
            />
            <div className="asset-value grow">
              - {orderData.fromValue.toLocaleString("fr-FR")}
              <span className="asset-symbol text-text-secondary pl-2 text-xs font-normal">
                {orderData.fromAsset.meta?.symbol}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="mb-3 flex w-full justify-between border-b border-black/5 p-3 pt-0 last:mb-0 last:border-b-0 last:pb-0">
        <div className="flex w-full flex-col gap-1 text-base">
          <div className="flex justify-start">
            <div className="text-text-secondary w-2/5">Type</div>
            <div className="grow capitalize">{orderData?.type}</div>
          </div>
          <div className="flex justify-start">
            <div className="text-text-secondary w-2/5">Date</div>
            <div>{orderData?.date}</div>
          </div>
          {orderData && !orderData.isActive && (
            <div className="flex justify-start">
              <div className="text-text-secondary w-2/5">Time</div>
              <div>{orderData?.time}</div>
            </div>
          )}
        </div>
      </div>
      {time > 0 && (
        <div className="flex w-full justify-between px-3 pb-0">
          <div className="flex w-full justify-start">
            <div className="w-2/5">Unlock</div>
            <div>{`${timerData[0]} m ${timerData[1]} s`}</div>
          </div>
        </div>
      )}
    </Box>
  );
};
