import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { type TxParams } from "@arc/shared/types/blockchain";

import { authTokenAtom } from "@/atoms/user";

import marketAxiosInstance from ".";

export const useCancelOrderMutation = () => {
  const authToken = useAtomValue(authTokenAtom);
  const queryClient = useQueryClient();

  return useMutation<TxParams | undefined, undefined, string>({
    mutationKey: ["cancel-order", authToken],
    mutationFn: async (uuid) => {
      if (!authToken) {
        return;
      }
      const response = await marketAxiosInstance.post<TxParams>(`/order/${uuid}/cancel`);
      return response.data;
    },
    gcTime: 0,
    retry: 3,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-orders-list"] });
    },
  });
};
