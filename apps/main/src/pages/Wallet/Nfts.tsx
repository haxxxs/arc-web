import type { NFTDTO } from "@arc/shared/api/architecton/useInfinityNFTs";

import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useSetAtom } from "jotai";

import { useTonWallet } from "@arc/sdk";
import { useInfinityNFTs } from "@arc/shared/api/architecton/useInfinityNFTs";
import { AssetsPage } from "@arc/ui/features/wallet/assets-page";

import { showMenuAtom } from "@/atoms/ui";
import { useInfinityScroll } from "@/hooks/useInfinityScroll";
import { useDelay } from "@/utils/hooks/useDelay";

export const Nfts = () => {
  const navigate = useNavigate();
  const setShowMenu = useSetAtom(showMenuAtom);
  const [searchValue, setSearchValue] = useState<string>("");
  const [debouncedSearchValue, setDebouncedSearchValue] = useState<string>("");

  const activeWallet = useTonWallet();

  // TODO: refactor, delete this
  const delay = useDelay();

  const {
    data: walletNFTs,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfinityNFTs(debouncedSearchValue, activeWallet?.address);

  const { LoaderComponent } = useInfinityScroll({
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  });

  useEffect(() => {
    setShowMenu(false);

    return () => {
      setShowMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tabHandler = (tab: "Assets" | "NFT") => {
    if (tab === "Assets") {
      navigate("/assets");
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

  const searchHandler = useCallback(
    (value: string) => {
      setSearchValue(value);
      delay(() => setDebouncedSearchValue(value), 500);
    },
    [delay],
  );

  return (
    <AssetsPage
      currentTab="NFT"
      loaderComponent={LoaderComponent}
      searchValue={searchValue}
      tabs={["NFT", "Assets"]}
      walletNFTs={walletNFTs}
      onNFTClick={nftClickHandler}
      onSearchChange={searchHandler}
      onTabClick={tabHandler}
    />
  );
};
