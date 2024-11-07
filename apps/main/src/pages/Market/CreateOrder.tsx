import React, { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@arc/ui/cn";
import { ReceiveSquare2Icon } from "@arc/ui/icons/receive-square-2";
import { SendSquare2Icon } from "@arc/ui/icons/send-square-2";
import { List } from "@arc/ui/list";
import { Section } from "@arc/ui/section";
import SelectButton from "@arc/ui/select-button";
import { TabGroup } from "@arc/ui/tab-group";

const AssetIcon: React.FC<{ src: string | null; className: string }> = ({ src, className }) => {
  return <img src={src as string} alt="" className={className} />;
};

enum MarketModeEnum {
  SELL = "sell",
  BUY = "buy",
}

const fromAsset = {
  amount: 0,
  meta: {
    name: "Ton",
    imageData: null,
    image:
      "https://asset.ston.fi/img/EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c/4ecd4687e0b5b8ff21a7fbe03f9d281c26a2dc13eac7b7d16048cc693fe0ec39",
  },
};
const toAsset = {
  amount: 0,
  meta: {
    name: "BNK",
    imageData: null,
    image:
      "https://asset.ston.fi/img/EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c/4ecd4687e0b5b8ff21a7fbe03f9d281c26a2dc13eac7b7d16048cc693fe0ec39",
  },
};
const orderMode = MarketModeEnum.BUY;
const fromValue = 0;
const toValue = 0;

export const CreateOrder: React.FC = () => {
  const { t } = useTranslation();

  const orderTypes = [
    { label: t("MARKET.TYPE.BUY", { defaultValue: "Buy" }), value: "buy" },
    { label: t("MARKET.TYPE.SELL", { defaultValue: "Sell" }), value: "sell" },
  ];

  const assetLabels = {
    sell: {
      "sell-asset": t("MARKET.SELL-ASSET", { defaultValue: "Sell Asset" }),
      "receive-asset": t("MARKET.RECEIVE-ASSET", { defaultValue: "Receive Asset" }),
      "sell-amount": t("sell-amount"),
      "receive-amount": t("receive-amount"),
    },
    buy: {
      "sell-asset": t("MARKET.BUY-ASSET", { defaultValue: "Buy Asset" }),
      "receive-asset": t("MARKET.GIVEN-ASSET", { defaultValue: "Given Asset" }),
      "sell-amount": t("MARKET.PURCHASE-AMOUNT", { defaultValue: "Purchase Amount" }),
      "receive-amount": t("MARKET-GIVEN-AMOUNT", { defaultValue: "Given Amount" }),
    },
  };

  const onSelectTab = () => {};

  const onFromAssetClick = useCallback(() => {}, []);

  const onToAssetClick = useCallback(() => {}, []);

  const onFromAssetChange = useCallback(() => {}, []);

  const onToAssetChange = useCallback(() => {}, []);

  return (
    <>
      <Section title={t("MARKET.ORDER.CREATE", { defaultValue: "Create an Order" })} className="market-order-form">
        <List className="p-0">
          <div className="flex grow items-center justify-between border-b border-black/5 px-4 py-3 text-base">
            <div>{t("MARKET.WANT-TO", { defaultValue: "I want to" })}</div>
            <TabGroup
              items={orderTypes}
              value="buy"
              size="xs"
              onSelect={onSelectTab}
              className="bg-[#f2f3f5] p-0.5 text-base dark:bg-[#0000001f]"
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
      <Section title={assetLabels[orderMode]["sell-amount"]} leftIcon={<ReceiveSquare2Icon />}>
        <List>
          <div className="flex grow items-center gap-3 border-b border-black/5 px-4 py-3">
            <AssetIcon
              src={
                fromAsset?.meta?.image ||
                (fromAsset?.meta?.imageData && `data:image/png;base64, ${fromAsset?.meta?.imageData}`)
              }
              className="h-12 w-12 rounded-full"
            />
            <div className="grow text-xl">{fromAsset?.meta?.name}</div>
            <div className="text-text-secondary">
              <input
                className={cn("w-full border-none bg-transparent p-0 text-right text-xl outline-none", {
                  error:
                    orderMode.valueOf() == MarketModeEnum.SELL.valueOf() &&
                    Number(fromValue) > Number(fromAsset?.amount || 0),
                })}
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
      <Section title={assetLabels[orderMode]["receive-amount"]} leftIcon={<SendSquare2Icon />}>
        <List>
          <div className="flex grow items-center gap-3 border-b border-black/5 px-4 py-3">
            <AssetIcon
              src={
                toAsset?.meta?.image ||
                (toAsset?.meta?.imageData && `data:image/png;base64, ${toAsset?.meta?.imageData}`)
              }
              className="h-12 w-12 rounded-full"
            />
            <div className="grow">{toAsset?.meta?.name}</div>
            <div className="text-text-secondary">
              <input
                className={cn("w-full border-none bg-transparent p-0 text-right text-xl outline-none", {
                  error: orderMode === MarketModeEnum.BUY && Number(toValue) > Number(toAsset?.amount || 0),
                })}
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
    </>
  );
};
