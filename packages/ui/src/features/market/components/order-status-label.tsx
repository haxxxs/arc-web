import type { MouseEventHandler } from "react";
import type { MyOrder, OrderStatusType } from "../types";

import React from "react";

import { CloseCircleIcon } from "@/assets/icons/close-circle";
import { LoaderIcon } from "@/assets/icons/loader";
import { TickCircleIcon } from "@/assets/icons/tick-circle";

import { OrderStatus } from "../types";

interface StatusInfo {
  label: string;
  icon: React.ReactNode;
}

const statusInfo: Record<OrderStatusType, StatusInfo | undefined> = {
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

interface StatusLabelProps {
  order: MyOrder;
  onCancel: MouseEventHandler<HTMLButtonElement>;
  isLocked: boolean;
  timerData: string[];
}

export const StatusLabel: React.FC<StatusLabelProps> = ({ order, onCancel, isLocked, timerData }) => (
  <>
    {!!statusInfo[order.status] && (
      <div className="text-text-secondary flex items-center gap-0.5 rounded-lg bg-black/5 px-2 pb-0.5 pt-1 text-base dark:bg-white/5">
        <div>{statusInfo[order.status]?.label}</div>
        {statusInfo[order.status]?.icon}
      </div>
    )}
    {order.status === OrderStatus.ACTIVE || order.status === OrderStatus.CREATED
      ? (!isLocked && (
          <button
            className="bg-accent w-20 rounded-2xl px-3 py-0.5 text-white disabled:opacity-50"
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>
        )) || (
          <div className="bg-accent w-20 rounded-2xl px-3 py-0.5 text-center text-white">
            {`${timerData[0]}:${String(timerData[1]).padStart(2, "0")}`}
          </div>
        )
      : null}
  </>
);
