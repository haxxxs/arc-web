import React, { useCallback, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";

import { Address } from "@ton/core";
import { useSetAtom } from "jotai";
import { useQueryState } from "nuqs";
import queryString from "query-string";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { CreateOrderPage } from "@arc/ui/features/market/create-order-page";

import { useAssets as useMarketSupportedAssets } from "@/api/market/useAssets";
import { useAssetDetails } from "@/api/stonFi/useAssetDetails";
import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { useAssetsModal } from "@/components/Market/useAssetsModal";
import { MarketRoute } from "@/constants/routes";
import { BNK_JETTON_ADDRESS, NATIVE_TON_ADDRESS } from "@/constants/tokens";
import { useWalletAssets } from "@/hooks/useWalletAssets";
import { isValidAddress } from "@/utils/isValidAddress";

export const MarketMode = {
  BUY: "buy",
  SELL: "sell",
} as const;

type MarketModeType = (typeof MarketMode)[keyof typeof MarketMode];

export const CreateOrder: React.FC = () => {
  const { t } = useTranslation("market");

  const navigate = useNavigate();

  const showMenu = useSetAtom(showMenuAtom);

  const { data: marketSupportedAssets, isLoading: isAssetsLoading } = useMarketSupportedAssets();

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

  // -------------------------------------------------------------------------------------------------------------------
  // FULL REFACTOR

  const activeWallet = useTonWallet();
  const { assets } = useWalletAssets(activeWallet?.address);

  const getAssetsModalAssets = useCallback(
    (assetIndex?: "first" | "second") => {
      const allSupportedAssetAddresses = marketSupportedAssets?.assets.map((asset) => asset.meta?.address || "") || [];

      const userAssetsAddresses = assets.map((asset) => Address.parse(asset.address).toString());

      if (orderMode === MarketMode.BUY && assetIndex === "second") {
        return allSupportedAssetAddresses.filter((asset) =>
          userAssetsAddresses.includes(Address.parse(asset).toString()),
        );
      }

      if (orderMode === MarketMode.SELL && assetIndex === "first") {
        return allSupportedAssetAddresses.filter((asset) =>
          userAssetsAddresses.includes(Address.parse(asset).toString()),
        );
      }

      return allSupportedAssetAddresses;
    },
    [orderMode, assets, marketSupportedAssets],
  );

  const { promptAsset, AssetsModalComponent } = useAssetsModal({
    assetsAddresses: getAssetsModalAssets(),
  });

  // nft and assets modal. need to fetch this shit by default
  // const { data: walletNFTs, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfinityNFTs();
  // const { LoaderComponent } = useInfinityScroll({ fetchNextPage, hasNextPage, isFetchingNextPage });

  // -------------------------------------------------------------------------------------------------------------------

  const { data: firstAsset, isPending: isFirstAssetPending } = useAssetDetails(firstAssetAddress || "");
  const { data: secondAsset, isPending: isSecondAssetPending } = useAssetDetails(secondAssetAddress || "");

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

  const firstAssetFormatted = useMemo(
    () => ({
      type: "jetton",
      asset: firstAsset?.asset,
      balance: firstAssetAddress
        ? assets.find((userAsset) => Address.parse(userAsset.address).equals(Address.parse(firstAssetAddress)))?.balance
        : "",
      isLoading: isAssetsLoading || isFirstAssetPending,
      isNotSupported: !marketSupportedAssets?.assets.some((asset) => {
        if (!asset.meta?.address || !firstAssetAddress) return false;
        return Address.parse(asset.meta?.address).equals(Address.parse(firstAssetAddress));
      }),
    }),
    [firstAsset, assets, firstAssetAddress, isFirstAssetPending, isAssetsLoading, marketSupportedAssets],
  );

  const secondAssetFormatted = useMemo(
    () => ({
      type: "jetton",
      asset: secondAsset?.asset,
      balance: secondAssetAddress
        ? assets.find((userAsset) => Address.parse(userAsset.address).equals(Address.parse(secondAssetAddress)))
            ?.balance
        : "",
      isLoading: isAssetsLoading || isSecondAssetPending,
      isNotSupported: !marketSupportedAssets?.assets.some((asset) => {
        if (!asset.meta?.address || !secondAssetAddress) return false;
        return Address.parse(asset.meta?.address).equals(Address.parse(secondAssetAddress));
      }),
    }),
    [secondAsset, assets, secondAssetAddress, isSecondAssetPending, isAssetsLoading, marketSupportedAssets],
  );

  const onAdCreate = useCallback(() => {
    const qS = queryString.stringify({
      firstAssetAddress,
      secondAssetAddress,
      firstAssetAmount: firstAssetValue,
      secondAssetAmount: secondAssetValue,
      firstAssetType: firstAssetFormatted?.type,
      secondAssetType: secondAssetFormatted.type,
      orderMode,
    });
    console.log(MarketRoute.confirm + qS);
    navigate(MarketRoute.confirm + "?" + qS);
  }, [
    navigate,
    firstAssetAddress,
    secondAssetAddress,
    secondAssetValue,
    orderMode,
    firstAssetValue,
    firstAssetFormatted,
    secondAssetFormatted,
  ]);

  // TODO if secondAssetAddress or firstAssetAddress is not exist in marketSupportedAssets, show error, disable button

  const handleFromAssetClick = useCallback(async () => {
    const asset = await promptAsset(undefined, undefined, getAssetsModalAssets("first"));

    if (asset) {
      setFirstAssetAddress(asset.address);
      setFirstAssetValue("");
    }
  }, [promptAsset, setFirstAssetAddress, getAssetsModalAssets]);

  const handleToAssetClick = useCallback(async () => {
    const asset = await promptAsset(undefined, undefined, getAssetsModalAssets("second"));

    if (asset) {
      setSecondAssetAddress(asset.address);
      setSecondAssetValue("");
    }
  }, [promptAsset, setSecondAssetAddress, getAssetsModalAssets]);

  const isEnoughFirstAssetBalance = useMemo(() => {
    if (firstAssetValue && +firstAssetValue === 0) return false;

    if (firstAssetFormatted.balance !== undefined && firstAssetValue) {
      if (orderMode === MarketMode.BUY) {
        // NOTE: user can buy any amount of assets
        return true;
      }

      if (orderMode === MarketMode.SELL) {
        // NOTE: user can sell only if he has enough balance
        return firstAssetFormatted.balance >= firstAssetValue;
      }

      return false;
    }

    return true;
  }, [firstAssetFormatted.balance, firstAssetValue, orderMode]);

  const isEnoughSecondAssetBalance = useMemo(() => {
    if (secondAssetValue && +secondAssetValue === 0) return false;

    if (secondAssetFormatted.balance !== undefined && secondAssetValue) {
      if (orderMode === MarketMode.BUY) {
        // NOTE: user can buy only for available second assetamount
        return secondAssetFormatted.balance >= secondAssetValue;
      }

      if (orderMode === MarketMode.SELL) {
        // NOTE: user can ask for any amount of second asset
        return true;
      }

      return false;
    }

    return true;
  }, [secondAssetFormatted.balance, secondAssetValue, orderMode]);

  const isOrderValid = useMemo(() => {
    const balancesEnough = isEnoughFirstAssetBalance && isEnoughSecondAssetBalance;
    const assetsSelected = firstAssetAddress && secondAssetAddress;
    const assetsNotTheSame = firstAssetAddress !== secondAssetAddress;
    const amountsExist = firstAssetValue !== "" && secondAssetValue !== "";

    return balancesEnough && assetsSelected && assetsNotTheSame && amountsExist;
  }, [
    isEnoughFirstAssetBalance,
    isEnoughSecondAssetBalance,
    firstAssetAddress,
    secondAssetAddress,
    firstAssetValue,
    secondAssetValue,
  ]);

  return (
    <ShowMainButton hidden={!isOrderValid} title={t("CREATE_AD")} onClick={onAdCreate}>
      <CreateOrderPage
        firstAsset={firstAssetFormatted}
        firstAssetAmount={firstAssetValue}
        //
        isEnoughFirstAssetBalance={isEnoughFirstAssetBalance}
        isEnoughSecondAssetBalance={isEnoughSecondAssetBalance}
        orderMode={orderMode}
        //
        secondAsset={secondAssetFormatted}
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
