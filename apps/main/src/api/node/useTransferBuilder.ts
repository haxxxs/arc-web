import { useFormatter } from "@/utils/hooks/useFormatter";
import { isNativeAddress } from "@/utils/isNativeAddress";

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

  const { data: jettonTransfer, isFetching: isJettonTransferFetching } = useBuildJettonCreateTransfer({
    toAddress,
    fromAsset,
    amount: formatToNano(amount, asset?.asset.decimals).toString(),
    enabled: !isNativeAddress(fromAsset) && !isNFT,
  });

  const { data: tonTransfer, isFetching: isTonTransferFetching } = useBuildMessage({
    toAddress,
    amount,
    enabled: isNativeAddress(fromAsset) && !isNFT,
  });

  const { data: nftTransfer, isFetching: isNftTransferFetching } = useBuildNftCreateTransfer({
    toAddress,
    fromAsset,
    enabled: isNFT,
  });

  return {
    transfer: jettonTransfer || tonTransfer || nftTransfer,
    isFetching: isJettonTransferFetching || isTonTransferFetching || isNftTransferFetching,
  };
};
