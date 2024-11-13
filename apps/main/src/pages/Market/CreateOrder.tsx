import React, { ChangeEvent, useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@arc/ui/cn";
import { AssetIcon } from "@arc/ui/features/market/asset-icon";
import { ReceiveSquare2Icon } from "@arc/ui/icons/receive-square-2";
import { SendSquare2Icon } from "@arc/ui/icons/send-square-2";
import { List } from "@arc/ui/list";
import { Section } from "@arc/ui/section";
import SelectButton from "@arc/ui/select-button";
import { TabGroup } from "@arc/ui/tab-group";

import { ShowMainButton } from "@/components/MainButton";
import { useAssetsModal } from "@/components/Market/useAssetsModal";

const fromAsset = {
  amount: 0,
  meta: {
    name: "Ton",
    imageData: null,
    decimals: 9,
    address: "ton address",
    image:
      "https://asset.ston.fi/img/EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c/4ecd4687e0b5b8ff21a7fbe03f9d281c26a2dc13eac7b7d16048cc693fe0ec39",
  },
};
const toAsset = {
  amount: 0,
  meta: {
    name: "BNK",
    address: "bnk address",
    imageData: null,
    decimals: 0,
    image:
      "https://asset.ston.fi/img/EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c/4ecd4687e0b5b8ff21a7fbe03f9d281c26a2dc13eac7b7d16048cc693fe0ec39",
  },
};
const MarketMode = {
  BUY: "buy",
  SELL: "sell",
} as const;
type MarketModeType = (typeof MarketMode)[keyof typeof MarketMode];

export const CreateOrder: React.FC = () => {
  const { t } = useTranslation();
  const [orderMode, setOrderMode] = useState<MarketModeType>(MarketMode.BUY);
  const [fromValue, setFromValue] = useState<string>("");
  const [toValue, setToValue] = useState<string>("");
  const assetsModal = useAssetsModal();

  const orderTypes = [
    { label: t("MARKET.TYPE.BUY", { defaultValue: "Buy" }), value: "buy" },
    { label: t("MARKET.TYPE.SELL", { defaultValue: "Sell" }), value: "sell" },
  ];

  const assetLabels = {
    sell: {
      "sell-asset": t("MARKET.SELL-ASSET", { defaultValue: "Sell Asset" }),
      "receive-asset": t("MARKET.RECEIVE-ASSET", { defaultValue: "Receive Asset" }),
      "sell-amount": t("MARKET.SELL-AMOUNT", { defaultValue: "Sell Amount" }),
      "receive-amount": t("MARKET.RECEIVE-AMOUNT", { defaultValue: "Receive Amount" }),
    },
    buy: {
      "sell-asset": t("MARKET.BUY-ASSET", { defaultValue: "Buy Asset" }),
      "receive-asset": t("MARKET.GIVEN-ASSET", { defaultValue: "Given Asset" }),
      "sell-amount": t("MARKET.PURCHASE-AMOUNT", { defaultValue: "Purchase Amount" }),
      "receive-amount": t("MARKET-GIVEN-AMOUNT", { defaultValue: "Given Amount" }),
    },
  };

  const onSelectTab = (value: string) => {
    if (value === MarketMode.BUY) {
      setOrderMode(MarketMode.BUY);
    } else {
      setOrderMode(MarketMode.SELL);
    }
  };

  const onFromAssetClick = useCallback(() => {
    assetsModal.open({ assets: [fromAsset, toAsset], nfts: [] });
  }, []);

  const onToAssetClick = useCallback(() => {}, []);

  const isPartialNumber = (value: string) => {
    return value.endsWith(",") || value.endsWith(".");
  };

  const onFromAssetChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const currentValue = e.currentTarget.value;
    if (isPartialNumber(currentValue)) {
      setFromValue(currentValue);
      return;
    }
    const value = Number(currentValue.replace(",", "."));
    if (!isNaN(value)) {
      const decimalsLength = Math.pow(10, Number(fromAsset?.meta?.decimals));
      setFromValue((Math.round(value * decimalsLength) / decimalsLength).toString());
      return;
    }
    setFromValue("");
  }, []);

  const onToAssetChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const currentValue = e.currentTarget.value;
    if (isPartialNumber(currentValue)) {
      setToValue(currentValue);
      return;
    }
    const value = Number(currentValue.replace(",", "."));
    if (!isNaN(value)) {
      const decimalsLength = Math.pow(10, Number(toAsset?.meta?.decimals));
      setToValue((Math.round(value * decimalsLength) / decimalsLength).toString());
      return;
    }
    setToValue("");
  }, []);

  const isValid = useMemo(() => {
    if (fromAsset && toAsset) {
      return orderMode === MarketMode.SELL
        ? Number(fromValue) > 0 && Number(fromValue) <= fromAsset.amount && Number(toValue) > 0
        : Number(toValue) > 0 && Number(toValue) <= toAsset.amount && Number(fromValue) > 0;
    }
    return false;
  }, [fromAsset, toAsset, fromValue, toValue]);

  return (
    <ShowMainButton
      hidden={!isValid}
      title={t("MARKET.CREATE_AD")}
      onClick={() => {
        console.log("create transaction");
      }}
    >
      <Section title={t("MARKET.ORDER.CREATE", { defaultValue: "Create an Order" })} className="market-order-form">
        <List className="p-0">
          <div className="flex grow items-center justify-between border-b border-black/5 px-4 py-3 text-base">
            <div>{t("MARKET.WANT-TO", { defaultValue: "I want to" })}</div>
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
        leftIcon={<ReceiveSquare2Icon className="stroke-accent" />}
      >
        <List>
          <div className="flex grow items-center gap-3 border-b border-black/5 px-4 py-3">
            <AssetIcon
              image={fromAsset?.meta?.image}
              imageData={fromAsset?.meta?.imageData}
              className="h-12 w-12 rounded-full"
            />
            <div className="grow text-xl">{fromAsset?.meta?.name}</div>
            <div className="text-text-secondary">
              <input
                className={cn(
                  "text-text-secondary w-full border-none bg-transparent p-0 text-right text-xl outline-none",
                  {
                    error: orderMode == MarketMode.SELL && Number(fromValue) > Number(fromAsset?.amount || 0),
                  },
                )}
                type="text"
                inputMode="decimal"
                pattern="[0-9.,]"
                value={fromValue}
                placeholder="0"
                onChange={onFromAssetChange}
              />
            </div>
          </div>
          <div className="flex grow items-center justify-between px-4 py-3 text-base">
            <div>{t("MARKET.YOUR-BALANCE", { defaultValue: "Your Balance" })}</div>
            <div>{fromAsset?.amount || 0}</div>
          </div>
        </List>
      </Section>
      <Section
        title={assetLabels[orderMode]["receive-amount"]}
        leftIcon={<SendSquare2Icon className="stroke-accent" />}
      >
        <List>
          <div className="flex grow items-center gap-3 border-b border-black/5 px-4 py-3">
            <AssetIcon
              image={toAsset?.meta?.image}
              imageData={toAsset?.meta?.imageData}
              className="h-12 w-12 rounded-full"
            />
            <div className="grow">{toAsset?.meta?.name}</div>
            <div className="text-text-secondary">
              <input
                className={cn(
                  "text-text-secondary w-full border-none bg-transparent p-0 text-right text-xl outline-none",
                  {
                    error: orderMode === MarketMode.BUY && Number(toValue) > Number(toAsset?.amount || 0),
                  },
                )}
                type="text"
                inputMode="decimal"
                pattern="[0-9.,]"
                value={toValue}
                placeholder="0"
                onChange={onToAssetChange}
              />
            </div>
          </div>
          <div className="flex grow items-center justify-between px-4 py-3 text-base">
            <div>{t("MARKET.YOUR-BALANCE", { defaultValue: "Your Balance" })}</div>
            <div>{toAsset?.amount || 0}</div>
          </div>
        </List>
      </Section>
      {assetsModal.AssetsModalComponent}
      {
        //   showAssetsModal && (
        //   <AssetsModal
        //     assets={modalAssets as CoinDto[]}
        //     onSelect={onAssetSelect}
        //     title={assetsModalTitle}
        //     onClose={() => setShowAssetsModal(false)}
        //   />
        // )
      }
    </ShowMainButton>
  );
};
