import type { CoinDTO, CoinMetaDTO } from "@/api/architecton/useWalletsInfo";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { useAtom, useSetAtom } from "jotai";

import { useTonWallet } from "@arc/sdk";
import { cn } from "@arc/ui/cn";
import { CreateOrderPage } from "@arc/ui/features/market/create-order-page";

import { useAssets } from "@/api/market/useAssets";
import { createOrderAtom } from "@/atoms/market";
import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { useAssetsModal } from "@/components/Market/useAssetsModal";
import { MarketRoute } from "@/constants/routes";
import { NATIVE_TON_ADDRESS } from "@/constants/tokens";
import { useWalletAssets } from "@/hooks/useWalletAssets";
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

  const { data: marketSupportedAssets, isLoading: isAssetsLoading } = useAssets();
  const activeWallet = useTonWallet();
  const { assets, isLoading: isWalletAssetsLoading } = useWalletAssets(activeWallet?.address);
  const assetsModal = useAssetsModal();

  const isLoading = isAssetsLoading || isWalletAssetsLoading;

  useEffect(() => {
    if (!isLoading) {
      const transformedAssets: CoinDTO[] = assets.map((asset) => ({
        type: asset.type === "native" ? "ton" : asset.type,
        amount: Number(asset.balance),
        usdPrice: asset.amountInDollars,
        changePrice: 0,
        meta: {
          symbol: asset.symbol,
          name: asset.name,
          address: asset.address,
          decimals: asset.decimals,
          image: asset.image,
        },
      }));
      const _walletAssets = transformedAssets.filter((wAsset) =>
        marketSupportedAssets?.assets.find(
          (asset) =>
            asset.meta?.address === wAsset.meta?.address ||
            (asset.meta?.address === null && wAsset.meta?.address === NATIVE_TON_ADDRESS),
        ),
      );
      setWalletAssets(_walletAssets);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, marketSupportedAssets]);

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
  }, [showMenu]);

  const syncedAssetsData = useMemo(() => {
    if (walletAssets && walletAssets.length && marketSupportedAssets) {
      const _assets = marketSupportedAssets.assets.map((asset) => {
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
      return _assets;
    }
    return undefined;
  }, [walletAssets, marketSupportedAssets]);

  useEffect(() => {
    if (!isLoading && walletAssets && syncedAssetsData) {
      const _fromAsset = fromAsset ?? walletAssets.find((asset) => asset.meta?.address === NATIVE_TON_ADDRESS);
      const _toAsset = toAsset ?? syncedAssetsData.find((asset) => asset.meta?.address !== NATIVE_TON_ADDRESS);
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

  const onSelectTab = useCallback((value: string) => {
    setOrderMode(value as MarketModeType);
  }, []);

  const showAssetsModal = useCallback(
    (_assets: CoinDTO[], title: string, onSelect: (asset?: CoinDTO) => void) => {
      assetsModal.init({
        assets: _assets,
        nfts: [],
        title,
        hidden: false,
        onSelect,
      });
    },
    [assetsModal],
  );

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
  }, [assetLabels, orderMode, setOrderAtom, showAssetsModal, syncedAssetsData, walletAssets]);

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
  }, [walletAssets, marketSupportedAssets, showAssetsModal, orderMode, assetLabels, setOrderAtom]);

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
    const fromAmountValid =
      Number(fromValue) > 0 && Number(fromValue) <= (fromAsset?.amount || 0) && Number(toValue) > 0;
    const toAmountValid = Number(toValue) > 0 && Number(toValue) <= (toAsset?.amount || 0) && Number(fromValue) > 0;
    const isSameAssets = fromAsset?.meta?.address === toAsset?.meta?.address;
    return fromAsset && toAsset && !isSameAssets && (orderMode === MarketMode.SELL ? fromAmountValid : toAmountValid);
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
