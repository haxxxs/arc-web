import type { AssetType } from "@/components/Market/useAssetsModal";

import { useMemo } from "react";

import { Address } from "@ton/core";

import { useTonWallet } from "@arc/sdk";
import { useNFTDetails } from "@arc/shared/api/architecton/useNFTDetails";
import { useAssets as useMarketSupportedAssets } from "@arc/shared/api/market/useAssets";
import { useAssetDetails } from "@arc/shared/api/stonFi/useAssetDetails";
import { useWalletAssets } from "@arc/shared/hooks/useWalletAssets";

import { AssetTypes } from "@/components/Market/useAssetsModal";

export interface MarketAsset {
  type: AssetType;
  address: string;
  title?: string;
  description?: string;
  image?: string;
  balance?: string | number | undefined;
  isLoading?: boolean;
  isNotSupported?: boolean;
}

export const useMarketAsset = ({
  type,
  address,
}: {
  type: AssetType;
  address: string;
}) => {
  const activeWallet = useTonWallet();
  const { assets } = useWalletAssets();
  const { data: marketSupportedAssets, isLoading: isAssetsLoading } =
    useMarketSupportedAssets();
  const { data: asset, isPending: isAssetPending } = useAssetDetails(
    type === AssetTypes.NFT ? "" : address
  );
  const { data: nft, isPending: isNftPending } = useNFTDetails(
    type === AssetTypes.NFT ? address : ""
  );

  const formattedAsset: MarketAsset = useMemo(() => {
    if (!activeWallet)
      throw new Error("LogicError: Creating order without active wallet");

    if (type === AssetTypes.NFT) {
      if (!nft) return { type, address, isLoading: true };

      return {
        type: AssetTypes.NFT,
        title: nft.meta.name,
        description: nft.meta.collection.name,
        address,
        image: nft.meta.image,
        balance: Address.parse(nft.meta.details.ownerAddress).equals(
          Address.parse(activeWallet.address)
        )
          ? 1
          : 0,
        isLoading: isAssetsLoading || isNftPending,
        isNotSupported: false,
      };
    }

    if (type === AssetTypes.JETTON) {
      if (!asset) return { type, address, isLoading: true };

      return {
        type: AssetTypes.JETTON,
        title: asset.asset.display_name,
        description: asset.asset.symbol,
        address,
        image: asset.asset.image_url,
        balance: address
          ? assets.find((userAsset) =>
              Address.parse(userAsset.address).equals(Address.parse(address))
            )?.balance
          : "",
        isLoading: isAssetsLoading || isAssetPending,
        isNotSupported: !marketSupportedAssets?.assets.some(
          (marketSupportedAsset) => {
            if (!marketSupportedAsset.meta?.address || !address) return false;
            return Address.parse(marketSupportedAsset.meta?.address).equals(
              Address.parse(address)
            );
          }
        ),
      };
    }

    return { type, address, isNotSupported: true };
  }, [
    activeWallet,
    address,
    asset,
    assets,
    isAssetPending,
    isAssetsLoading,
    isNftPending,
    marketSupportedAssets?.assets,
    nft,
    type,
  ]);

  const isLoading = type === AssetTypes.JETTON ? isAssetPending : isNftPending;

  return { data: formattedAsset, isLoading };
};
