import type { TitanTokens } from "@/api/titan/useTitanAssetsList";

import { useMemo } from "react";

import { useTonWallet } from "@arc/sdk";

import { useAssetsList } from "@/api/deDust/useAssetsList";
import { useAssets as useMarketSupportedAssets } from "@/api/market/useAssets";
import { useCombinedMultiAssetDetails } from "@/api/stonFi/useAssetDetails";
import { useTitanAssetsList } from "@/api/titan/useTitanAssetsList";
import { NATIVE_TON_ADDRESS } from "@/constants/tokens";

export interface TitanAsset extends TitanTokens {
  balance: string;
  type: "native" | "jetton";
}

export const useSwapAssets = () => {
  const activeWallet = useTonWallet();

  const { data: titanAssetsList, isLoading: isTitanAssetsLoading } = useTitanAssetsList(activeWallet?.address);
  const { data: walletAssetsList, isLoading: isAssetsLoading } = useAssetsList(activeWallet?.address);
  const { data: marketSupportedAssets, isLoading: isMarkteSupportAssetsLoading } = useMarketSupportedAssets();

  const assetsList = useMemo(() => {
    if (!titanAssetsList) return [];

    const marketAssets = marketSupportedAssets?.assets || [];

    return titanAssetsList.filter((titanAsset) =>
      marketAssets.find((marketAsset) => marketAsset.meta?.address === titanAsset),
    );
  }, [titanAssetsList, marketSupportedAssets]);

  const { data: multiAsset, isLoading: isMultiAssetLoading } = useCombinedMultiAssetDetails(assetsList as string[]);

  const formattedAssetsList: TitanAsset[] = useMemo(
    () =>
      multiAsset
        ?.map((assetQuery) => {
          if (assetQuery) {
            const matchingAsset = walletAssetsList?.find(
              (assetItem) =>
                (assetItem.asset.type === "native" && assetQuery.asset.contract_address === NATIVE_TON_ADDRESS) ||
                assetItem.asset.address === assetQuery.asset.contract_address,
            );
            const {
              contract_address: address,
              display_name: name,
              symbol,
              decimals,
              image_url: image,
              dex_price_usd: priceUsd,
              dex_usd_price: usdPrice,
            } = assetQuery.asset;

            return matchingAsset
              ? ({
                  address,
                  name,
                  symbol,
                  decimals,
                  image,
                  priceUsd: priceUsd || usdPrice,
                  balance: matchingAsset.balance,
                  type: matchingAsset.asset.type,
                } as TitanAsset)
              : ({
                  address,
                  name,
                  symbol,
                  decimals,
                  image,
                  priceUsd: priceUsd || usdPrice,
                  type: "jetton",
                } as TitanAsset);
          }
          return null;
        })
        .filter((asset) => asset !== null),
    [multiAsset, walletAssetsList],
  );

  return {
    walletAssetsList,
    assetsList: formattedAssetsList,
    isLoading: isTitanAssetsLoading || isAssetsLoading || isMarkteSupportAssetsLoading || isMultiAssetLoading,
  };
};
