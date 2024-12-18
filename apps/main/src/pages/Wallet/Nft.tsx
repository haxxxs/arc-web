import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useUtils } from "@telegram-apps/sdk-react";
import { useAtomValue, useSetAtom } from "jotai";

import { NftDetailPage } from "@arc/ui/features/wallet/nft-detail-page";

import { mockInfinityNfts } from "@/api/architecton/useInfinityNFTs";
import { type NFTDTO } from "@/api/market/useNFTs";
import { isTmaEnvironmentAtom, showMenuAtom } from "@/atoms/ui";
import { AppRoute } from "@/constants/routes";

export const NFTPage = () => {
  const { address } = useParams();
  const navigate = useNavigate();
  const setShowMenu = useSetAtom(showMenuAtom);

  const utils = useUtils();
  const isTma = useAtomValue(isTmaEnvironmentAtom);

  const [nft, setNFT] = useState<NFTDTO>();

  useEffect(() => {
    setShowMenu(false);

    return () => {
      setShowMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (address) {
      const { nfts: mockNfts } = mockInfinityNfts;
      const _nft = mockNfts.find((mockNft) => mockNft.meta.address === address);
      setNFT(_nft);
    }
  }, [address]);

  const onSendClick = useCallback(
    (nftAddress?: string) => {
      if (nftAddress) {
        navigate(`${AppRoute.send}?assetAddress=${nftAddress}`);
      }
    },
    [navigate],
  );

  const onBrowseClick = useCallback(
    (nftAddress?: string) => {
      if (!nftAddress) {
        return;
      }
      const url = `https://tonviewer.com/${nftAddress}?section=nft`;
      if (isTma) {
        utils.openLink(url);
      } else {
        window.open(url, "__blank");
      }
    },
    [isTma, utils],
  );

  const onOwnerClick = useCallback(
    (ownerUrl?: string) => {
      if (ownerUrl) {
        if (isTma) {
          utils.openLink(ownerUrl);
        } else {
          window.open(ownerUrl, "__blank");
        }
      }
    },
    [isTma, utils],
  );

  const onNFTClick = useCallback(
    (nftUrl?: string) => {
      if (nftUrl) {
        if (isTma) {
          utils.openLink(nftUrl);
        } else {
          window.open(nftUrl, "__blank");
        }
      }
    },
    [isTma, utils],
  );

  return (
    <NftDetailPage
      nft={nft}
      onBrowseClick={onBrowseClick}
      onNFTClick={onNFTClick}
      onOwnerClick={onOwnerClick}
      onSendClick={onSendClick}
    />
  );
};
