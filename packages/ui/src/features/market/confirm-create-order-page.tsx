import type { MarketModeType } from "./types";

import React from "react";

import { ReceiveSquare2Icon } from "@/assets/icons/receive-square-2";
import { SendSquare2Icon } from "@/assets/icons/send-square-2";
import { Box } from "@/primitives/box";
import { List } from "@/primitives/list";
import { Section } from "@/primitives/section";

import { AssetIcon } from "./components/asset-icon";
import { CoinDTO, MarketMode } from "./types";

interface ConfirmCreateOrderPageProps {
  orderMode: MarketModeType | undefined;
  fromAsset: CoinDTO | undefined;
  toAsset: CoinDTO | undefined;
  fromValue: string | undefined;
  toValue: string | undefined;
  orderExpiredTime: number;
  pincodeModalComponent: React.ReactNode;
  textContents: {
    primaryTitle: string;
    secondaryTitle: string;
  };
  translate: (key: string, options?: any) => string;
}

export const ConfirmCreateOrderPage: React.FC<ConfirmCreateOrderPageProps> = ({
  orderMode,
  fromAsset,
  toAsset,
  fromValue,
  toValue,
  orderExpiredTime,
  textContents,
  pincodeModalComponent,
  translate,
}) => {
  return (
    <>
      <Section
        title={textContents.primaryTitle}
        className="market-order-asset"
        leftIcon={
          orderMode === MarketMode.SELL ? (
            <SendSquare2Icon className="stroke-accent" />
          ) : (
            <ReceiveSquare2Icon className="stroke-accent" />
          )
        }
      >
        <Box className="py-3 pl-5 pr-4">
          <div className="flex w-full items-center gap-3">
            {fromAsset && (
              <AssetIcon
                image={fromAsset.meta?.image}
                imageData={fromAsset.meta?.imageData}
                className="h-12 w-12 rounded-full"
              />
            )}
            <div className="grow">{fromAsset?.meta?.name}</div>
            <div>{fromValue}</div>
          </div>
        </Box>
      </Section>
      <Section
        title={textContents.secondaryTitle}
        className="market-order-asset"
        leftIcon={
          orderMode === MarketMode.SELL ? (
            <ReceiveSquare2Icon className="stroke-accent" />
          ) : (
            <SendSquare2Icon className="stroke-accent" />
          )
        }
      >
        <Box className="py-3 pl-5 pr-4">
          <div className="flex w-full items-center gap-3">
            <AssetIcon
              image={toAsset?.meta?.image}
              imageData={toAsset?.meta?.imageData}
              className="h-12 w-12 rounded-full"
            />
            <div className="grow">{toAsset?.meta?.name}</div>
            <div>{toValue}</div>
          </div>
        </Box>
      </Section>
      <Section title={translate("MARKET.ORDER_CONFIRM.INFO")}>
        <List>
          <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3">
            <div className="grow">{translate("MARKET.ORDER_CONFIRM.COMMISSION")}</div>
            <div>0.01 TON</div>
          </div>
          <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3">
            <div className="grow">{translate("MARKET.ORDER_CONFIRM.GAS")}</div>
            <div>~ 0.14 TON</div>
          </div>
          <div className="flex w-full items-center justify-between px-4 py-3">
            <div className="grow">{translate("MARKET.ORDER_CONFIRM.LOCK_TIME")}</div>
            <div>{translate("MARKET.ORDER_CONFIRM.MINUTES_SHORT", { minutes: orderExpiredTime / 1000 / 60 })}</div>
          </div>
        </List>
      </Section>
      {pincodeModalComponent}
    </>
  );
};
