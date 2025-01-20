/* eslint-disable no-use-before-define */

import type { MarketModeType, MarketOrderDTO } from "./types";

import React from "react";

import { useTranslation } from "@arc/i18n";

import { ReceiveSquare2Icon } from "@/assets/icons/receive-square-2";
import { SendSquare2Icon } from "@/assets/icons/send-square-2";
import { Box } from "@/features/market/components/box";
import { List } from "@/primitives/list";
import { Section } from "@/primitives/section";

import { AssetIcon } from "./components/asset-icon";
import { AssetTypes, MarketMode } from "./types";

interface OrderPageProps {
  fromValue: string;
  order: MarketOrderDTO;
  mode: MarketModeType;
  toValue: string;
  onNftClick: (address: string) => void;
}

export const OrderPage: React.FC<OrderPageProps> = ({ fromValue, mode, order, toValue, onNftClick }) => {
  const { t } = useTranslation("market");

  const fromAssetName =
    order.fromAsset.type === AssetTypes.NFT ? order.fromAsset.meta?.name : order.fromAsset.meta?.symbol;
  const toAssetName = order.toAsset.type === AssetTypes.NFT ? order.toAsset.meta?.name : order.toAsset.meta?.symbol;
  const onFromAssetClick =
    order.fromAsset.type === AssetTypes.NFT ? () => onNftClick(order.fromAsset.meta?.address || "") : undefined;
  const onToAssetClick =
    order.toAsset.type === AssetTypes.NFT ? () => onNftClick(order.toAsset.meta?.address || "") : undefined;

  return (
    <>
      <OrderAssetSection
        isFromAsset={mode === MarketMode.SELL}
        title={mode === MarketMode.BUY ? t("ORDER_CONFIRM.YOU_BUY") : t("ORDER_CONFIRM.YOU_SELL")}
        onClick={onFromAssetClick}
      >
        <Box className="text-title-2 my-0 flex grow items-center gap-3 px-4 py-[13px] font-medium">
          <AssetIcon
            className="h-[46px] w-[46px] rounded-full"
            image={order.fromAsset.meta?.image || order.fromAsset.meta?.imageData}
          />
          <div className="flex grow flex-col gap-1">
            <div className="">{fromAssetName}</div>
            {order.fromAsset.type === "nft" && (
              <div className="text-caption-1 text-text-secondary">{t("ORDER.CLICK_FOR_DETAILS")}</div>
            )}
          </div>
          <div>{fromValue}</div>
        </Box>
      </OrderAssetSection>

      <OrderAssetSection
        isFromAsset={mode === MarketMode.BUY}
        title={mode === MarketMode.BUY ? t("ORDER_CONFIRM.YOU_PAY") : t("ORDER_CONFIRM.YOU_RECEIVE")}
        onClick={onToAssetClick}
      >
        <Box className="text-title-2 my-0 flex grow items-center gap-3 px-4 py-[13px] font-medium">
          <AssetIcon
            className="h-[46px] w-[46px] rounded-full"
            image={order.toAsset.meta?.image || order.toAsset.meta?.imageData}
          />
          <div className="flex grow flex-col gap-1">
            <div className="">{toAssetName}</div>
            {order.toAsset.type === "nft" && (
              <div className="text-caption-1 text-text-secondary">{t("ORDER.CLICK_FOR_DETAILS")}</div>
            )}
          </div>
          <div>{toValue}</div>
        </Box>
      </OrderAssetSection>

      <Section title={t("ORDER_CONFIRM.INFO")}>
        <List className="text-base">
          <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3">
            <div className="grow">{t("ORDER.USERNAME")}</div>
            <div className="font-medium">{order?.userUsername}</div>
          </div>
          <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3">
            <div className="grow">{t("ORDER.TOTAL_TRADES")}</div>
            <div className="font-medium">{order?.userTotalOrders}</div>
          </div>
          <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3">
            <div className="grow">{t("ORDER.COMMISSION")}</div>
            <div className="font-medium">0.02 TON</div>
          </div>
          <div className="flex w-full items-center justify-between px-4 py-3">
            <div className="grow">{t("ORDER.GAS")}</div>
            <div className="font-medium">~ 0.3 TON</div>
          </div>
        </List>
      </Section>
    </>
  );
};

interface OrderAssetSectionProps {
  isFromAsset?: boolean;
  title?: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const OrderAssetSection: React.FC<OrderAssetSectionProps> = ({
  isFromAsset,
  title,
  children,
  className,
  onClick,
}) => (
  <Section
    className={className}
    leftIcon={
      isFromAsset ? (
        <SendSquare2Icon className="stroke-accent fill-icon-fill" />
      ) : (
        <ReceiveSquare2Icon className="stroke-accent fill-icon-fill" />
      )
    }
    title={title}
    onClick={onClick}
  >
    {children}
  </Section>
);
