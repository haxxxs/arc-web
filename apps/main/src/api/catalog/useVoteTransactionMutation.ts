import toast from "react-hot-toast";

import { useMutation } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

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

  return useMutation({
    mutationFn: async ({ appId, amount }: { appId: string; amount: string }) => {
      if (!authToken) {
        throw new Error("No auth token");
      }

      const response = await catalogAxiosInstance.post<VoteTransactionResponse>(`/app/${appId}/vote-txn`, { amount });

      return response.data;
    },
    onError: () => {
      toast.error("Unable to generate vote transaction. Please try again later", {
        id: "vote-transaction-error",
      });
    },
  });
};
