import { useCallback, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";

import { hapticFeedback } from "@telegram-apps/sdk-react";
import { Address } from "@ton/core";
import { useSetAtom } from "jotai";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { useNFTDetails } from "@arc/shared/api/architecton/useNFTDetails";
import { NftDetailPage } from "@arc/ui/features/wallet/nft-detail-page";
import { PageLoader } from "@arc/ui/loader";

import { showMenuAtom } from "@/atoms/ui";
import { AppRoute } from "@/constants/routes";
import { serializeSendParams } from "@/utils/serialize";
import { usePlatformFeature } from "@/hooks/platform";

export const NftDetail = () => {
  const { t } = useTranslation("wallet");
  const navigate = useNavigate();
  const lp = usePlatformFeature();
  const { openLink } = lp;

  const setShowMenu = useSetAtom(showMenuAtom);
  const wallet = useTonWallet();
  const { address = "" } = useParams<{ address: string }>();
  const { data: nft, isPending } = useNFTDetails(address);

  useEffect(() => {
    setShowMenu(false);

    return () => {
      setShowMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSendClick = useCallback(() => {
    hapticFeedback.impactOccurred("medium");
    navigate(
      `${AppRoute.send}${serializeSendParams({ assetAddress: address, toAddress: undefined, amount: "1", isNFT: true })}`,
    );
  }, [navigate, address]);

  const onBrowseClick = useCallback(() => {
    const nftAddress = nft?.meta?.details?.nftAddress;

    if (!nftAddress) {
      toast.error(t("ERRORS.CANT_FETCH"));
      return;
    }

    const url = `https://tonviewer.com/${nftAddress}?section=nft`;
    openLink(url);
  }, [t, nft]);

  const onOwnerClick = useCallback(() => {
    const ownerUrl = nft?.meta?.details?.ownerUrl;

    if (!ownerUrl) {
      toast.error(t("ERRORS.CANT_FETCH"));
      return;
    }

    openLink(ownerUrl);
  }, [t, nft]);

  const onCollectionClick = useCallback(() => {
    const collectionUrl = nft?.meta?.collection.url;

    if (!collectionUrl) {
      toast.error(t("ERRORS.CANT_FETCH"));
      return;
    }

    openLink(collectionUrl);
  }, [t, nft]);

  const parsedAddresses = useMemo(() => {
    if (nft && nft.meta.details)
      return {
        ownerAddress: Address.parse(nft.meta.details.ownerAddress).toString(),
        nftAddress: Address.parse(nft.meta.details.nftAddress).toString(),
        isOwner: wallet ? Address.parse(nft.meta.details.ownerAddress).equals(Address.parse(wallet.address)) : false,
      };
    return undefined;
  }, [nft, wallet]);

  if (isPending) {
    return <PageLoader />;
  }

  return (
    <NftDetailPage
      nft={nft}
      parsedAddresses={parsedAddresses}
      onBrowseClick={onBrowseClick}
      onCollectionClick={onCollectionClick}
      onOwnerClick={onOwnerClick}
      onSendClick={onSendClick}
    />
  );
};
