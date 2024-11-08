import React from "react";

import { CloseCircleIcon } from "@arc/ui/assets/icons/close-circle";
import { LoaderIcon } from "@arc/ui/assets/icons/loader";
import { TickCircleIcon } from "@arc/ui/assets/icons/tick-circle";

import { OrderStatus, OrderStatusType } from "@/api/market/useOrders";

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

export const StatusLabel: React.FC<{ status: OrderStatusType }> = ({ status }) => {
  const config = statusConfig[status];

  if (!config) return null;

  return (
    <div className="text-text-secondary flex items-center gap-0.5 rounded-lg bg-black/5 px-2 pb-0.5 pt-1 text-base dark:bg-white/5">
      <div>{config.label}</div>
      {config.icon}
    </div>
  );
};
