import toast from "react-hot-toast";

import { useMutation } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { useTranslation } from "@arc/i18n";

import catalogAxiosInstance from "@/api/catalog";
import { authTokenAtom } from "@/atoms/user";

export interface VoteTransactionResponse {
  to: string;
  body: string;
  value: number;
  mode: number;
  body_hash: string;
}

export const useVoteTransactionMutation = () => {
  const authToken = useAtomValue(authTokenAtom);
  const { t } = useTranslation("catalog");

  return useMutation({
    mutationFn: async ({ appId, amount }: { appId: string; amount: string }) => {
      if (!authToken) {
        throw new Error(t("ERRORS.CANT_FETCH"));
      }

      const response = await catalogAxiosInstance.post<VoteTransactionResponse>(`/app/${appId}/vote-txn`, { amount });

      return response.data;
    },
    onError: () => {
      toast.error(t("ERRORS.CANT_GENERATE_VOTE_TRANSACTION"), {
        id: "vote-transaction-error",
      });
    },
  });
};
