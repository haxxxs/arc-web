import type { NFTDTO } from "@arc/shared/api/architecton/useInfinityNFTs";
import type { DeDustAsset } from "@arc/shared/api/deDust/useAssetsList";

import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useSetAtom } from "jotai";

import { useTonWallet } from "@arc/sdk";
import { useAssetsList } from "@arc/shared/api/deDust/useAssetsList";
import { AssetsPage } from "@arc/ui/features/wallet/assets-page";
import { List } from "@arc/ui/list";

import { showMenuAtom } from "@/atoms/ui";
import { AssetItem } from "@/components/Wallet/WalletAssetItem";

export const Assets = () => {
  const navigate = useNavigate();
  const setShowMenu = useSetAtom(showMenuAtom);
  const [searchValue, setSearchValue] = useState<string>("");
  const [filteredAssetsList, setFilteredAssetsList] = useState<DeDustAsset[]>();
  const activeWallet = useTonWallet();
  const { data: assetsList, isLoading: isAssetsLoading } = useAssetsList(activeWallet?.address);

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
            {filteredAssetsList.map((asset: DeDustAsset) => (
              <AssetItem
                key={asset.address}
                address={asset.asset.address}
                filterValue={searchValue}
                nanoBalance={asset.balance}
                type={asset.asset.type}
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
