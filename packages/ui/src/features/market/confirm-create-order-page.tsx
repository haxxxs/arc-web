import type { CreateOrderAssetData, MarketModeType } from "./types";

import React from "react";

import { useTranslation } from "@arc/i18n";

import { ReceiveSquare2Icon } from "@/assets/icons/receive-square-2";
import { SendSquare2Icon } from "@/assets/icons/send-square-2";
import { List } from "@/primitives/list";
import { Section } from "@/primitives/section";

import { AssetSection } from "./components/asset-section";
import { MarketMode } from "./types";

interface ConfirmCreateOrderPageProps {
  orderMode: MarketModeType;
  firstAsset: CreateOrderAssetData;
  secondAsset: CreateOrderAssetData;
  firstAssetAmount: string | undefined;
  secondAssetAmount: string | undefined;
  orderExpiredTime: number;
}

export const ConfirmCreateOrderPage: React.FC<ConfirmCreateOrderPageProps> = ({
  orderMode,
  firstAsset,
  secondAsset,
  firstAssetAmount,
  secondAssetAmount,
  orderExpiredTime,
}) => {
  const { t } = useTranslation("market");

  return (
    <>
      <AssetSection
        amount={firstAssetAmount || ""}
        asset={firstAsset}
        hideBalance
        icon={
          orderMode === MarketMode.SELL ? (
            <SendSquare2Icon className="stroke-accent fill-icon-fill" />
          ) : (
            <ReceiveSquare2Icon className="stroke-accent fill-icon-fill" />
          )
        }
        isValid
        title={orderMode === MarketMode.BUY ? t("ORDER_CONFIRM.YOU_BUY") : t("ORDER_CONFIRM.YOU_GIVE")}
      />

      <AssetSection
        amount={secondAssetAmount || ""}
        asset={secondAsset}
        hideBalance
        icon={
          orderMode === MarketMode.SELL ? (
            <ReceiveSquare2Icon className="stroke-accent fill-icon-fill" />
          ) : (
            <SendSquare2Icon className="stroke-accent fill-icon-fill" />
          )
        }
        isValid
        title={orderMode === MarketMode.BUY ? t("ORDER_CONFIRM.YOU_SELL") : t("ORDER_CONFIRM.YOU_RECEIVE")}
      />

      <Section title={t("ORDER_CONFIRM.INFO")}>
        <List>
          <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3 text-base">
            <div className="grow">{t("ORDER_CONFIRM.COMMISSION")}</div>
            <div className="font-medium">0.01 TON</div>
          </div>
          <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3 text-base">
            <div className="grow">{t("ORDER_CONFIRM.GAS")}</div>
            <div className="font-medium">~ 0.14 TON</div>
          </div>
          <div className="flex w-full items-center justify-between px-4 py-3 text-base">
            <div className="grow">{t("ORDER_CONFIRM.LOCK_TIME")}</div>
            <div className="font-medium">
              {t("ORDER_CONFIRM.MINUTES_SHORT", { minutes: orderExpiredTime / 1000 / 60 })}
            </div>
          </div>
        </List>
      </Section>
    </>
  );
};
