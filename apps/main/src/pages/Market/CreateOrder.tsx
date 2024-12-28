import type { NFTDTO } from "@/api/architecton/useInfinityNFTs";
import type { CoinDTO, CoinMetaDTO } from "@/api/architecton/useWalletsInfo";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { useAtom, useSetAtom } from "jotai";

import { cn } from "@arc/ui/cn";
import { CreateOrderPage } from "@arc/ui/features/market/create-order-page";

import { useInfinityNFTs } from "@/api/architecton/useInfinityNFTs";
import { useWalletsInfo } from "@/api/architecton/useWalletsInfo";
import { useAssets } from "@/api/market/useAssets";
import { createOrderAtom } from "@/atoms/market";
import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { useP2PAssetsModal } from "@/components/Market/useP2PAssetsModal";
import { MarketRoute } from "@/constants/routes";
import { useInfinityScroll } from "@/hooks/useInfinityScroll";
import { useFormatter } from "@/utils/hooks/useFormatter";

import { TokenAmountInput } from "../Send/EnterAmount";

export const MarketMode = {
  BUY: "buy",
  SELL: "sell",
} as const;
type MarketModeType = (typeof MarketMode)[keyof typeof MarketMode];

export const CreateOrder: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { formatTokenValue } = useFormatter();

  const showMenu = useSetAtom(showMenuAtom);
  // TODO: move to navigate state?
  const [{ fromAsset, toAsset }, setOrderAtom] = useAtom(createOrderAtom);

  const [orderMode, setOrderMode] = useState<MarketModeType>(MarketMode.BUY);
  const [fromValue, setFromValue] = useState<string>("");
  const [toValue, setToValue] = useState<string>("");
  const [walletAssets, setWalletAssets] = useState<CoinDTO[]>([]);
  const [nftSearchValue, setNftSearchValue] = useState<string>("");

  const { data: marketSupportedAssets, isLoading: isAssetsLoading } = useAssets();
  const { data: walletsInfo, isLoading: isWalletsInfoLoading } = useWalletsInfo();
  const assetsModal = useP2PAssetsModal();

  const { data: walletNFTs, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfinityNFTs(nftSearchValue);

  const { LoaderComponent } = useInfinityScroll({ fetchNextPage, hasNextPage, isFetchingNextPage });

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

  useEffect(() => {
    if (assetsModal.isNftEnable) {
      assetsModal.setNfts(walletNFTs);
    }
  }, [assetsModal, walletNFTs]);

  const syncedAssetsData = useMemo(() => {
    if (walletAssets && walletAssets.length && marketSupportedAssets) {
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
    return undefined;
  }, [walletAssets, marketSupportedAssets]);

  const resetForm = useCallback(() => {
    if (walletAssets && syncedAssetsData) {
      const _fromAsset = walletAssets.find((asset) => asset.meta?.address === null);
      const _toAsset = syncedAssetsData.find((asset) => asset.meta?.address !== null);
      setOrderAtom({ fromAsset: _fromAsset, toAsset: _toAsset });
    }
  }, [walletAssets, syncedAssetsData, setOrderAtom]);

  useEffect(() => {
    if (!isLoading && walletAssets && syncedAssetsData) {
      const _fromAsset = fromAsset ?? walletAssets.find((asset) => asset.meta?.address === null);
      const _toAsset = toAsset ?? syncedAssetsData.find((asset) => asset.meta?.address !== null);
      setOrderAtom({ fromAsset: _fromAsset, toAsset: _toAsset });
    }
  }, [isLoading, walletAssets, syncedAssetsData, fromAsset, toAsset, setOrderAtom]);

  const orderTypes = [
    { label: t("MARKET.TYPE.BUY"), value: MarketMode.BUY },
    { label: t("MARKET.TYPE.SELL"), value: MarketMode.SELL },
  ];

  const assetLabels = useMemo(
    () => ({
      sell: {
        "sell-asset": t("MARKET.ORDER.SELL_ASSET"),
        "receive-asset": t("MARKET.ORDER.RECEIVE_ASSET"),
        "sell-amount": t("MARKET.ORDER.SELL_AMOUNT"),
        "receive-amount": t("MARKET.ORDER.RECEIVE_AMOUNT"),
      },
      buy: {
        "sell-asset": t("MARKET.ORDER.BUY_ASSET"),
        "receive-asset": t("MARKET.ORDER.GIVEN_ASSET"),
        "sell-amount": t("MARKET.ORDER.PURCHASE_AMOUNT"),
        "receive-amount": t("MARKET.ORDER.GIVEN_AMOUNT"),
      },
    }),
    [t],
  );

  const onSelectTab = useCallback(
    (value: string) => {
      setOrderMode(value as MarketModeType);
      resetForm();
    },
    [resetForm],
  );

  const onNFTSearch = (value: string) => {
    setNftSearchValue(value);
  };

  const showAssetsModal = useCallback(
    (assets: CoinDTO[], showNFT: boolean, title: string, onSelect: (asset?: CoinDTO | NFTDTO) => void) => {
      assetsModal.init({
        assets,
        nfts: (showNFT && walletNFTs) || undefined,
        title,
        hidden: false,
        onSelect,
        loaderComponent: LoaderComponent,
        onNFTSearch,
      });
    },
    [assetsModal, LoaderComponent, walletNFTs],
  );

  const onFromAssetClick = useCallback(() => {
    if (walletAssets && syncedAssetsData) {
      showAssetsModal(
        orderMode === MarketMode.SELL ? walletAssets : syncedAssetsData,
        orderMode === MarketMode.SELL,
        assetLabels[orderMode]["sell-asset"],
        (asset) => {
          setOrderAtom({ fromAsset: asset });
          setFromValue("");
          if (fromAsset?.type === "nft") {
            setOrderAtom({ fromValue: "1" });
          }
        },
      );
    }
  }, [assetLabels, orderMode, setOrderAtom, showAssetsModal, syncedAssetsData, walletAssets, fromAsset]);

  const onToAssetClick = useCallback(() => {
    if (walletAssets && syncedAssetsData) {
      showAssetsModal(
        orderMode === MarketMode.SELL ? syncedAssetsData : walletAssets,
        orderMode !== MarketMode.SELL,
        assetLabels[orderMode]["receive-asset"],
        (asset) => {
          setOrderAtom({ toAsset: asset });
          setToValue("");
          if (toAsset?.type === "nft") {
            setOrderAtom({ toValue: "1" });
          }
        },
      );
    }
  }, [walletAssets, syncedAssetsData, showAssetsModal, orderMode, assetLabels, setOrderAtom, toAsset]);

  const onFromAssetChange = useCallback((currentValue: string) => {
    setFromValue(currentValue);
  }, []);

  const onToAssetChange = useCallback((currentValue: string) => {
    setToValue(currentValue);
  }, []);

  const onAdCreate = useCallback(() => {
    setOrderAtom({ fromAsset, toAsset, fromValue, toValue, type: orderMode });
    navigate(MarketRoute.confirm);
  }, [setOrderAtom, fromAsset, toAsset, fromValue, toValue, orderMode, navigate]);

  const isValid = useMemo(() => {
    if (fromAsset && toAsset) {
      const fromAmountValid =
        fromAsset?.type === "nft" ||
        (Number(fromValue) > 0 && fromAsset.amount && Number(fromValue) <= fromAsset.amount && Number(toValue) > 0);
      const toAmountValid =
        toAsset?.type === "nft" ||
        (Number(toValue) > 0 && toAsset.amount && Number(toValue) <= toAsset.amount && Number(fromValue) > 0);
      const isSameAssets = fromAsset?.meta?.address === toAsset?.meta?.address;
      return (
        fromAsset &&
        toAsset &&
        !isSameAssets &&
        (orderMode === MarketMode.SELL
          ? fromAmountValid && Number(toValue) > 0
          : toAmountValid && Number(fromValue) > 0)
      );
    }
    return false;
  }, [fromAsset, toAsset, fromValue, toValue, orderMode]);

  const getTokenAmountInput = useCallback(
    (asset: CoinDTO, value: string, isNegative: boolean, onChange: (v: string) => void) => (
      <TokenAmountInput
        className={cn("text-text w-full border-none bg-transparent p-0 text-right text-xl outline-none", {
          "text-negative placeholder:text-negative": isNegative,
        })}
        decimals={asset?.meta?.decimals}
        disableStyle
        value={value}
        onChange={onChange}
      />
    ),
    [],
  );

  return (
    <ShowMainButton hidden={!isValid} title={t("MARKET.CREATE_AD")} onClick={onAdCreate}>
      <CreateOrderPage
        assetLabels={assetLabels}
        assetsModalComponent={assetsModal.AssetsModalComponent}
        formatTokenValue={formatTokenValue}
        fromAsset={fromAsset}
        fromAssetTokenInput={
          fromAsset?.type !== "nft" &&
          getTokenAmountInput(
            fromAsset as CoinDTO,
            fromValue,
            orderMode === MarketMode.SELL && Number(fromValue) > Number(fromAsset?.amount || 0),
            onFromAssetChange,
          )
        }
        orderMode={orderMode}
        orderTypes={orderTypes}
        toAsset={toAsset}
        toAssetTokenInput={
          toAsset?.type !== "nft" &&
          getTokenAmountInput(
            toAsset as CoinDTO,
            toValue,
            orderMode === MarketMode.BUY && Number(toValue) > Number(toAsset?.amount || 0),
            onToAssetChange,
          )
        }
        translate={t}
        onFromAssetClick={onFromAssetClick}
        onSelectTab={onSelectTab}
        onToAssetClick={onToAssetClick}
      />
    </ShowMainButton>
  );
};
