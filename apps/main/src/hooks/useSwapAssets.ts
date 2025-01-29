import { useMemo } from "react";

import { useTonWallet } from "@arc/sdk";

import { useAssetsList } from "@/api/deDust/useAssetsList";
import { useAssets as useMarketSupportedAssets } from "@/api/market/useAssets";
import { useCombinedMultiAssetDetails } from "@/api/stonFi/useAssetDetails";
import { useTitanTokens } from "@/api/titan/useTitanTokens";
import { NATIVE_TON_ADDRESS } from "@/constants/tokens";
import { formatFromNano } from "@/utils/format";

export const useSwapAssets = () => {
  const activeWallet = useTonWallet();

  const { data: titanTokens, isLoading: isTitanTokensLoading } = useTitanTokens();
  const { data: walletAssetsList, isLoading: isAssetsLoading } = useAssetsList(activeWallet?.address);
  const { data: marketSupportedAssets, isLoading: isMarkteSupportAssetsLoading } = useMarketSupportedAssets();

  const assetsList = useMemo(() => {
    if (!titanTokens) return [];

    const marketAssets = marketSupportedAssets?.assets || [];

    return titanTokens.filter((titanAsset) =>
      marketAssets.find((marketAsset) => marketAsset.meta?.address === titanAsset),
    );
  }, [titanTokens, marketSupportedAssets]);

  const { data: multiAsset, isLoading: isMultiAssetLoading } = useCombinedMultiAssetDetails(assetsList);

  const formattedAssetsList = useMemo(
    () =>
      multiAsset
        ?.map((assetQuery) => {
          if (assetQuery) {
            const matchingAsset = walletAssetsList?.find(
              (assetItem) =>
                (assetItem.asset.type === "native" && assetQuery.asset.contract_address === NATIVE_TON_ADDRESS) ||
                assetItem.asset.address === assetQuery.asset.contract_address,
            );
            const balanceInUnits =
              (matchingAsset && formatFromNano(matchingAsset.balance, assetQuery.asset.decimals)) || 0;
            const assetPrice = assetQuery.asset.dex_price_usd || assetQuery.asset.third_party_price_usd || "0";

            return {
              address: assetQuery.asset.contract_address,
              decimals: assetQuery.asset.decimals,
              name: assetQuery.asset.display_name,
              symbol: assetQuery.asset.symbol,
              image: assetQuery.asset.image_url,
              price: assetPrice,
              balance: balanceInUnits as number,
              type: matchingAsset?.asset.type || "jetton",
              amountInDollars: Number(balanceInUnits) * Number(assetPrice),
            };
          }
          return null;
        })
        .filter((asset) => asset !== null),
    [multiAsset, walletAssetsList],
  );

  return {
    walletAssetsList,
    assetsList: formattedAssetsList,
    isLoading: isTitanTokensLoading || isAssetsLoading || isMarkteSupportAssetsLoading || isMultiAssetLoading,
  };
};
