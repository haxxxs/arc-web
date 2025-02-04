import toast from "react-hot-toast";

import { useQuery } from "@tanstack/react-query";
import { type AxiosResponse } from "axios";

import { useTranslation } from "@arc/i18n";
import { useNetwork, useTonWallet } from "@arc/sdk";

import nodeAxiosInstance, { getArcNodeBaseUrl } from "@/api/node";

interface Options {
  toAddress: string;
  fromAsset: string;
  enabled?: boolean;
}

interface SendNftTransferRequest {
  user_wallet: string;
  from_asset: string;
  query_id: number;
  amount: number;
  destination_user_wallet: string;
  response_destination: string;
  custom_payload: string;
  forward_ton_amount: number;
  forward_payload: string;
}

export interface SendNftTransferResponse {
  to: string;
  body: string;
  value: number;
  mode: number;
  body_hash: string;
}

export const useBuildNftCreateTransfer = ({ toAddress, fromAsset, enabled = true }: Options) => {
  const activeWallet = useTonWallet();
  const { network } = useNetwork();
  const { t } = useTranslation();

  return useQuery({
    queryKey: ["build-nft-transfer", toAddress, fromAsset],
    queryFn: async () => {
      try {
        if (!activeWallet) {
          throw new Error(t("ERRORS.WALLET_NOT_CONNECTED"));
        }

        const body = {
          user_wallet: activeWallet?.address.toString(),

          destination_user_wallet: toAddress,
          response_destination: toAddress,

          from_asset: fromAsset,
          amount: 1,
        };

        const response = await nodeAxiosInstance.post<SendNftTransferRequest, AxiosResponse<SendNftTransferResponse>>(
          "api/v2/node/builder/nft/create-transfer",
          body,
          { baseURL: getArcNodeBaseUrl(network) },
        );

        return response.data;
      } catch (err) {
        console.error(err);
        toast.error(t("ERRORS.CANT_GENERATE_TRANSACTION"), {
          id: "error-build-nft-create-transfer",
        });
        return null;
      }
    },
    enabled: !!toAddress && !!fromAsset && enabled,
  });
};
