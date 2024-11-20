import { useCallback, useMemo, useState } from "react";

import { type CoinDTO } from "@/api/architecton/useWalletsInfo";

import { AssetsModal } from "./AssetsModal";

interface AssetsModalInitialProps {
  assets?: CoinDTO[];
  nfts?: any[];
  title: string;
  hidden?: boolean;
  showResetButton?: boolean;
  onSelect: (asset: CoinDTO | undefined) => void;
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
    (asset: CoinDTO | undefined) => {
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

  const data = useMemo(() => ({ currentAsset, currentNFT }), [currentAsset, currentNFT]);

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
        assets={filteredAssets}
        isOpen={isOpen}
        nfts={initData?.nfts}
        title={initData?.title}
        showResetButton={initData?.showResetButton}
        onAssetSelect={onAssetSelect}
        onClose={closeModal}
        onNFTSelect={onNFTSelect}
        onSearch={onSearch}
      />
    ),
    data,
  };
};
