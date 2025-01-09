import React from "react";

import { useTranslation } from "@arc/i18n";

import { ReceiveSquare2Icon } from "@/assets/icons/receive-square-2";
import { SendSquare2Icon } from "@/assets/icons/send-square-2";
import { List } from "@/primitives/list";
import { Section } from "@/primitives/section";
import SelectButton from "@/primitives/select-button";
import { TabGroup } from "@/primitives/tab-group";

import { CreateOrderAsset } from "./components/create-order-asset";
import { CreateOrderNFT } from "./components/create-order-nft";
import { CreateOrderSkeleton } from "./components/create-order-page-skeleton";
import { type CoinDTO, type CoinMetaDTO, type NFTDTO, type NFTMetaDTO, type XOR } from "./types";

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
  fromAmount: string;
  toAmount: string;
  fromAsset?: XOR<CoinDTO, NFTDTO>;
  toAsset?: XOR<CoinDTO, NFTDTO>;
  onSelectTab: (value: string) => void;
  onFromAssetClick: () => void;
  onToAssetClick: () => void;
}

export const CreateOrderPage: React.FC<CreateOrderProps> = ({
  assetsModalComponent,
  toAssetTokenInput,
  fromAssetTokenInput,
  orderMode,
  fromAsset,
  toAsset,
  fromAmount,
  toAmount,
  onSelectTab,
  onFromAssetClick,
  onToAssetClick,
}) => {
  const { t } = useTranslation("market");

  const orderTypes = [
    { label: t("TYPE.BUY"), value: MarketMode.BUY },
    { label: t("TYPE.SELL"), value: MarketMode.SELL },
  ];

  const getAssetSymbol = (meta: CoinMetaDTO | NFTMetaDTO | undefined) => {
    if (!meta) return;
    if ("symbol" in meta) {
      return meta.symbol;
    }
    return undefined;
  };

  if (!fromAsset || !toAsset) {
    return <CreateOrderSkeleton />;
  }

  return (
    <>
      <Section title={t("ORDER.CREATE")}>
        <List className="p-0">
          <div className="flex grow items-center justify-between border-b border-black/5 px-4 py-3 text-base">
            <div>{t("ORDER.WANT_TO")}</div>
            <TabGroup
              className="rounded-lg bg-[#f2f3f5] p-0.5 text-base dark:bg-[#0000001f]"
              items={orderTypes}
              size="xs"
              value={orderMode}
              onSelect={onSelectTab}
            />
          </div>
          <div className="flex grow items-center justify-between border-b border-black/5 px-4 py-3">
            <div>{orderMode === MarketMode.SELL ? t("ORDER.SELL_ASSET") : t("ORDER.BUY_ASSET")}</div>
            <SelectButton className="text-accent" placeholder="Select" onClick={onFromAssetClick}>
              {fromAsset.type === "nft" ? "NFT" : getAssetSymbol(fromAsset?.meta)}
            </SelectButton>
          </div>
          <div className="flex grow items-center justify-between px-4 py-3">
            <div>{orderMode === MarketMode.SELL ? t("ORDER.RECEIVE_ASSET") : t("ORDER.GIVEN_ASSET")}</div>
            <SelectButton className="text-accent" placeholder="Select" onClick={onToAssetClick}>
              {toAsset.type === "nft" ? "NFT" : getAssetSymbol(toAsset?.meta)}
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
        title={orderMode === MarketMode.SELL ? t("ORDER.SELL_AMOUNT") : t("ORDER.PURCHASE_AMOUNT")}
      >
        {fromAsset.type === "nft" && <CreateOrderNFT asset={fromAsset as NFTDTO} />}
        {fromAsset.type !== "nft" && (
          <CreateOrderAsset amount={fromAmount} asset={fromAsset as CoinDTO} assetTokenInput={fromAssetTokenInput} />
        )}
      </Section>
      <Section
        leftIcon={
          orderMode === MarketMode.BUY ? (
            <SendSquare2Icon className="stroke-accent fill-icon-fill" />
          ) : (
            <ReceiveSquare2Icon className="stroke-accent fill-icon-fill" />
          )
        }
        title={orderMode === MarketMode.SELL ? t("ORDER.RECEIVE_AMOUNT") : t("ORDER.GIVEN_AMOUNT")}
      >
        {toAsset.type === "nft" && <CreateOrderNFT asset={toAsset as NFTDTO} />}
        {toAsset.type !== "nft" && (
          <CreateOrderAsset amount={toAmount} asset={toAsset as CoinDTO} assetTokenInput={toAssetTokenInput} />
        )}
      </Section>
      {assetsModalComponent}
    </>
  );
};
