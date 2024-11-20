import React from "react";

import { ReceiveSquare2Icon } from "@/assets/icons/receive-square-2";
import { SendSquare2Icon } from "@/assets/icons/send-square-2";
import { List } from "@/primitives/list";
import { Section } from "@/primitives/section";
import SelectButton from "@/primitives/select-button";
import { TabGroup } from "@/primitives/tab-group";
import { cn } from "@/utils/cn";

import { AssetIcon } from "./components/asset-icon";
import { CreateOrderSkeleton } from "./components/create-order-page-skeleton";
import { type CoinDTO } from "./types";

const MarketMode = {
  BUY: "buy",
  SELL: "sell",
} as const;

type MarketModeType = (typeof MarketMode)[keyof typeof MarketMode];

interface CreateOrderProps {
  assetsModalComponent: React.ReactNode;
  toAssetTokenInput: React.ReactNode;
  fromAssetTokenInput: React.ReactNode;
  orderMode: MarketModeType;
  orderTypes: { label: string; value: MarketModeType }[];
  assetLabels: any;
  fromAsset?: CoinDTO;
  toAsset?: CoinDTO;
  fromValue: string;
  toValue: string;
  onSelectTab: (value: string) => void;
  onFromAssetClick: () => void;
  onToAssetClick: () => void;
  onFromAssetChange: (value: string) => void;
  onToAssetChange: (value: string) => void;
  translate: (key: string, options?: any) => string;
  formatTokenValue: (value: number | bigint | undefined) => string;
}

export const CreateOrderPage: React.FC<CreateOrderProps> = ({
  assetsModalComponent,
  toAssetTokenInput,
  fromAssetTokenInput,
  orderMode,
  orderTypes,
  assetLabels,
  fromAsset,
  toAsset,
  fromValue,
  toValue,
  onSelectTab,
  onFromAssetClick,
  onToAssetClick,
  onFromAssetChange,
  onToAssetChange,
  translate,
  formatTokenValue,
}) => {
  if (!fromAsset || !toAsset) {
    return <CreateOrderSkeleton />;
  }

  return (
    <>
      <Section title={translate("MARKET.ORDER.CREATE", { defaultValue: "Create an Order" })}>
        <List className="p-0">
          <div className="flex grow items-center justify-between border-b border-black/5 px-4 py-3 text-base">
            <div>{translate("MARKET.WANT-TO", { defaultValue: "I want to" })}</div>
            <TabGroup
              className="rounded-lg bg-[#f2f3f5] p-0.5 text-base dark:bg-[#0000001f]"
              items={orderTypes}
              size="xs"
              value={orderMode}
              onSelect={onSelectTab}
            />
          </div>
          <div className="flex grow items-center justify-between border-b border-black/5 px-4 py-3">
            <div>{assetLabels[orderMode]["sell-asset"]}</div>
            <SelectButton className="text-accent" placeholder="Select" onClick={onFromAssetClick}>
              {fromAsset?.meta?.symbol}
            </SelectButton>
          </div>
          <div className="flex grow items-center justify-between px-4 py-3">
            <div>{assetLabels[orderMode]["receive-asset"]}</div>
            <SelectButton className="text-accent" placeholder="Select" onClick={onToAssetClick}>
              {toAsset?.meta?.symbol}
            </SelectButton>
          </div>
        </List>
      </Section>
      <Section
        leftIcon={
          orderMode === MarketMode.BUY ? (
            <ReceiveSquare2Icon className="stroke-accent fill-icon-fill" />
          ) : (
            <SendSquare2Icon className="stroke-accent fill-icon-fill" />
          )
        }
        title={assetLabels[orderMode]["sell-amount"]}
      >
        <List>
          <div className="flex grow items-center gap-3 border-b border-black/5 px-4 py-3">
            <AssetIcon
              className="h-12 w-12 rounded-full"
              image={fromAsset?.meta?.image}
              imageData={fromAsset?.meta?.imageData}
            />
            <div className="text-title-2 grow text-nowrap">{fromAsset?.meta?.symbol}</div>
            <div className="text-text-secondary">{fromAssetTokenInput}</div>
          </div>
          <div className="flex grow items-center justify-between px-4 py-3 text-base">
            <div>{translate("MARKET.YOUR-BALANCE", { defaultValue: "Your Balance" })}</div>
            <div>{(fromAsset?.amount && formatTokenValue(fromAsset?.amount)) || 0}</div>
          </div>
        </List>
      </Section>
      <Section
        leftIcon={
          orderMode === MarketMode.BUY ? (
            <SendSquare2Icon className="stroke-accent fill-icon-fill" />
          ) : (
            <ReceiveSquare2Icon className="stroke-accent fill-icon-fill" />
          )
        }
        title={assetLabels[orderMode]["receive-amount"]}
      >
        <List>
          <div className="flex grow items-center gap-3 border-b border-black/5 px-4 py-3">
            <AssetIcon
              className="h-12 w-12 rounded-full"
              image={toAsset?.meta?.image}
              imageData={toAsset?.meta?.imageData}
            />

            <div className="text-title-2 grow text-nowrap">{toAsset?.meta?.symbol}</div>
            <div className="text-text-secondary">{toAssetTokenInput}</div>
          </div>
          <div className="flex grow items-center justify-between px-4 py-3 text-base">
            <div>{translate("MARKET.YOUR-BALANCE", { defaultValue: "Your Balance" })}</div>
            <div>{(toAsset?.amount && formatTokenValue(toAsset?.amount)) || 0}</div>
          </div>
        </List>
      </Section>
      {assetsModalComponent}
    </>
  );
};
