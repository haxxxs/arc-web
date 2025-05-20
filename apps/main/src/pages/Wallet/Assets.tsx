import type { Asset } from "@arc/shared/api/architecton/useAssets";
import type { NFTDTO } from "@arc/shared/api/architecton/useInfinityNFTs";

import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useSetAtom } from "jotai";

import { useAssets } from "@arc/shared/api/architecton/useAssets";
import { AssetsPage } from "@arc/ui/features/wallet/assets-page";
import { List } from "@arc/ui/list";

import { showMenuAtom } from "@/atoms/ui";
import { AssetItem } from "@/components/Wallet/WalletAssetItem";

export const Assets = () => {
  const navigate = useNavigate();
  const setShowMenu = useSetAtom(showMenuAtom);
  const [searchValue, setSearchValue] = useState<string>("");
  const [filteredAssetsList, setFilteredAssetsList] = useState<Asset[]>();
  const { data: assetsList, isLoading: isAssetsLoading } = useAssets();

  useEffect(() => {
    setShowMenu(false);

    return () => {
      setShowMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isAssetsLoading) {
      setFilteredAssetsList(assetsList);
    }
  }, [isAssetsLoading, assetsList]);

  const tabHandler = (tab: "Assets" | "NFT") => {
    if (tab === "NFT") {
      navigate("/nfts", { replace: true });
    }
  };

  const nftClickHandler = useCallback(
    (nft?: NFTDTO) => {
      if (nft) {
        navigate(`/nfts/${nft.meta.address}`, { state: { nft } });
      }
    },
    [navigate],
  );

  const searchHandler = useCallback((value: string) => {
    setSearchValue(value);
  }, []);

  if (isAssetsLoading) {
    return null;
  }

  return (
    <AssetsPage
      assetsList={
        filteredAssetsList && (
          <List className="mb-4">
            {filteredAssetsList.map((asset: Asset) => (
              <AssetItem
                key={asset.address}
                address={asset.asset.address}
                filterValue={searchValue}
                nanoBalance={asset.balance}
                type={asset.asset.type}
                isVerified={asset.verified}
              />
            ))}
          </List>
        )
      }
      currentTab="Assets"
      searchValue={searchValue}
      tabs={["Assets", "NFT"]}
      onNFTClick={nftClickHandler}
      onSearchChange={searchHandler}
      onTabClick={tabHandler}
    />
  );
};
