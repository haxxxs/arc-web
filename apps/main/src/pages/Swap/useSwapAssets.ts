import type { TitanToken } from "@arc/shared/api/titan/useTitanTokens";

import { useMemo } from "react";

import { Address } from "@ton/core";

import { useAssets } from "@arc/shared/api/architecton/useAssets";
import { useTitanTokens } from "@arc/shared/api/titan/useTitanTokens";
import {
  NATIVE_TON_ADDRESS,
  TETHER_USDT_ADDRESS,
} from "@arc/shared/constants/tokens";
import { formatFromNano } from "@arc/shared/utils/format";

interface TitanTokenWithAddress extends TitanToken {
  address: string;
}

export const useSwapAssets = () => {
  const { data: titanTokensMetadata, isLoading: isTitanTokensLoading } =
    useTitanTokens();
  const { data: walletAssetsList, isLoading: isAssetsLoading } = useAssets();

  const assetsList = useMemo(() => {
    if (isTitanTokensLoading || !titanTokensMetadata) return [];

    const titanTokensAddresses = Object.keys(titanTokensMetadata);

    const titanTokensArray = titanTokensAddresses.reduce<
      TitanTokenWithAddress[]
    >((acc, curr) => {
      const tokenWithAddress = { address: curr, ...titanTokensMetadata[curr] };

      return [...acc, tokenWithAddress] as TitanTokenWithAddress[];
    }, []);

    return titanTokensArray;
  }, [titanTokensMetadata, isTitanTokensLoading]);

  const formattedAssetsList = useMemo(
    () =>
      assetsList
        ?.map((titanAsset) => {
          if (titanAsset) {
            const matchingAsset = walletAssetsList?.find(
              (walletAsset) =>
                (walletAsset.asset.type === "native" &&
                  titanAsset.address === NATIVE_TON_ADDRESS) ||
                walletAsset.asset.address === titanAsset.address
            );

            const balanceInUnits =
              (matchingAsset &&
                formatFromNano(matchingAsset.balance, titanAsset.decimals)) ||
              0;

            const assetPrice =
              titanAsset.priceUsd || titanAsset.priceUsd || "0";

            return {
              address: titanAsset.address,
              decimals: titanAsset.decimals,
              name: titanAsset.symbol,
              symbol: titanAsset.symbol,
              image: titanAsset.image,
              price: assetPrice,
              balance: balanceInUnits as number,
              type: matchingAsset?.asset.type || "jetton",
              amountInDollars: Number(balanceInUnits) * Number(assetPrice),
              verified: matchingAsset?.verified || false,
            };
          }
          return null;
        })
        .filter((asset) => asset !== null)
        .sort((a, b) => {
          if (
            Address.parse(a.address).equals(Address.parse(NATIVE_TON_ADDRESS))
          )
            return -1;
          if (
            Address.parse(b.address).equals(Address.parse(NATIVE_TON_ADDRESS))
          )
            return 1;
          if (
            Address.parse(a.address).equals(Address.parse(TETHER_USDT_ADDRESS))
          )
            return -1;
          if (
            Address.parse(b.address).equals(Address.parse(TETHER_USDT_ADDRESS))
          )
            return 1;
          if (a.amountInDollars > b.amountInDollars) return -1;
          if (a.amountInDollars < b.amountInDollars) return 1;

          return 0;
        }),
    [assetsList, walletAssetsList]
  );

  return {
    walletAssetsList,
    assetsList: formattedAssetsList,
    isLoading: isAssetsLoading,
  };
};
