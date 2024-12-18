import { useCallback, useMemo, useState } from "react";

import { type CoinDTO } from "@/api/architecton/useWalletsInfo";
import { type NFTDTO } from "@/api/market/useNFTs";

import { AssetsModal } from "./AssetsModal";

interface AssetsModalInitialProps {
  assets?: CoinDTO[];
  nfts?: NFTDTO[];
  title: string;
  hidden?: boolean;
  showResetButton?: boolean;
  onSelect: (asset: CoinDTO | NFTDTO | undefined) => void;
}

export const useP2PAssetsModal = () => {
  const [initData, setInitData] = useState<AssetsModalInitialProps>({} as AssetsModalInitialProps);
  const [isOpen, setIsOpen] = useState(false);
  const [currentAsset, setCurrentAsset] = useState<CoinDTO>();
  const [currentNFT, setCurrentNFT] = useState<NFTDTO>();
  const [filteredAssets, setFilteredAssets] = useState<CoinDTO[]>();
  const [filteredNFTs, setFilteredNFTs] = useState<NFTDTO[]>();

  const init = (data: AssetsModalInitialProps) => {
    setInitData(data);
    setFilteredAssets(data.assets);
    setFilteredNFTs(data.nfts);
    if (!data.hidden) {
      setIsOpen(true);
    }
  };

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
        const _filteredNFTs = initData?.nfts?.filter((nft) => nft.meta?.name.toLowerCase().includes(lowerValue));
        setFilteredNFTs(_filteredNFTs);
      }
    },
    [initData],
  );

  return {
    init,
    openModal,
    AssetsModalComponent: (
      <AssetsModal
        assets={filteredAssets}
        isOpen={isOpen}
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
  };
};
