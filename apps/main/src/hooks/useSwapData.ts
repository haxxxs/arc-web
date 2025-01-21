import type { TitanTokens } from "@/api/titan/useTitanAssetsList";

import { useMemo } from "react";

import { useQueryState } from "nuqs";

import { useTonWallet } from "@arc/sdk";

import { useAssetsList } from "@/api/deDust/useAssetsList";
import { useAssets as useMarketSupportedAssets } from "@/api/market/useAssets";
import { useTitanAssetsList } from "@/api/titan/useTitanAssetsList";
import { NATIVE_TON_ADDRESS } from "@/constants/tokens";

export interface TitanAsset extends TitanTokens {
  balance: string;
  type: "native" | "jetton";
}

export const useSwapData = () => {
  const activeWallet = useTonWallet();

  const { data: titanAssetsList, isLoading: isTitanAssetsLoading } = useTitanAssetsList(activeWallet?.address);
  const { data: walletAssetsList, isLoading: isAssetsLoading } = useAssetsList(activeWallet?.address);
  const { data: marketSupportedAssets } = useMarketSupportedAssets();

  const [sendAssetAddress, setSendAssetAddress] = useQueryState("send", {
    defaultValue: "",
    throttleMs: 320,
  });

  const [receiveAssetAddress, setReceiveAssetAddress] = useQueryState("receive", {
    defaultValue: "",
    throttleMs: 320,
  });

  const [sendAmount, setSendAmount] = useQueryState("sendAmount", {
    defaultValue: "0",
    throttleMs: 320,
  });

  const [receiveAmount, setReceiveAmount] = useQueryState("receiveAmount", {
    defaultValue: "0",
    throttleMs: 320,
  });

  const assetsList = useMemo(() => {
    if (!titanAssetsList) return [];

    const marketAssets = marketSupportedAssets?.assets || [];

    return titanAssetsList
      .filter((a) => marketAssets.find((marketAsset) => marketAsset.meta?.address === a.address))
      .map((a) => {
        const matchingAsset = walletAssetsList?.find(
          (assetItem) =>
            (assetItem.asset.type === "native" && a.address === NATIVE_TON_ADDRESS) ||
            assetItem.asset.address === a.address,
        );

        return matchingAsset ? { ...a, balance: matchingAsset.balance, type: matchingAsset.asset.type } : a;
      }) as TitanAsset[];
  }, [titanAssetsList, walletAssetsList, marketSupportedAssets]);

  const sendAsset = useMemo(
    () =>
      assetsList.find((_asset) => (sendAssetAddress ? _asset.address === sendAssetAddress : _asset.type === "native")),
    [assetsList, sendAssetAddress],
  );

  const receiveAsset = useMemo(
    () =>
      assetsList.find((_asset) =>
        receiveAssetAddress ? _asset.address === receiveAssetAddress : _asset.type !== "native",
      ),
    [assetsList, receiveAssetAddress],
  );

  return {
    assetsList,
    sendAsset,
    receiveAsset,
    sendAmount,
    receiveAmount,
    setSendAmount,
    setReceiveAmount,
    setSendAssetAddress,
    setReceiveAssetAddress,
    isLoading: isTitanAssetsLoading || isAssetsLoading,
  };
};
