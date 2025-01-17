import { useCallback, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import { useParams } from "react-router-dom";

import { useHapticFeedback, useUtils } from "@telegram-apps/sdk-react";
import { Address } from "@ton/core";
import { useAtomValue, useSetAtom } from "jotai";

import { useTranslation } from "@arc/i18n";
import { NftDetailPage } from "@arc/ui/features/wallet/nft-detail-page";

import { useNFTDetails } from "@/api/architecton/useNFTDetails";
import { isTmaEnvironmentAtom, showMenuAtom } from "@/atoms/ui";
import { PageLoader } from "@/components/Loader";

export const NftDetail = () => {
  const { t } = useTranslation("wallet");
  const haptic = useHapticFeedback();

  const setShowMenu = useSetAtom(showMenuAtom);

  const { address = "" } = useParams<{ address: string }>();
  const { data: nft, isPending } = useNFTDetails(address);

  const utils = useUtils();
  const isTma = useAtomValue(isTmaEnvironmentAtom);

  useEffect(() => {
    setShowMenu(false);

    return () => {
      setShowMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSendClick = useCallback(() => {
    haptic.impactOccurred("medium");
    toast.error(t("ERRORS.COMING_SOON"));
  }, [haptic, t]);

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

  if (isPending) {
    return <PageLoader />;
  }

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
