/* eslint-disable no-use-before-define */

import type { MouseEventHandler } from "react";
import type { MyOrder } from "../types";

import React, { useMemo } from "react";

import { useTranslation } from "@arc/i18n";

import { MinusIcon } from "@/assets/icons/minus";
import { PlusIcon } from "@/assets/icons/plus";
import { Box } from "@/features/market/components/box";
import { useOrderCancelCountdown } from "@/hooks/useOrderCancelCountdown";
import { Image } from "@/primitives/image";

import { OrderStatus } from "../types";
import { StatusLabel } from "./order-status-label";
import { CopyIcon } from "@/assets/icons/copy";

interface OrderCardProps {
  order: MyOrder;
  onCancel: (uuid: string) => void;
  onUUIDCopy: (uuid: string) => void;
  onShare?: (uuid: string) => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({ order, onCancel, onUUIDCopy, onShare }) => {
  const { t } = useTranslation("market");
  const { time, timerData } = useOrderCancelCountdown(order.remainingTime);

  const onOrderCancel: MouseEventHandler<HTMLButtonElement> = (e) => {
    e.stopPropagation();
    onCancel(order.uuid);
  };

  const onOrderShare: MouseEventHandler<HTMLDivElement> = (e) => {
    e.stopPropagation();
    onShare?.(order.uuid);
  };

  const partialUUID = useMemo(
    () => (order.uuid.includes("-") ? order.uuid.split("-")[0] : order.uuid.slice(0, 8)),
    [order.uuid],
  );

  return (
    <Box className="my-3 py-3">
      <div className="mb-3 flex w-full justify-between border-b border-black/5 p-3 pt-0 dark:border-white/5">
        <div className="flex grow items-center justify-between">
          <div className="text-text-secondary flex items-center justify-start gap-1 text-base">
            <div>{t("ORDER.TITLE")}</div>
            <div className="text-text w-auto text-nowrap">{`#${partialUUID}`}</div>
            {/* <div role="presentation" onClick={() => onUUIDCopy(order.uuid)}>
              <CopyIcon bold className="stroke-accent ml-1 h-4 w-4 fill-none" />
            </div> */}
            {onShare && (
              <div role="presentation" onClick={onOrderShare}>
                <CopyIcon bold className="stroke-accent ml-1 h-4 w-4 fill-none" />
              </div>
            )}
          </div>
          <div>
            <StatusLabel isLocked={time > 0} order={order} timerData={timerData} onCancel={onOrderCancel} />
          </div>
        </div>
      </div>
      <div className="mb-3 flex w-full justify-between border-b border-black/5 p-3 pt-0 dark:border-white/5">
        <div className="text-title-2 flex grow flex-col gap-2 font-medium">
          <OrderAsset
            icon={<PlusIcon className="stroke-text" />}
            image={order.toAsset.meta?.image}
            imageData={order.toAsset.meta?.imageData}
            name={order.toAsset.meta?.name}
            symbol={order.toAsset.type === "nft" ? order.toAsset.meta?.name : order.toAsset.meta?.symbol}
            value={order.formatedToValue}
          />

          <OrderAsset
            icon={<MinusIcon className="fill-text stroke-text h-3 w-3" />}
            image={order.fromAsset.meta?.image}
            imageData={order.fromAsset.meta?.imageData}
            name={order.fromAsset.meta?.name}
            symbol={order.fromAsset.type === "nft" ? order.fromAsset.meta?.name : order.fromAsset.meta?.symbol}
            value={order.formatedFromValue}
          />
        </div>
      </div>

      <div className="mb-3 flex w-full justify-between border-b border-black/5 p-3 pt-0 last:mb-0 last:border-b-0 last:pb-0 dark:border-white/5">
        <div className="flex w-full flex-col gap-1 text-base">
          <OrderInfo
            label={t("ORDER.TYPE")}
            value={<span className="capitalize">{t(`MAIN.${order.type.toUpperCase()}`)}</span>}
          />
          <OrderInfo label={t("ORDER.DATE")} value={order.date} />
          {order.status !== OrderStatus.ACTIVE && <OrderInfo label={t("ORDER.TIME")} value={order.time} />}
        </div>
      </div>

      {time > 0 && (
        <div className="px-3 pb-0 text-base">
          <OrderInfo label={t("ORDER.UNLOCK")} value={`${timerData[0]} m ${timerData[1]} s`} />
        </div>
      )}
    </Box>
  );
};

interface OrderAssetProps {
  image?: string;
  imageData?: string;
  name?: string;
  symbol?: string;
  value: string;
  icon?: React.ReactNode;
}

export const OrderAsset: React.FC<OrderAssetProps> = ({ image, imageData, name, symbol, value, icon }) => (
  <div className="flex items-center gap-2">
    <Image alt={name || ""} className="h-8 w-8 rounded-2xl" src={image || imageData || ""} />

    <div className="flex grow items-end gap-1">
      <div className="flex items-center gap-1">
        {icon}
        {value}
      </div>
      <div className="text-text-secondary text-caption-3 mb-[1px]">{symbol}</div>
    </div>
  </div>
);

export const OrderInfo: React.FC<{ label: string; value: string | React.ReactNode }> = ({ label, value }) => (
  <div className="flex w-full justify-start">
    <div className="text-text-secondary w-1/5">{label}</div>
    <div className="w-4/5">{value}</div>
  </div>
);
