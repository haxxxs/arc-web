import { useState } from "react";

import { CoinDTO } from "@/api/architecton/useWalletsInfo";

import { AssetsModal } from "./AssetsModal";

export const useAssetsModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [assets, setAssets] = useState<any[]>();
  const [nfts, setNfts] = useState<any[]>();

  const open = ({ assets, nfts }: { assets?: any[]; nfts?: any[] }) => {
    if (assets) setAssets(assets);
    if (nfts) setNfts(nfts);
    setIsOpen(true);
  };

  const onClose = () => {
    setIsOpen(false);
  };

  return {
    open,
    AssetsModalComponent: <AssetsModal isOpen={isOpen} assets={assets} nfts={nfts} onClose={onClose} />,
  };
};
