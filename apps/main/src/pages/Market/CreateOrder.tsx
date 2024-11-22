import type { CoinDTO, CoinMetaDTO } from "@/api/architecton/useWalletsInfo";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { useAtom, useSetAtom } from "jotai";

import { cn } from "@arc/ui/cn";
import { CreateOrderPage } from "@arc/ui/features/market/create-order-page";

import { useWalletsInfo } from "@/api/architecton/useWalletsInfo";
import { useAssets } from "@/api/market/useAssets";
import { createOrderAtom } from "@/atoms/market";
import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { useAssetsModal } from "@/components/Market/useAssetsModal";
import { MarketRoute } from "@/constants/routes";
import { useFormatter } from "@/utils/hooks/useFormatter";

import { TokenAmountInput } from "../Send/EnterAmount";

export const MarketMode = {
  BUY: "buy",
  SELL: "sell",
} as const;
type MarketModeType = (typeof MarketMode)[keyof typeof MarketMode];

export const CreateOrder: React.FC = () => {
  const showMenu = useSetAtom(showMenuAtom);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { formatTokenValue } = useFormatter();
  const [orderMode, setOrderMode] = useState<MarketModeType>(MarketMode.BUY);
  const [fromValue, setFromValue] = useState<string>("");
  const [toValue, setToValue] = useState<string>("");
  const { data: marketSupportedAssets, isLoading: isAssetsLoading } = useAssets();
  const { data: walletsInfo, isLoading: isWalletsInfoLoading } = useWalletsInfo();
  const assetsModal = useAssetsModal();
  const [{ fromAsset, toAsset }, setOrderAtom] = useAtom(createOrderAtom);
  const [walletAssets, setWalletAssets] = useState<CoinDTO[]>([]);

  const isLoading = isAssetsLoading || isWalletsInfoLoading;

  useEffect(() => {
    if (!isLoading) {
      const walletInfoAssets = walletsInfo?.wallets[walletsInfo.currentWallet]?.assets || [];
      const _walletAssets = walletInfoAssets.filter((wAsset) =>
        marketSupportedAssets?.assets.find((asset) => asset.meta?.address === wAsset.meta?.address),
      );
      setWalletAssets(_walletAssets);
    }
  }, [isLoading, marketSupportedAssets, walletsInfo]);

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
  }, [showMenu]);

  const syncedAssetsData = useMemo(() => {
    if (walletAssets && marketSupportedAssets) {
      const assets = marketSupportedAssets.assets.map((asset) => {
        const walletAsset = walletAssets.find((wAsset) => wAsset.meta?.address === asset.meta?.address);
        if (walletAsset) {
          return {
            ...asset,
            amount: walletAsset.amount,
            usdPrice: walletAsset.usdPrice,
            meta: {
              ...asset.meta,
              image: walletAsset.meta?.image,
              imageData: walletAsset.meta?.imageData,
            } as CoinMetaDTO,
          } satisfies CoinDTO;
        }
        return asset;
      });
      return assets;
    }
    return marketSupportedAssets?.assets;
  }, [walletAssets, marketSupportedAssets]);

  useEffect(() => {
    if (!isLoading && walletAssets && syncedAssetsData) {
      const fromAsset = walletAssets.find((asset) => asset.meta?.address === null);
      const toAsset = syncedAssetsData.find((asset) => asset.meta?.address !== fromAsset?.meta?.address);
      setOrderAtom({ fromAsset, toAsset });
    }
  }, [isLoading, walletAssets, syncedAssetsData, setOrderAtom]);

  const orderTypes = [
    { label: t("MARKET.TYPE.BUY", { defaultValue: "Buy" }), value: MarketMode.BUY },
    { label: t("MARKET.TYPE.SELL", { defaultValue: "Sell" }), value: MarketMode.SELL },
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
    setOrderMode(value as MarketModeType);
  };

  const showAssetsModal = (assets: CoinDTO[], title: string, onSelect: (asset?: CoinDTO) => void) => {
    assetsModal.init({
      assets,
      nfts: [],
      title,
      hidden: false,
      onSelect,
    });
  };

  const onFromAssetClick = useCallback(() => {
    if (walletAssets && syncedAssetsData) {
      showAssetsModal(
        orderMode === MarketMode.SELL ? walletAssets : syncedAssetsData,
        assetLabels[orderMode]["sell-asset"],
        (asset) => {
          setOrderAtom({ fromAsset: asset });
          setFromValue("");
        },
      );
    }
  }, [orderMode, syncedAssetsData, walletAssets]);

  const onToAssetClick = useCallback(() => {
    if (walletAssets && marketSupportedAssets?.assets) {
      showAssetsModal(
        orderMode === MarketMode.SELL ? marketSupportedAssets.assets : walletAssets,
        assetLabels[orderMode]["receive-asset"],
        (asset) => {
          setOrderAtom({ toAsset: asset });
          setToValue("");
        },
      );
    }
  }, [orderMode, marketSupportedAssets, walletAssets]);

  const onFromAssetChange = useCallback((currentValue: string) => {
    setFromValue(currentValue);
  }, []);

  const onToAssetChange = useCallback((currentValue: string) => {
    setToValue(currentValue);
  }, []);

  const onAdCreate = useCallback(() => {
    setOrderAtom({ fromAsset, toAsset, fromValue, toValue, type: orderMode });
    navigate(MarketRoute.confirm);
  }, [fromAsset, toAsset, fromValue, toValue, orderMode]);

  const isValid = useMemo(() => {
    const fromAmountValid =
      Number(fromValue) > 0 && Number(fromValue) <= (fromAsset?.amount || 0) && Number(toValue) > 0;
    const toAmountValid = Number(toValue) > 0 && Number(toValue) <= (toAsset?.amount || 0) && Number(fromValue) > 0;
    return fromAsset && toAsset && (orderMode === MarketMode.SELL ? fromAmountValid : toAmountValid);
  }, [fromAsset, toAsset, fromValue, toValue, orderMode]);

  return (
    <ShowMainButton hidden={!isValid} title={t("MARKET.CREATE_AD")} onClick={onAdCreate}>
      <CreateOrderPage
        assetLabels={assetLabels}
        assetsModalComponent={assetsModal.AssetsModalComponent}
        formatTokenValue={formatTokenValue}
        fromAsset={fromAsset}
        fromAssetTokenInput={
          <TokenAmountInput
            className={cn("text-text w-full border-none bg-transparent p-0 text-right text-xl outline-none", {
              "text-negative placeholder:text-negative":
                orderMode === MarketMode.SELL && Number(fromValue) > Number(fromAsset?.amount || 0),
            })}
            decimals={fromAsset?.meta?.decimals}
            disableStyle
            value={fromValue}
            onChange={onFromAssetChange}
          />
        }
        orderMode={orderMode}
        orderTypes={orderTypes}
        toAsset={toAsset}
        toAssetTokenInput={
          <TokenAmountInput
            className={cn("text-text w-full border-none bg-transparent p-0 text-right text-xl outline-none", {
              "text-negative placeholder:text-negative":
                orderMode === MarketMode.BUY && Number(toValue) > Number(toAsset?.amount || 0),
            })}
            decimals={toAsset?.meta?.decimals}
            disableStyle
            value={toValue}
            onChange={onToAssetChange}
          />
        }
        translate={t}
        onFromAssetClick={onFromAssetClick}
        onSelectTab={onSelectTab}
        onToAssetClick={onToAssetClick}
      />
    </ShowMainButton>
  );
};
