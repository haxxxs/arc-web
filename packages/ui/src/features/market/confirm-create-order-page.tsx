import type { CreateOrderAssetData } from "./types";

import React from "react";

import { useTranslation } from "@arc/i18n";

import { ReceiveSquare2Icon } from "@/assets/icons/receive-square-2";
import { SendSquare2Icon } from "@/assets/icons/send-square-2";
import { List } from "@/primitives/list";
import { Section } from "@/primitives/section";

import { AssetSection } from "./components/asset-section";

interface ConfirmCreateOrderPageProps {
  firstAsset: CreateOrderAssetData;
  secondAsset: CreateOrderAssetData;
  firstAssetAmount: string;
  secondAssetAmount: string;
  orderExpiredTime: number;
  isHiddenOrder?: boolean;
  onHiddenOrderChange?: (hidden: boolean) => void;
}

export const ConfirmCreateOrderPage: React.FC<ConfirmCreateOrderPageProps> = ({
  firstAsset,
  secondAsset,
  firstAssetAmount,
  secondAssetAmount,
  orderExpiredTime,
  isHiddenOrder = false,
  onHiddenOrderChange,
}) => {
  const { t } = useTranslation("market");

  return (
    <>
      <AssetSection
        amount={firstAssetAmount}
        asset={firstAsset}
        icon={<SendSquare2Icon className="stroke-accent fill-icon-fill" />}
        isValid
        title={t("ORDER_CONFIRM.YOU_SELL")}
      />

      <AssetSection
        amount={secondAssetAmount}
        asset={secondAsset}
        icon={<ReceiveSquare2Icon className="stroke-accent fill-icon-fill" />}
        isValid
        title={t("ORDER_CONFIRM.YOU_RECEIVE")}
      />

      <Section title={t("ORDER_CONFIRM.INFO")}>
        <List className="mb-10">
          <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3 text-base">
            <div className="grow">{t("ORDER_CONFIRM.COMMISSION")}</div>
            <div className="font-medium">0.01 TON</div>
          </div>
          <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3 text-base">
            <div className="grow">{t("ORDER_CONFIRM.GAS")}</div>
            <div className="font-medium">~ 0.14 TON</div>
          </div>
          <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3 text-base">
            <div className="grow">{t("ORDER_CONFIRM.LOCK_TIME")}</div>
            <div className="font-medium">
              {t("ORDER_CONFIRM.MINUTES_SHORT", { minutes: orderExpiredTime / 1000 / 60 })}
            </div>
          </div>
          {onHiddenOrderChange && (
            <div className="flex w-full items-center justify-between px-4 py-3 gap-3">
              <div className="flex flex-col">
                <div className="text-base font-medium">{t("ORDER.MAKE_HIDDEN")}</div>
                <div className="text-sm text-gray-500 mt-1">{t("ORDER.HIDDEN_ORDER_DESCRIPTION")}</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer" htmlFor="hidden-order-checkbox">
                <span className="sr-only">{t("ORDER.MAKE_HIDDEN")}</span>
                <input
                  checked={isHiddenOrder}
                  className="sr-only peer"
                  id="hidden-order-checkbox"
                  type="checkbox"
                  onChange={(e) => onHiddenOrderChange(e.target.checked)}
                />
                <div className="relative w-11 h-6 bg-gray-200 rounded-full dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600" />
              </label>
            </div>
          )}
        </List>
      </Section>
    </>
  );
};
