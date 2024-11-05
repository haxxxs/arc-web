import React, { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@arc/ui/cn";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";
import { useHapticFeedback } from "@telegram-apps/sdk-react";
import toast from "react-hot-toast";
import { CopyIcon } from "@arc/ui/icons/copy";
import { CloseCircleIcon } from "@arc/ui/icons/close-circle";
import { TickCircleIcon } from "@arc/ui/icons/tick-circle";
import { LoaderIcon } from "@arc/ui/icons/loader";
import { MarketOrderDTO, OrderStatus } from "@/api/market/useOrders";

interface OrderCardProps {
  order: any;
  isActive?: boolean;
  disabled?: boolean;
  onCancel: (uuid: string) => void;
};

export type OrderDataType = MarketOrderDTO & {
  date: string;
  time: string;
  isActive: boolean;
  isDone: boolean;
  isCanceled: boolean;
  isExecuting: boolean;
  isExpired: boolean;
};

const ORDER_EXPIRED_TIME = 10 * 60000;

export const OrderCard: React.FC<OrderCardProps> = ({
  order,
  isActive = false,
  disabled,
  onCancel,
}) => {
  const haptic = useHapticFeedback();
  const timer = useRef<NodeJS.Timeout | null>(null);
  const [time, setTime] = useState<number>(0);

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
      const createdAtDate = new Date(createdAt)
      return {
        ...order,
        fromAsset: order.isOwner ? order.fromAsset : order.toAsset,
        toAsset: order.isOwner ? order.toAsset : order.fromAsset,
        fromValue: order.isOwner ? order.fromValue : order.toValue,
        toValue: order.isOwner ? order.toValue : order.fromValue,
        date: createdAtDate.toLocaleDateString("en-GB", {day: "2-digit", month: "long", year: "numeric"}),
        time: createdAtDate.toLocaleTimeString("en-EN", {hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false}),
        isActive: order?.status === OrderStatus.ACTIVE,
        isDone: order?.status === OrderStatus.FINISHED,
        isExecuting: [OrderStatus.EXECUTING, OrderStatus.CANCELING].includes(order?.status),
        isCanceled: order?.status === OrderStatus.CANCELED,
        isExpired: order?.status === OrderStatus.EXPIRED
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
      timer.current = null
    }

    return () => {
      if (timer.current)
        clearTimeout(timer.current);
    };
  }, [time]);

  const getFormatedTimer = () => {
    const lockedTime = Date.now() + time * 1000
    const formatedTime = new Date(lockedTime).toLocaleTimeString("en", {minute: "numeric", second: "2-digit"});
    return formatedTime.replace(/^0/g, "")
  };

  const getUnlockTime = () => {
    const lockedTime = Date.now() + time * 1000
    const unlockTime = new Date(lockedTime).toLocaleTimeString("en", {minute: "numeric", second: "2-digit"});
    return unlockTime.replace(/^0/g, "").replace(":", " m ") + " s"
  }

  if (!orderData) {
    return null
  }

  return (
    <List>
      <ListItem>
        <div className="flex items-center justify-between grow">
          <div className="flex items-center justify-start gap-2 text-text-secondary">
            <div>Order</div>
            <div className="order-id">{`#${order.uuid}`}</div>
            <div onClick={handleCopyAddress} role="presentation">
              <CopyIcon bold className="stroke-text-secondary ml-1 h-4 w-4 fill-none" />
            </div>
          </div>
          <div>
            {orderData.isDone && (
              <div className="flex text-text-secondary py-1 px-2 rounded-lg bg-black/5 dark:bg-white/5">
                <div>Done</div>
                <TickCircleIcon />
              </div>
            )}
            {orderData.isCanceled && (
              <div className="flex text-text-secondary py-1 px-2 rounded-lg bg-black/5 dark:bg-white/5">
                <div>Canceled</div>
                <CloseCircleIcon />
              </div>
            )}
            {(orderData.isActive || orderData.status === OrderStatus.CREATED) && (
              <button
                className="small-button rounded-button primary-button timer-button"
                onClick={() => onCancel(orderData.uuid)}
                disabled={disabled || time > 0}
              >
                {(time > 0 && getFormatedTimer()) || "Cancel"}
              </button>
            )}
            {orderData.isExecuting && (
              <div className="flex text-text-secondary py-1 px-2 rounded-lg bg-black/5 dark:bg-white/5">
                <div>
                  {(orderData.status === OrderStatus.EXECUTING && "Executing") || "Canceling"}
                </div>
                <LoaderIcon className="animate-spin" />
              </div>
            )}
            {orderData.isExpired && (
              <div className="flex text-text-secondary py-1 px-2 rounded-lg bg-black/5 dark:bg-white/5">
                <div>Expired</div>
                <CloseCircleIcon />
              </div>
            )}
          </div>
        </div>
      </ListItem>
      <ListItem>
        <div className="flex flex-col grow">
          <div className="flex">
            <img
              src={orderData.toAsset?.meta?.image || (orderData.toAsset?.meta?.imageData && `data:image/png;base64, ${orderData.toAsset?.meta?.imageData}`)}
              alt=""
              className="w-8 h-8 rounded-2xl"
            />
            <div className="grow asset-value">
              + {orderData.toValue}
              <span className="asset-symbol">{orderData.toAsset.meta?.symbol}</span>
            </div>
          </div>
          <div className="flex">
            <img
              src={orderData.fromAsset?.meta?.image || (orderData.fromAsset?.meta?.imageData && `data:image/png;base64, ${orderData.fromAsset?.meta?.imageData}`)}
              alt=""
              className="w-8 h-8 rounded-2xl"
            />
            <div className="grow asset-value">
              - {orderData.fromValue}
              <span className="asset-symbol">{orderData.fromAsset.meta?.symbol}</span>
            </div>
          </div>
        </div>
      </ListItem>
      <ListItem>
        <div className="flex flex-col w-full">
          <div className="flex justify-start">
            <div className="w-2/5">Type</div>
            <div className="grow capitalize">{orderData?.type}</div>
          </div>
          <div className="flex justify-start">
            <div className="w-2/5">Date</div>
            <div>{orderData?.date}</div>
          </div>
          {orderData && !orderData.isActive && (
            <div className="flex justify-start">
              <div className="w-2/5">Time</div>
              <div>{orderData?.time}</div>
            </div>
          )}
        </div>
      </ListItem>
      {time > 0 && (
        <ListItem>
          <div className="flex justify-start w-full">
            <div className="w-2/5">Unlock</div>
            <div>{getUnlockTime()}</div>
          </div>
        </ListItem>
      )}
    </List>
  )
}