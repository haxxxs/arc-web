import type { CoinDTO, MarketModeType, NFTDTO, XOR } from "./types";

import React from "react";

import { ReceiveSquare2Icon } from "@/assets/icons/receive-square-2";
import { SendSquare2Icon } from "@/assets/icons/send-square-2";
import { Box } from "@/primitives/box";
import { List } from "@/primitives/list";
import { Section } from "@/primitives/section";

import { AssetIcon } from "./components/asset-icon";
import { CreateOrderNFT } from "./components/create-order-nft";
import { MarketMode } from "./types";

interface ConfirmCreateOrderPageProps {
  orderMode: MarketModeType | undefined;
  fromAsset?: XOR<CoinDTO, NFTDTO>;
  toAsset?: XOR<CoinDTO, NFTDTO>;
  fromValue: string | undefined;
  toValue: string | undefined;
  orderExpiredTime: number;
  textContents: {
    primaryTitle: string;
    secondaryTitle: string;
  };
  translate: (key: string, options?: Record<string, unknown>) => string;
  formatTokenValue: (value: number | bigint | undefined) => string;
}

export const ConfirmCreateOrderPage: React.FC<ConfirmCreateOrderPageProps> = ({
  orderMode,
  fromAsset,
  toAsset,
  fromValue,
  toValue,
  orderExpiredTime,
  textContents,
  translate,
  formatTokenValue,
}) => (
  <>
    <Section
      leftIcon={
        orderMode === MarketMode.SELL ? (
          <SendSquare2Icon className="stroke-accent fill-icon-fill" />
        ) : (
          <ReceiveSquare2Icon className="stroke-accent fill-icon-fill" />
        )
      }
      title={textContents.primaryTitle}
    >
      <Box className="my-0 py-3 pl-5 pr-4">
        {fromAsset?.type === "nft" && <CreateOrderNFT asset={fromAsset as NFTDTO} />}
        {fromAsset?.type !== "nft" && (
          <div className="flex w-full items-center gap-3">
            {fromAsset && (
              <AssetIcon
                className="h-[46px] w-[46px] rounded-full"
                image={fromAsset.meta?.image}
                imageData={fromAsset.meta?.imageData}
              />
            )}
            <div className="text-title-2 grow text-nowrap">{fromAsset?.meta?.symbol}</div>
            <div>{formatTokenValue(Number(fromValue))}</div>
          </div>
        )}
      </Box>
    </Section>
    <Section
      className="market-order-asset"
      leftIcon={
        orderMode === MarketMode.SELL ? (
          <ReceiveSquare2Icon className="stroke-accent fill-icon-fill" />
        ) : (
          <SendSquare2Icon className="stroke-accent fill-icon-fill" />
        )
      }
      title={textContents.secondaryTitle}
    >
      <Box className="my-0 py-3 pl-5 pr-4">
        {toAsset?.type === "nft" && <CreateOrderNFT asset={toAsset as NFTDTO} />}
        {toAsset?.type !== "nft" && (
          <div className="flex w-full items-center gap-3">
            <AssetIcon
              className="h-[46px] w-[46px] rounded-full"
              image={toAsset?.meta?.image}
              imageData={toAsset?.meta?.imageData}
            />
            <div className="text-title-2 grow text-nowrap">{toAsset?.meta?.symbol}</div>
            <div>{formatTokenValue(Number(toValue))}</div>
          </div>
        )}
      </Box>
    </Section>
    <Section title={translate("MARKET.ORDER_CONFIRM.INFO")}>
      <List>
        <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3 text-base">
          <div className="grow">{translate("MARKET.ORDER_CONFIRM.COMMISSION")}</div>
          <div className="font-medium">0.01 TON</div>
        </div>
        <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3 text-base">
          <div className="grow">{translate("MARKET.ORDER_CONFIRM.GAS")}</div>
          <div className="font-medium">~ 0.14 TON</div>
        </div>
        <div className="flex w-full items-center justify-between px-4 py-3 text-base">
          <div className="grow">{translate("MARKET.ORDER_CONFIRM.LOCK_TIME")}</div>
          <div className="font-medium">
            {translate("MARKET.ORDER_CONFIRM.MINUTES_SHORT", { minutes: orderExpiredTime / 1000 / 60 })}
          </div>
        </div>
      </List>
    </Section>
  </>
);
