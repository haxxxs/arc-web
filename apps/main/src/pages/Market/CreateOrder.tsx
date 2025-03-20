import type { AssetType } from "@/components/Market/useAssetsModal";

import React, { useCallback, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";

import { Address } from "@ton/core";
import { useSetAtom } from "jotai";
import { useQueryState } from "nuqs";
import queryString from "query-string";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { useAssets as useMarketSupportedAssets } from "@arc/shared/api/market/useAssets";
import { BNK_JETTON_ADDRESS, NATIVE_TON_ADDRESS } from "@arc/shared/constants/tokens";
import { useWalletAssets } from "@arc/shared/hooks/useWalletAssets";
import { isValidAddress } from "@arc/shared/utils/isValidAddress";
import { CreateOrderPage } from "@arc/ui/features/market/create-order-page";

import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { AssetTypes, useAssetsModal } from "@/components/Market/useAssetsModal";
import { MarketRoute } from "@/constants/routes";
import { useTelegramKeyboardFix } from "@/hooks/useTelegramKeyboardFix";

import { useMarketAsset } from "./useMarketAsset";

export const MarketMode = {
  BUY: "buy",
  SELL: "sell",
} as const;

type MarketModeType = (typeof MarketMode)[keyof typeof MarketMode];

export const CreateOrder: React.FC = () => {
  const { t } = useTranslation("market");

  const navigate = useNavigate();

  const showMenu = useSetAtom(showMenuAtom);

  useTelegramKeyboardFix();

  const { data: marketSupportedAssets } = useMarketSupportedAssets();

  const [orderMode, setOrderMode] = useQueryState<MarketModeType>("mode", {
    defaultValue: MarketMode.BUY,
    parse: (value) => value as MarketModeType,
  });

  const [firstAssetAddress, setFirstAssetAddress] = useQueryState("firstAssetAddress", {
    parse: (value) => (isValidAddress(value) ? value : null),
  });

  const [secondAssetAddress, setSecondAssetAddress] = useQueryState("secondAssetAddress", {
    defaultValue: NATIVE_TON_ADDRESS,
    parse: (value) => (isValidAddress(value) ? value : null),
  });

  const [firstAssetValue, setFirstAssetValue] = useQueryState("firstAssetValue", {
    parse: (value) => value || "",
    defaultValue: "",
    throttleMs: 340,
  });

  const [secondAssetValue, setSecondAssetValue] = useQueryState("secondAssetValue", {
    parse: (value) => value || "",
    defaultValue: "",
    throttleMs: 340,
  });

  const [firstAssetType, setFirstAssetType] = useQueryState<AssetType>("firstAssetType", {
    defaultValue: AssetTypes.JETTON,
    parse: (value) => (["jetton", "nft"].includes(value) ? (value as AssetType) : AssetTypes.JETTON),
  });
  const [secondAssetType, setSecondAssetType] = useQueryState<AssetType>("secondAssetType", {
    defaultValue: AssetTypes.JETTON,
    parse: (value) => (["jetton", "nft"].includes(value) ? (value as AssetType) : AssetTypes.JETTON),
  });

  const activeWallet = useTonWallet();
  const { assets } = useWalletAssets(activeWallet?.address);

  const getAssetsModalAssets = useCallback(
    (assetIndex?: "first" | "second") => {
      const allSupportedAssetAddresses = marketSupportedAssets?.assets.map((asset) => asset.meta?.address || "") || [];

      const userAssetsAddresses = assets.map((asset) => Address.parse(asset.address));

      if (orderMode === MarketMode.BUY && assetIndex === "second") {
        return allSupportedAssetAddresses.filter((asset) =>
          userAssetsAddresses.some((userAssetAddress) => userAssetAddress.equals(Address.parse(asset))),
        );
      }

      if (orderMode === MarketMode.SELL && assetIndex === "first") {
        return allSupportedAssetAddresses.filter((asset) =>
          userAssetsAddresses.some((userAssetAddress) => userAssetAddress.equals(Address.parse(asset))),
        );
      }

      return allSupportedAssetAddresses;
    },
    [orderMode, assets, marketSupportedAssets],
  );

  const { promptAsset, AssetsModalComponent } = useAssetsModal({
    assetsAddresses: getAssetsModalAssets(),
  });

  const { data: firstAsset } = useMarketAsset({
    type: firstAssetType,
    address: firstAssetAddress || "",
  });
  const { data: secondAsset } = useMarketAsset({
    type: secondAssetType,
    address: secondAssetAddress || "",
  });

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
  }, [showMenu]);

  useEffect(() => {
    if (marketSupportedAssets?.assets?.length && !firstAssetAddress) {
      setFirstAssetAddress(marketSupportedAssets.assets[2]?.meta?.address || BNK_JETTON_ADDRESS);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marketSupportedAssets]);

  const onSelectTab = (value: string) => {
    setOrderMode(value as MarketModeType);
  };

  const onFirstAssetChange = useCallback((currentValue: string) => {
    setFirstAssetValue(currentValue);
  }, []);

  const onSecondAssetChange = useCallback((currentValue: string) => {
    setSecondAssetValue(currentValue);
  }, []);

  const onAdCreate = useCallback(() => {
    const qS = queryString.stringify({
      firstAssetAddress,
      secondAssetAddress,
      // NOTE: for NFT we need to send 1 token to next step
      firstAssetAmount: firstAssetType === AssetTypes.JETTON ? firstAssetValue : 1,
      secondAssetAmount: secondAssetType === AssetTypes.JETTON ? secondAssetValue : 1,
      firstAssetType,
      secondAssetType,
      orderMode,
    });

    navigate(MarketRoute.confirm + "?" + qS);
  }, [
    navigate,
    firstAssetAddress,
    secondAssetAddress,
    secondAssetValue,
    orderMode,
    firstAssetValue,
    firstAssetType,
    secondAssetType,
  ]);

  const handleFromAssetClick = useCallback(async () => {
    const asset = await promptAsset({
      assetsOverride: getAssetsModalAssets("first"),
      showNfts: orderMode === MarketMode.SELL,
    });

    if (asset) {
      setFirstAssetAddress(asset.address);
      setFirstAssetValue("");
      setFirstAssetType(asset.type);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promptAsset, getAssetsModalAssets]);

  const handleToAssetClick = useCallback(async () => {
    const asset = await promptAsset({
      assetsOverride: getAssetsModalAssets("second"),
      showNfts: orderMode === MarketMode.BUY,
    });

    if (asset) {
      setSecondAssetAddress(asset.address);
      setSecondAssetValue("");
      setSecondAssetType(asset.type);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promptAsset, getAssetsModalAssets]);

  const isEnoughFirstAssetBalance = useMemo(() => {
    if (firstAssetType === AssetTypes.NFT) return !!firstAsset?.balance;

    if (firstAssetValue && +firstAssetValue === 0) return false;

    if (firstAsset?.balance !== undefined && firstAssetValue) {
      if (orderMode === MarketMode.BUY) {
        // NOTE: user can buy any amount of assets
        return true;
      }

      if (orderMode === MarketMode.SELL) {
        // NOTE: user can sell only if he has enough balance
        return firstAsset.balance >= firstAssetValue;
      }

      return false;
    }

    return true;
  }, [firstAsset?.balance, firstAssetValue, orderMode, firstAssetType]);

  const isEnoughSecondAssetBalance = useMemo(() => {
    if (secondAssetType === AssetTypes.NFT) return !!secondAsset?.balance;
    if (secondAssetValue && +secondAssetValue === 0) return false;

    if (secondAsset?.balance !== undefined && secondAssetValue) {
      if (orderMode === MarketMode.BUY) {
        // NOTE: user can buy only for available second assetamount
        return secondAsset.balance >= secondAssetValue;
      }

      if (orderMode === MarketMode.SELL) {
        // NOTE: user can ask for any amount of second asset
        return true;
      }

      return false;
    }

    return true;
  }, [secondAsset?.balance, secondAssetValue, orderMode, secondAssetType]);

  const isOrderValid = useMemo(() => {
    const balancesEnough = isEnoughFirstAssetBalance && isEnoughSecondAssetBalance;
    const assetsSelected = firstAssetAddress && secondAssetAddress;
    const assetsNotTheSame = firstAssetAddress !== secondAssetAddress;
    const firstAssetAmountExists = firstAssetType === AssetTypes.JETTON ? firstAssetValue !== "" : true;
    const secondAssetAmountExists = secondAssetType === AssetTypes.JETTON ? secondAssetValue !== "" : true;
    const amountsExist = firstAssetAmountExists && secondAssetAmountExists;

    return balancesEnough && assetsSelected && assetsNotTheSame && amountsExist;
  }, [
    isEnoughFirstAssetBalance,
    isEnoughSecondAssetBalance,
    firstAssetAddress,
    secondAssetAddress,
    firstAssetValue,
    secondAssetValue,
    firstAssetType,
    secondAssetType,
  ]);

  useEffect(() => {
    if (orderMode === MarketMode.BUY) {
      if (firstAssetType === AssetTypes.NFT) {
        setFirstAssetAddress(NATIVE_TON_ADDRESS);
        setFirstAssetValue("0");
        setFirstAssetType(AssetTypes.JETTON);
      }
    }
    if (orderMode === MarketMode.SELL) {
      if (secondAssetType === AssetTypes.NFT) {
        setSecondAssetAddress(NATIVE_TON_ADDRESS);
        setSecondAssetValue("0");
        setSecondAssetType(AssetTypes.JETTON);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderMode]);

  return (
    <ShowMainButton disabled={!isOrderValid} title={t("CREATE_AD")} onClick={onAdCreate}>
      <CreateOrderPage
        firstAsset={firstAsset}
        firstAssetAmount={firstAssetValue}
        //
        isEnoughFirstAssetBalance={isEnoughFirstAssetBalance}
        isEnoughSecondAssetBalance={isEnoughSecondAssetBalance}
        orderMode={orderMode}
        //
        secondAsset={secondAsset}
        secondAssetAmount={secondAssetValue}
        //
        onFirstAssetAmountChange={onFirstAssetChange}
        onFirstAssetClick={handleFromAssetClick}
        onSecondAssetAmountChange={onSecondAssetChange}
        onSecondAssetClick={handleToAssetClick}
        onSelectTab={onSelectTab}
      />

      {AssetsModalComponent}
    </ShowMainButton>
  );
};
