import { useFormatter } from "@/utils/hooks/useFormatter";
import { isNativeAddress } from "@/utils/isNativeAddress";

import { useAssetDetails } from "../stonFi/useAssetDetails";
import { useBuildMessage } from "./useBuilderMessage";
import { useBuildJettonCreateTransfer } from "./useBuildJettonCreateTransfer";

interface Options {
  toAddress: string;
  fromAsset: string;
  amount: string;
}

export const useTransferBuilder = ({ toAddress, fromAsset, amount }: Options) => {
  const { formatToNano } = useFormatter();
  const { data: asset } = useAssetDetails(fromAsset);

  const { data: jettonTransfer, isFetching: isJettonTransferFetching } = useBuildJettonCreateTransfer({
    toAddress,
    fromAsset,
    amount: formatToNano(amount, asset?.asset.decimals).toString(),
    enabled: !isNativeAddress(fromAsset),
  });

  const { data: tonTransfer, isFetching: isTonTransferFetching } = useBuildMessage({
    toAddress,
    amount,
    enabled: isNativeAddress(fromAsset),
  });

  return {
    transfer: jettonTransfer || tonTransfer,
    isFetching: isJettonTransferFetching || isTonTransferFetching,
  };
};
