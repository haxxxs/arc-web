import { useTonWallet } from "@arc/sdk";

import { NATIVE_TON_ADDRESS } from "@/constants/tokens";
import { useFormatter } from "@/hooks/useFormatter";
import { isSameAddress } from "@/utils/isSameAddress";

import { useAssetDetails } from "../stonFi/useAssetDetails";
import { useBuildMessage } from "./useBuilderMessage";
import { useBuildJettonCreateTransfer } from "./useBuildJettonCreateTransfer";
import { useBuildNftCreateTransfer } from "./useBuildNftTransfer";

interface Options {
  toAddress: string;
  fromAsset: string;
  amount: string;
  isNFT?: boolean;
}

export const useTransferBuilder = ({ toAddress, fromAsset, amount, isNFT = false }: Options) => {
  const { formatToNano } = useFormatter();
  const { data: asset } = useAssetDetails(isNFT ? "" : fromAsset);
  const activeWallet = useTonWallet();

  const { data: jettonTransfer, isFetching: isJettonTransferFetching } = useBuildJettonCreateTransfer({
    toAddress,
    fromAsset,
    amount: formatToNano(amount, asset?.asset.decimals).toString(),
    enabled: !isSameAddress(fromAsset, NATIVE_TON_ADDRESS) && !isNFT,
    walletAddress: activeWallet?.address,
  });

  const { data: tonTransfer, isFetching: isTonTransferFetching } = useBuildMessage({
    toAddress,
    amount,
    enabled: isSameAddress(fromAsset, NATIVE_TON_ADDRESS) && !isNFT,
  });

  const { data: nftTransfer, isFetching: isNftTransferFetching } = useBuildNftCreateTransfer({
    toAddress,
    fromAsset,
    enabled: isNFT,
    walletAddress: activeWallet?.address,
  });

  return {
    transfer: jettonTransfer || tonTransfer || nftTransfer,
    isFetching: isJettonTransferFetching || isTonTransferFetching || isNftTransferFetching,
  };
};
