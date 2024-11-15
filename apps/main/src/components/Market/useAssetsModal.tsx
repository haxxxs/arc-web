import { useCallback, useMemo, useState } from "react";

import { CoinDTO } from "@/api/architecton/useWalletsInfo";

import { AssetsModal } from "./AssetsModal";

interface AssetsModalInitialProps {
  assets?: CoinDTO[];
  nfts?: any[];
  title: string;
  hidden?: boolean;
  onSelect: (asset: CoinDTO) => void;
}

export const useAssetsModal = () => {
  const [initData, setInitData] = useState<AssetsModalInitialProps>({} as AssetsModalInitialProps);
  const [isOpen, setIsOpen] = useState(false);
  const [currentAsset, setCurrentAsset] = useState<CoinDTO>();
  const [currentNFT, setCurrentNFT] = useState<any>();
  const [filteredAssets, setFilteredAssets] = useState<any[]>();

  const init = (data: AssetsModalInitialProps) => {
    setInitData(data);
    setFilteredAssets(data.assets);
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
    (asset: CoinDTO) => {
      setCurrentAsset(asset);
      initData?.onSelect(asset);
      setIsOpen(false);
    },
    [initData],
  );

  const onNFTSelect = useCallback(
    (nft: any) => {
      setCurrentNFT(nft);
      initData?.onSelect(nft);
      setIsOpen(false);
    },
    [initData],
  );

  const data = useMemo(() => {
    return { currentAsset, currentNFT };
  }, [currentAsset, currentNFT]);

  const onSearch = useCallback(
    (value: string) => {
      const lowerValue = value.toLowerCase();
      const filteredAssets = initData?.assets?.filter((asset) => asset.meta?.name.toLowerCase().includes(lowerValue));
      setFilteredAssets(filteredAssets);
    },
    [initData],
  );

  return {
    init,
    openModal,
    AssetsModalComponent: (
      <AssetsModal
        isOpen={isOpen}
        assets={filteredAssets}
        nfts={initData?.nfts}
        onClose={closeModal}
        onSearch={onSearch}
        onAssetSelect={onAssetSelect}
        onNFTSelect={onNFTSelect}
        title={initData?.title}
      />
    ),
    data,
  };
};
