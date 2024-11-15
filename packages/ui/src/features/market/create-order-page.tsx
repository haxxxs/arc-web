import React from "react";

import { ReceiveSquare2Icon } from "@/assets/icons/receive-square-2";
import { SendSquare2Icon } from "@/assets/icons/send-square-2";
import { List } from "@/primitives/list";
import { Section } from "@/primitives/section";
import SelectButton from "@/primitives/select-button";
import { TabGroup } from "@/primitives/tab-group";
import { cn } from "@/utils/cn";

import { AssetIcon } from "./components/asset-icon";
import { CoinDTO } from "./types";

const MarketMode = {
  BUY: "buy",
  SELL: "sell",
} as const;

type MarketModeType = (typeof MarketMode)[keyof typeof MarketMode];

interface CreateOrderProps {
  assetsModalComponent: React.ReactNode;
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
}

export const CreateOrderPage: React.FC<CreateOrderProps> = ({
  assetsModalComponent,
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
}) => {
  return (
    <>
      <Section
        title={translate("MARKET.ORDER.CREATE", { defaultValue: "Create an Order" })}
        className="market-order-form"
      >
        <List className="p-0">
          <div className="flex grow items-center justify-between border-b border-black/5 px-4 py-3 text-base">
            <div>{translate("MARKET.WANT-TO", { defaultValue: "I want to" })}</div>
            <TabGroup
              items={orderTypes}
              value={orderMode}
              size="xs"
              onSelect={onSelectTab}
              className="rounded-lg bg-[#f2f3f5] p-0.5 text-base dark:bg-[#0000001f]"
            />
          </div>
          <div className="flex grow items-center justify-between border-b border-black/5 px-4 py-3">
            <div>{assetLabels[orderMode]["sell-asset"]}</div>
            <SelectButton className="text-accent uppercase" onClick={onFromAssetClick} placeholder="Select">
              {fromAsset?.meta?.name}
            </SelectButton>
          </div>
          <div className="flex grow items-center justify-between px-4 py-3">
            <div>{assetLabels[orderMode]["receive-asset"]}</div>
            <SelectButton className="text-accent uppercase" onClick={onToAssetClick} placeholder="Select">
              {toAsset?.meta?.name}
            </SelectButton>
          </div>
        </List>
      </Section>
      <Section
        title={assetLabels[orderMode]["sell-amount"]}
        leftIcon={
          orderMode === MarketMode.BUY ? (
            <ReceiveSquare2Icon className="stroke-accent" />
          ) : (
            <SendSquare2Icon className="stroke-accent" />
          )
        }
      >
        <List>
          <div className="flex grow items-center gap-3 border-b border-black/5 px-4 py-3">
            <AssetIcon
              image={fromAsset?.meta?.image}
              imageData={fromAsset?.meta?.imageData}
              className="h-12 w-12 rounded-full"
            />
            <div className="grow text-nowrap text-xl">{fromAsset?.meta?.name}</div>
            <div className="text-text-secondary">
              <input
                className={cn(
                  "text-text-secondary w-full border-none bg-transparent p-0 text-right text-xl outline-none",
                  {
                    "text-red-600": orderMode == MarketMode.SELL && Number(fromValue) > Number(fromAsset?.amount || 0),
                  },
                )}
                type="text"
                inputMode="decimal"
                pattern="[0-9.,]"
                value={fromValue}
                placeholder="0"
                onChange={(e) => onFromAssetChange(e.currentTarget.value)}
              />
            </div>
          </div>
          <div className="flex grow items-center justify-between px-4 py-3 text-base">
            <div>{translate("MARKET.YOUR-BALANCE", { defaultValue: "Your Balance" })}</div>
            <div>{fromAsset?.amount || 0}</div>
          </div>
        </List>
      </Section>
      <Section
        title={assetLabels[orderMode]["receive-amount"]}
        leftIcon={
          orderMode === MarketMode.BUY ? (
            <SendSquare2Icon className="stroke-accent" />
          ) : (
            <ReceiveSquare2Icon className="stroke-accent" />
          )
        }
      >
        <List>
          <div className="flex grow items-center gap-3 border-b border-black/5 px-4 py-3">
            <AssetIcon
              image={toAsset?.meta?.image}
              imageData={toAsset?.meta?.imageData}
              className="h-12 w-12 rounded-full"
            />

            <div className="grow text-nowrap">{toAsset?.meta?.name}</div>
            <div className="text-text-secondary">
              <input
                className={cn(
                  "text-text-secondary w-full border-none bg-transparent p-0 text-right text-xl outline-none",
                  {
                    "text-red-600": orderMode === MarketMode.BUY && Number(toValue) > Number(toAsset?.amount || 0),
                  },
                )}
                type="text"
                inputMode="decimal"
                pattern="[0-9.,]"
                value={toValue}
                placeholder="0"
                onChange={(e) => onToAssetChange(e.currentTarget.value)}
              />
            </div>
          </div>
          <div className="flex grow items-center justify-between px-4 py-3 text-base">
            <div>{translate("MARKET.YOUR-BALANCE", { defaultValue: "Your Balance" })}</div>
            <div>{toAsset?.amount || 0}</div>
          </div>
        </List>
      </Section>
      {assetsModalComponent}
    </>
  );
};
