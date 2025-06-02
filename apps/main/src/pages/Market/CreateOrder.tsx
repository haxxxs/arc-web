import type { AssetType } from "@/components/Market/useAssetsModal";

import React, { useCallback, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";

import { Address } from "@ton/core";
import { useSetAtom } from "jotai";
import { useQueryState } from "nuqs";
import queryString from "query-string";

import { useTranslation } from "@arc/i18n";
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

import { useTonWallet } from "@arc/sdk";
import { useMarketAsset } from "./useMarketAsset";

export const CreateOrder: React.FC = () => {
  const { t } = useTranslation("market");

  const navigate = useNavigate();
  const activeWallet = useTonWallet();
  const showMenu = useSetAtom(showMenuAtom);

  useTelegramKeyboardFix();

  const { data: marketSupportedAssets } = useMarketSupportedAssets();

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

  const { assets } = useWalletAssets(activeWallet?.address);

  const getAssetsModalAssets = useCallback(
    (assetIndex?: "first" | "second") => {
      const allSupportedAssetAddresses = marketSupportedAssets?.assets.map((asset) => asset.meta?.address || "") || [];

      const userAssetsAddresses = assets.map((asset) => Address.parse(asset.address));

      if (assetIndex === "first") {
        return allSupportedAssetAddresses.filter((asset) =>
          userAssetsAddresses.some((userAssetAddress) => userAssetAddress.equals(Address.parse(asset))),
        );
      }

      return allSupportedAssetAddresses;
    },
    [assets, marketSupportedAssets],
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
      orderMode: "sell",
    });

    navigate(MarketRoute.confirm + "?" + qS);
  }, [
    navigate,
    firstAssetAddress,
    secondAssetAddress,
    secondAssetValue,
    firstAssetValue,
    firstAssetType,
    secondAssetType,
  ]);

  const handleFromAssetClick = useCallback(async () => {
    const asset = await promptAsset({
      assetsOverride: getAssetsModalAssets("first"),
      showNfts: true,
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
      showNfts: false,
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
      return firstAsset.balance >= firstAssetValue;
    }

    return true;
  }, [firstAsset?.balance, firstAssetValue, firstAssetType]);

  const isEnoughSecondAssetBalance = useMemo(() => {
    if (secondAssetType === AssetTypes.NFT) return !!secondAsset?.balance;
    if (secondAssetValue && +secondAssetValue === 0) return false;

    if (secondAsset?.balance !== undefined && secondAssetValue) {
      return true;
    }

    return true;
  }, [secondAsset?.balance, secondAssetValue, secondAssetType]);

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

  return (
    <ShowMainButton hidden={!isOrderValid} title={t("CREATE_AD")} onClick={onAdCreate}>
      <CreateOrderPage
        firstAsset={firstAsset}
        firstAssetAmount={firstAssetValue}
        //
        isEnoughFirstAssetBalance={isEnoughFirstAssetBalance}
        isEnoughSecondAssetBalance={isEnoughSecondAssetBalance}
        //
        secondAsset={secondAsset}
        secondAssetAmount={secondAssetValue}
        //
        onFirstAssetAmountChange={onFirstAssetChange}
        onFirstAssetClick={handleFromAssetClick}
        onSecondAssetAmountChange={onSecondAssetChange}
        onSecondAssetClick={handleToAssetClick}
      />

      {AssetsModalComponent}
    </ShowMainButton>
  );
};
