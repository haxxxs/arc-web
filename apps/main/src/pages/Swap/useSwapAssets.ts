import { useMemo } from "react";

import { Address } from "@ton/core";

import { useTonWallet } from "@arc/sdk";
import { useAssetsList } from "@arc/shared/api/deDust/useAssetsList";
import { useAssets as useMarketSupportedAssets } from "@arc/shared/api/market/useAssets";
import { useCombinedMultiAssetDetails } from "@arc/shared/api/stonFi/useAssetDetails";
import { useTitanTokens } from "@arc/shared/api/titan/useTitanTokens";
import { NATIVE_TON_ADDRESS, TETHER_USDT_ADDRESS } from "@arc/shared/constants/tokens";
import { formatFromNano } from "@arc/shared/utils/format";

export const useSwapAssets = () => {
  const activeWallet = useTonWallet();

  const { data: titanTokens, isLoading: isTitanTokensLoading } = useTitanTokens();
  const { data: walletAssetsList, isLoading: isAssetsLoading } = useAssetsList(activeWallet?.address);
  const { data: marketSupportedAssets, isLoading: isMarketSupportAssetsLoading } = useMarketSupportedAssets();

  const assetsList = useMemo(() => {
    if (isMarketSupportAssetsLoading || isTitanTokensLoading) return [];

    const marketAssets = marketSupportedAssets?.assets || [];

    return marketAssets
      .filter((asset) =>
        titanTokens?.some((titanTokenAddr) => Address.parse(titanTokenAddr).equals(Address.parse(asset.meta.address))),
      )
      .map((asset) => asset.meta.address);
  }, [titanTokens, isTitanTokensLoading, isMarketSupportAssetsLoading, marketSupportedAssets]);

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
        .filter((asset) => asset !== null)
        .sort((a, b) => {
          if (Address.parse(a.address).equals(Address.parse(NATIVE_TON_ADDRESS))) return -1;
          if (Address.parse(b.address).equals(Address.parse(NATIVE_TON_ADDRESS))) return 1;
          if (Address.parse(a.address).equals(Address.parse(TETHER_USDT_ADDRESS))) return -1;
          if (Address.parse(b.address).equals(Address.parse(TETHER_USDT_ADDRESS))) return 1;
          if (a.amountInDollars > b.amountInDollars) return -1;
          if (a.amountInDollars < b.amountInDollars) return 1;

          return 0;
        }),
    [multiAsset, walletAssetsList],
  );

  return {
    walletAssetsList,
    assetsList: formattedAssetsList,
    isLoading: isAssetsLoading || isMarketSupportAssetsLoading || isMultiAssetLoading,
  };
};
