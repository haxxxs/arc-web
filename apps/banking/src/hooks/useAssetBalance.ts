import { useMemo } from "react";

import { useTonAddress } from "@tonconnect/ui-react";

import { useAssetsList } from "@arc/shared/api/deDust/useAssetsList";

import { NATIVE_TON_ADDRESS } from "@/constants/tokens";

export const useAssetBalance = (assetAddress: string | undefined) => {
  const address = useTonAddress();
  const { data: assetsData } = useAssetsList(address);

  const assetBalancesMap = useMemo(
    () =>
      assetsData?.reduce(
        (acc, asset) => {
          if (asset.asset.type === "native") {
            acc[NATIVE_TON_ADDRESS] = asset.balance;
            return acc;
          }
          acc[asset.asset.address] = asset.balance;
          return acc;
        },
        {} as Record<string, string>,
      ) || {},
    [assetsData],
  );

  return assetBalancesMap[assetAddress || NATIVE_TON_ADDRESS];
};
