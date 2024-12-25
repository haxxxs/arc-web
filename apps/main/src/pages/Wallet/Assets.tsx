import type { NFTDTO } from "@/api/architecton/useInfinityNFTs";
import type { DeDustAsset } from "@/api/deDust/useAssetsList";

import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useSetAtom } from "jotai";

import { useTonWallet } from "@arc/sdk";
import { AssetsPage } from "@arc/ui/features/wallet/assets-page";
import { List } from "@arc/ui/list";

import { useInfinityNFTs } from "@/api/architecton/useInfinityNFTs";
import { useAssetsList } from "@/api/deDust/useAssetsList";
import { showMenuAtom } from "@/atoms/ui";
import { AssetItem } from "@/components/Wallet/WalletAssetItem";
import { useInfinityScroll } from "@/hooks/useInfinityScroll";
import { useDelay } from "@/utils/hooks/useDelay";

type TabType = "Assets" | "NFT";

export const Assets = () => {
  const navigate = useNavigate();
  const setShowMenu = useSetAtom(showMenuAtom);
  const [tabs, setTabs] = useState<TabType[]>(["Assets", "NFT"]);
  const [searchValue, setSearchValue] = useState<string>("");
  const [debouncedSearchValue, setDebouncedSearchValue] = useState<string>("");
  const [currentTab, setCurrentTab] = useState<"Assets" | "NFT">("Assets");
  const activeWallet = useTonWallet();
  const { data: assetsList, isLoading: isAssetsLoading } = useAssetsList(activeWallet?.address);

  const delay = useDelay();

  const { data: walletNFTs, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfinityNFTs(debouncedSearchValue);

  const { LoaderComponent } = useInfinityScroll({ fetchNextPage, hasNextPage, isFetchingNextPage });

  useEffect(() => {
    setShowMenu(false);
    setCurrentTab("Assets");

    return () => {
      setShowMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tabHandler = (tab: "Assets" | "NFT") => {
    if (currentTab === tab) {
      return;
    }
    const sortedTabs = tabs.sort((a) => (a === tab ? -1 : 1));
    setCurrentTab(tab);
    setTabs(sortedTabs);
    setSearchValue("");
  };

  const nftClickHandler = useCallback(
    (nft?: NFTDTO) => {
      if (nft) {
        navigate(`nft/${nft.meta.address}/`, { state: { nft } });
      }
    },
    [navigate],
  );

  const searchHandler = useCallback(
    (value: string) => {
      setSearchValue(value);
      if (currentTab === "NFT") {
        delay(() => setDebouncedSearchValue(value), 500);
      }
    },
    [currentTab, delay],
  );

  if (isAssetsLoading) {
    return null;
  }

  return (
    <AssetsPage
      assetsList={
        currentTab === "Assets" &&
        assetsList && (
          <List>
            {assetsList.map((asset: DeDustAsset) => (
              <AssetItem
                key={asset.address}
                address={asset.asset.address}
                nanoBalance={asset.balance}
                type={asset.asset.type}
              />
            ))}
          </List>
        )
      }
      currentTab={currentTab}
      loaderComponent={LoaderComponent}
      searchValue={searchValue}
      tabs={tabs}
      walletNFTs={walletNFTs}
      onNFTClick={nftClickHandler}
      onSearchChange={searchHandler}
      onTabClick={tabHandler}
    />
  );
};
