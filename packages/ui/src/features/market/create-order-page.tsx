import type { CreateOrderAssetData } from "./types";

import React from "react";

import { useTranslation } from "@arc/i18n";

import { ReceiveSquare2Icon } from "@/assets/icons/receive-square-2";
import { SendSquare2Icon } from "@/assets/icons/send-square-2";
import { List } from "@/primitives/list";
import { Section } from "@/primitives/section";
import SelectButton from "@/primitives/select-button";

import { AssetSection } from "./components/asset-section";
import { CreateOrderSkeleton } from "./components/create-order-page-skeleton";

interface CreateOrderProps {
  isEnoughFirstAssetBalance: boolean;
  isEnoughSecondAssetBalance: boolean;
  firstAssetAmount: string;
  secondAssetAmount: string;
  firstAsset: CreateOrderAssetData;
  secondAsset: CreateOrderAssetData;

  onFirstAssetClick: () => void;
  onSecondAssetClick: () => void;
  onFirstAssetAmountChange: (value: string) => void;
  onSecondAssetAmountChange: (value: string) => void;
}

export const CreateOrderPage: React.FC<CreateOrderProps> = ({
  isEnoughFirstAssetBalance,
  isEnoughSecondAssetBalance,
  firstAsset,
  secondAsset,
  firstAssetAmount,
  secondAssetAmount,
  onFirstAssetClick,
  onSecondAssetClick,
  onFirstAssetAmountChange,
  onSecondAssetAmountChange,
}) => {
  const { t } = useTranslation("market");

  const uiElementsMap = {
    firstAssetSelect: t("ORDER.SELL_ASSET"),
    secondAssetSelect: t("ORDER.RECEIVE_ASSET"),
    firstAssetTitle: t("ORDER.SELL_AMOUNT"),
    secondAssetTitle: t("ORDER.RECEIVE_AMOUNT"),
    firstAssetIcon: <SendSquare2Icon className="stroke-accent fill-icon-fill" />,
    secondAssetIcon: <ReceiveSquare2Icon className="stroke-accent fill-icon-fill" />,
  };

  if (!firstAsset || !secondAsset) {
    return <CreateOrderSkeleton />;
  }

  return (
    <>
      <Section title={t("ORDER.CREATE")}>
        <List className="p-0">
          <div className="flex grow items-center justify-between border-b border-black/5 px-4 py-3">
            <div>{uiElementsMap.firstAssetSelect}</div>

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
            <div>{uiElementsMap.secondAssetSelect}</div>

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
        icon={uiElementsMap.firstAssetIcon}
        isValid={isEnoughFirstAssetBalance}
        title={uiElementsMap.firstAssetTitle}
        onChange={onFirstAssetAmountChange}
      />

      <AssetSection
        amount={secondAssetAmount}
        asset={secondAsset}
        icon={uiElementsMap.secondAssetIcon}
        isValid={isEnoughSecondAssetBalance}
        title={uiElementsMap.secondAssetTitle}
        onChange={onSecondAssetAmountChange}
      />
    </>
  );
};
