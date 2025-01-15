import type { MouseEventHandler } from "react";
import type { MyOrder, OrderStatusType } from "../types";

import React from "react";

import { useTranslation } from "@arc/i18n";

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
    label: "DONE",
    icon: <TickCircleIcon className="stroke-text-secondary" />,
  },
  [OrderStatus.CANCELED]: {
    label: "CANCELLED",
    icon: <CloseCircleIcon className="stroke-text-secondary" />,
  },
  [OrderStatus.EXPIRED]: {
    label: "EXPIRED",
    icon: <CloseCircleIcon className="stroke-text-secondary" />,
  },
  [OrderStatus.EXECUTING]: {
    label: "EXECUTING",
    icon: <LoaderIcon className="stroke-accent animate-spin" />,
  },
  [OrderStatus.CANCELING]: {
    label: "CANCELING",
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

export const StatusLabel: React.FC<StatusLabelProps> = ({ order, onCancel, isLocked, timerData }) => {
  const { t } = useTranslation("market");

  const renderStatusBadge = () => {
    const info = statusInfo[order.status];
    if (!info) return null;

    return (
      <div className="text-text-secondary flex items-center gap-0.5 rounded-lg bg-black/5 px-2 py-1 text-base dark:bg-white/5">
        <div>{t(`ORDER.STATUS.${info.label}`)}</div>
        {info.icon}
      </div>
    );
  };

  const renderAction = () => {
    if (order.status === OrderStatus.ACTIVE || order.status === OrderStatus.CREATED) {
      if (!isLocked) {
        return (
          <button
            className="bg-accent min-w-20 rounded-2xl px-3 py-0.5 text-white disabled:opacity-50"
            type="button"
            onClick={onCancel}
          >
            {t("ORDER.CANCEL")}
          </button>
        );
      } else {
        return (
          <div className="bg-accent min-w-20 rounded-2xl px-3 py-0.5 text-center text-white">
            {`${timerData[0]}:${String(timerData[1]).padStart(2, "0")}`}
          </div>
        );
      }
    }

    return null;
  };

  return (
    <>
      {renderStatusBadge()}
      {renderAction()}
    </>
  );
};
