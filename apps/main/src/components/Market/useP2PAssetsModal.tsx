import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { type InfiniteData } from "@tanstack/react-query";

import { type NFTDTO } from "@/api/architecton/useInfinityNFTs";
import { type CoinDTO } from "@/api/architecton/useWalletsInfo";

import { AssetsModal } from "./AssetsModal";

type NFTInfiniteData = InfiniteData<{ nfts: NFTDTO[]; page: number } | undefined, unknown>;
interface AssetsModalInitialProps {
  assets?: CoinDTO[];
  nfts?: NFTInfiniteData;
  title: string;
  hidden?: boolean;
  showResetButton?: boolean;
  loaderComponent?: React.ReactNode;
  onSelect: (asset: CoinDTO | NFTDTO | undefined) => void;
  onNFTSearch?: (searchValue: string) => void;
}

export const useP2PAssetsModal = () => {
  const [initData, setInitData] = useState<AssetsModalInitialProps>({} as AssetsModalInitialProps);
  const [isOpen, setIsOpen] = useState(false);
  const [currentAsset, setCurrentAsset] = useState<CoinDTO>();
  const [currentNFT, setCurrentNFT] = useState<NFTDTO>();
  const [filteredAssets, setFilteredAssets] = useState<CoinDTO[]>();
  const [filteredNFTs, setFilteredNFTs] = useState<NFTInfiniteData>();
  const searchTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(
    () => () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    },
    [searchTimeout],
  );

  const init = (data: AssetsModalInitialProps) => {
    setInitData(data);
    setFilteredAssets(data.assets);
    setFilteredNFTs(data.nfts);
    if (!data.hidden) {
      setIsOpen(true);
    }
  };

  const isNftEnable = useMemo(() => filteredNFTs !== undefined, [filteredNFTs]);

  const openModal = () => {
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
  };

  const onAssetSelect = useCallback(
    (asset: CoinDTO | undefined) => {
      setCurrentNFT(undefined);
      setCurrentAsset(asset);
      initData?.onSelect(asset);
      setIsOpen(false);
    },
    [initData],
  );

  const onNFTSelect = useCallback(
    (nft: NFTDTO) => {
      setCurrentAsset(undefined);
      setCurrentNFT(nft);
      initData?.onSelect(nft);
      setIsOpen(false);
    },
    [initData],
  );

  const data = useMemo(() => ({ currentAsset, currentNFT }), [currentAsset, currentNFT]);

  const onSearch = useCallback(
    (value: string, currentTab: "Assets" | "NFT") => {
      const lowerValue = value.toLowerCase();
      if (currentTab === "Assets") {
        const _filteredAssets = initData?.assets?.filter((asset) =>
          asset.meta?.name.toLowerCase().includes(lowerValue),
        );
        setFilteredAssets(_filteredAssets);
      } else {
        const { onNFTSearch } = initData;
        if (onNFTSearch) {
          if (searchTimeout.current) {
            clearTimeout(searchTimeout.current);
          }
          searchTimeout.current = setTimeout(() => {
            onNFTSearch(value);
          }, 500);
        }
      }
    },
    [initData],
  );

  return {
    init,
    openModal,
    setNfts: setFilteredNFTs,
    AssetsModalComponent: (
      <AssetsModal
        assets={filteredAssets}
        isOpen={isOpen}
        loaderComponent={initData.loaderComponent}
        nfts={filteredNFTs}
        showResetButton={initData?.showResetButton}
        title={initData?.title}
        onAssetSelect={onAssetSelect}
        onClose={closeModal}
        onNFTSelect={onNFTSelect}
        onSearch={onSearch}
      />
    ),
    data,
    isNftEnable,
  };
};
