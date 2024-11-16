import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { useAtom, useSetAtom } from "jotai";

import { CreateOrderPage } from "@arc/ui/features/market/create-order-page";

import { CoinDTO, useWalletsInfo } from "@/api/architecton/useWalletsInfo";
import { useAssets } from "@/api/market/useAssets";
import { createOrderAtom } from "@/atoms/market";
import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { useAssetsModal } from "@/components/Market/useAssetsModal";
import { MarketRoute } from "@/constants/routes";

export const MarketMode = {
  BUY: "buy",
  SELL: "sell",
} as const;
type MarketModeType = (typeof MarketMode)[keyof typeof MarketMode];

export const CreateOrder: React.FC = () => {
  const showMenu = useSetAtom(showMenuAtom);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [orderMode, setOrderMode] = useState<MarketModeType>(MarketMode.BUY);
  const [fromValue, setFromValue] = useState<string>("");
  const [toValue, setToValue] = useState<string>("");
  const { data: assetsData, isLoading: isAssetsLoading } = useAssets();
  const { data: walletsInfo, isLoading: isWalletsInfoLoading } = useWalletsInfo();
  const assetsModal = useAssetsModal();
  const [{ fromAsset, toAsset }, setOrderAtom] = useAtom(createOrderAtom);
  const [walletAssets, setWalletAssets] = useState<CoinDTO[]>([]);

  const loading = isAssetsLoading || isWalletsInfoLoading;

  useEffect(() => {
    if (walletsInfo?.wallets) {
      setWalletAssets(walletsInfo.wallets[walletsInfo.currentWallet]?.assets || []);
    }
  }, [walletsInfo]);

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
  }, [showMenu]);

  useEffect(() => {
    if (!loading && walletAssets && assetsData?.assets) {
      const fromAsset = walletAssets.find((asset) => asset.meta?.address === null);
      const toAsset = assetsData.assets.find((asset) => asset.meta?.address !== fromAsset?.meta?.address);
      setOrderAtom({ fromAsset, toAsset });
    }
  }, [loading, walletAssets, assetsData]);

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

  const showAssetsModal = (assets: CoinDTO[], title: string, onSelect: (asset: CoinDTO) => void) => {
    assetsModal.init({
      assets,
      nfts: [],
      title,
      hidden: false,
      onSelect,
    });
  };

  const onFromAssetClick = useCallback(() => {
    if (walletAssets && assetsData?.assets) {
      showAssetsModal(
        orderMode === MarketMode.SELL ? walletAssets : assetsData?.assets,
        assetLabels[orderMode]["sell-asset"],
        (fromAsset) => setOrderAtom({ fromAsset }),
      );
    }
  }, [orderMode, assetsData, walletAssets]);

  const onToAssetClick = useCallback(() => {
    if (walletAssets && assetsData?.assets) {
      showAssetsModal(
        orderMode === MarketMode.SELL ? assetsData.assets : walletAssets,
        assetLabels[orderMode]["receive-asset"],
        (toAsset) => setOrderAtom({ toAsset }),
      );
    }
  }, [orderMode, assetsData, walletAssets]);

  const getAssetValue = (assetValue: string, decimals: number) => {
    if (assetValue.match(/[,\.]$/gm)) {
      return assetValue;
    }
    const value = Number(assetValue.replace(",", "."));
    if (!isNaN(value)) {
      const decimalsLength = Math.pow(10, decimals);
      return (Math.round(value * decimalsLength) / decimalsLength).toString();
    }
    return "";
  };

  const onFromAssetChange = useCallback(
    (currentValue: string) => {
      setFromValue(getAssetValue(currentValue, fromAsset?.meta?.decimals as number));
    },
    [fromAsset],
  );

  const onToAssetChange = useCallback(
    (currentValue: string) => {
      setToValue(getAssetValue(currentValue, toAsset?.meta?.decimals as number));
    },
    [toAsset],
  );

  const onAdCreate = useCallback(() => {
    setOrderAtom({ fromAsset, toAsset, fromValue, toValue, type: orderMode });
    navigate(MarketRoute.confirm);
  }, [fromAsset, toAsset, fromValue, toValue, orderMode]);

  const isValid = useMemo(() => {
    const fromAmountValid = Number(fromValue) > 0 && Number(fromValue) <= (fromAsset?.amount || 0);
    const toAmountValid = Number(toValue) > 0 && Number(toValue) <= (toAsset?.amount || 0);
    return fromAsset && toAsset && (orderMode === MarketMode.SELL ? fromAmountValid : toAmountValid);
  }, [fromAsset, toAsset, fromValue, toValue, orderMode]);

  return (
    <ShowMainButton hidden={!isValid} title={t("MARKET.CREATE_AD")} onClick={onAdCreate}>
      <CreateOrderPage
        fromAsset={fromAsset}
        toAsset={toAsset}
        fromValue={fromValue}
        toValue={toValue}
        onSelectTab={onSelectTab}
        onFromAssetClick={onFromAssetClick}
        onToAssetClick={onToAssetClick}
        onFromAssetChange={onFromAssetChange}
        onToAssetChange={onToAssetChange}
        assetLabels={assetLabels}
        orderMode={orderMode}
        orderTypes={orderTypes}
        assetsModalComponent={assetsModal.AssetsModalComponent}
        translate={t}
      />
    </ShowMainButton>
  );
};
