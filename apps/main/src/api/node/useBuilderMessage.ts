import toast from "react-hot-toast";

import { useQuery } from "@tanstack/react-query";
import { type AxiosResponse } from "axios";

import { useTranslation } from "@arc/i18n";
import { useNetwork, useTonWallet } from "@arc/sdk";

import nodeAxiosInstance, { getArcNodeBaseUrl } from "@/api/node";

interface Options {
  toAddress: string;
  amount: string;
  message?: string;
  enabled?: boolean;
}

interface BuildMessageRequest {
  address: string;
  value: string;
  message: number;
}

export interface BuildMessageResponse {
  to: string;
  body: string;
  value: number;
  mode: number;
  body_hash: string;
}

export const useBuildMessage = ({ toAddress, amount, message, enabled = true }: Options) => {
  const activeWallet = useTonWallet();
  const { network } = useNetwork();
  const { t } = useTranslation();

  return useQuery({
    queryKey: ["buildMessage", toAddress, amount, message],
    queryFn: async () => {
      try {
        if (!activeWallet) {
          throw new Error("No active wallet");
        }

        const body = {
          address: toAddress,
          value: amount,
          message: message || "",
        };

        const response = await nodeAxiosInstance.post<BuildMessageRequest, AxiosResponse<BuildMessageResponse>>(
          "api/v2/node/builder/message",
          body,
          { baseURL: getArcNodeBaseUrl(network) },
        );

        return response.data;
      } catch (err) {
        console.error(err);
        toast.error(t("ERRORS.CANT_GENERATE_TRANSACTION"), { id: "error-build-message" });

        return null;
      }
    },
    enabled: !!toAddress && enabled,
  });
};
