import toast from "react-hot-toast";

import { useQuery } from "@tanstack/react-query";
import { type AxiosResponse } from "axios";

import { useTranslation } from "@arc/i18n";
import { useNetwork, useTonWallet } from "@arc/sdk";

import nodeAxiosInstance, { getArcNodeBaseUrl } from "@/api/node";

interface Options {
  toAddress: string;
  fromAsset: string; // "kQDJ4yZlYHbwbUtFAtyk7YOMt7cWUY-Hk0TB9-pg2ZOxHMMf" -- ARC Testnet
  amount: string;
  forwardTonAmount?: string;
  enabled?: boolean;
}

interface SendJettonTransferRequest {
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

export interface SendJettonTransferResponse {
  to: string;
  body: string;
  value: number;
  mode: number;
  body_hash: string;
}

export const useBuildJettonCreateTransfer = ({
  toAddress,
  fromAsset,
  amount,
  forwardTonAmount,
  enabled = true,
}: Options) => {
  const activeWallet = useTonWallet();
  const { network } = useNetwork();
  const { t } = useTranslation();

  return useQuery({
    queryKey: ["buildJettonCreateTransfer", toAddress, fromAsset, amount, forwardTonAmount],
    queryFn: async () => {
      try {
        if (!activeWallet) {
          throw new Error(t("ERRORS.WALLET_NOT_CONNECTED"));
        }

        const body = {
          user_wallet: activeWallet?.address.toString(),
          destination_user_wallet: toAddress,

          from_asset: fromAsset,
          amount,

          response_destination: toAddress,
          forward_ton_amount: forwardTonAmount,
        };

        const response = await nodeAxiosInstance.post<
          SendJettonTransferRequest,
          AxiosResponse<SendJettonTransferResponse>
        >("api/v2/node/builder/jetton/create-transfer", body, { baseURL: getArcNodeBaseUrl(network) });

        return response.data;
      } catch (err) {
        console.error(err);
        toast.error(t("ERRORS.CANT_GENERATE_TRANSACTION"), {
          id: "error-build-jetton-create-transfer",
        });
        return null;
      }
    },
    enabled: !!toAddress && !!fromAsset && !!amount && enabled,
  });
};
