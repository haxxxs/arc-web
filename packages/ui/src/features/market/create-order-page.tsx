import type { CreateOrderAssetData, MarketModeType } from "./types";

import React from "react";

import { useTranslation } from "@arc/i18n";

import { ReceiveSquare2Icon } from "@/assets/icons/receive-square-2";
import { SendSquare2Icon } from "@/assets/icons/send-square-2";
import { List } from "@/primitives/list";
import { Section } from "@/primitives/section";
import SelectButton from "@/primitives/select-button";
import { TabGroup } from "@/primitives/tab-group";

import { AssetSection } from "./components/asset-section";
import { CreateOrderSkeleton } from "./components/create-order-page-skeleton";
import { MarketMode } from "./types";

interface CreateOrderProps {
  isEnoughFirstAssetBalance: boolean;
  isEnoughSecondAssetBalance: boolean;
  orderMode: MarketModeType;
  firstAssetAmount: string;
  secondAssetAmount: string;
  firstAsset: CreateOrderAssetData;
  secondAsset: CreateOrderAssetData;
  onSelectTab: (value: string) => void;

  onFirstAssetClick: () => void;
  onSecondAssetClick: () => void;
  onFirstAssetAmountChange: (value: string) => void;
  onSecondAssetAmountChange: (value: string) => void;
}

export const CreateOrderPage: React.FC<CreateOrderProps> = ({
  isEnoughFirstAssetBalance,
  isEnoughSecondAssetBalance,
  orderMode,
  firstAsset,
  secondAsset,
  firstAssetAmount,
  secondAssetAmount,
  onSelectTab,
  onFirstAssetClick,
  onSecondAssetClick,
  onFirstAssetAmountChange,
  onSecondAssetAmountChange,
}) => {
  const { t } = useTranslation("market");

  const orderTypes = [
    { label: t("TYPE.BUY"), value: MarketMode.BUY },
    { label: t("TYPE.SELL"), value: MarketMode.SELL },
  ];

  const uiElementsMap = {
    [MarketMode.BUY]: {
      firstAssetSelect: t("ORDER.BUY_ASSET"),
      secondAssetSelect: t("ORDER.GIVEN_ASSET"),
      firstAssetTitle: t("ORDER.PURCHASE_AMOUNT"),
      secondAssetTitle: t("ORDER.GIVEN_AMOUNT"),
      firstAssetIcon: <ReceiveSquare2Icon className="stroke-accent fill-icon-fill" />,
      secondAssetIcon: <SendSquare2Icon className="stroke-accent fill-icon-fill" />,
    },
    [MarketMode.SELL]: {
      firstAssetSelect: t("ORDER.SELL_ASSET"),
      secondAssetSelect: t("ORDER.RECEIVE_ASSET"),
      firstAssetTitle: t("ORDER.SELL_AMOUNT"),
      secondAssetTitle: t("ORDER.RECEIVE_AMOUNT"),
      firstAssetIcon: <SendSquare2Icon className="stroke-accent fill-icon-fill" />,
      secondAssetIcon: <ReceiveSquare2Icon className="stroke-accent fill-icon-fill" />,
    },
  };

  if (!firstAsset || !secondAsset) {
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
            <div>{uiElementsMap[orderMode].firstAssetSelect}</div>

            <SelectButton
              isError={(!firstAsset?.isLoading && !firstAsset?.description) || firstAsset?.isNotSupported}
              isLoading={firstAsset?.isLoading}
              placeholder="Select"
              onClick={onFirstAssetClick}
            >
              {firstAsset?.type === "nft" ? "NFT" : firstAsset?.description}
            </SelectButton>
          </div>

          <div className="flex grow items-center justify-between px-4 py-3">
            <div>{uiElementsMap[orderMode].secondAssetSelect}</div>

            <SelectButton
              isError={(!secondAsset?.isLoading && !secondAsset?.description) || secondAsset?.isNotSupported}
              isLoading={secondAsset?.isLoading}
              placeholder="Select"
              onClick={onSecondAssetClick}
            >
              {secondAsset?.type === "nft" ? "NFT" : secondAsset?.description}
            </SelectButton>
          </div>
        </List>
      </Section>

      <AssetSection
        amount={firstAssetAmount}
        asset={firstAsset}
        icon={uiElementsMap[orderMode].firstAssetIcon}
        isValid={isEnoughFirstAssetBalance}
        title={uiElementsMap[orderMode].firstAssetTitle}
        onChange={onFirstAssetAmountChange}
      />

      <AssetSection
        amount={secondAssetAmount}
        asset={secondAsset}
        icon={uiElementsMap[orderMode].secondAssetIcon}
        isValid={isEnoughSecondAssetBalance}
        title={uiElementsMap[orderMode].secondAssetTitle}
        onChange={onSecondAssetAmountChange}
      />
    </>
  );
};
