import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useUtils } from "@telegram-apps/sdk-react";
import { Address } from "@ton/core";
import { useAtomValue, useSetAtom } from "jotai";

import { NftDetailPage } from "@arc/ui/features/wallet/nft-detail-page";

import { type NFTDTO } from "@/api/architecton/useInfinityNFTs";
import { isTmaEnvironmentAtom, showMenuAtom } from "@/atoms/ui";
import { AppRoute } from "@/constants/routes";

export const NftDetail = () => {
  const navigate = useNavigate();
  const setShowMenu = useSetAtom(showMenuAtom);

  const utils = useUtils();
  const isTma = useAtomValue(isTmaEnvironmentAtom);

  const { state } = useLocation();
  const [nft, setNFT] = useState<NFTDTO>();

  useEffect(() => {
    setShowMenu(false);

    return () => {
      setShowMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (state.nft) {
      setNFT(state.nft);
    }
  }, [state.nft]);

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

  const parsedAddresses = useMemo(() => {
    if (nft && nft.meta.details)
      return {
        ownerAddress: Address.parse(nft.meta.details.ownerAddress).toString(),
        nftAddress: Address.parse(nft.meta.details.nftAddress).toString(),
      };
    return undefined;
  }, [nft]);

  return (
    <NftDetailPage
      nft={nft}
      parsedAddresses={parsedAddresses}
      onBrowseClick={onBrowseClick}
      onNFTClick={onNFTClick}
      onOwnerClick={onOwnerClick}
      onSendClick={onSendClick}
    />
  );
};
