import { useMutation } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { authTokenAtom } from "@/atoms/user";

import marketAxiosInstance from ".";
import { type OrderTxParams } from "./useMyOrders";

export const useExecuteOrderMutation = () => {
  const authToken = useAtomValue(authTokenAtom);

  return useMutation<OrderTxParams | undefined, { error: string }, string>({
    mutationKey: ["order-execute", authToken],
    mutationFn: async (uuid) => {
      if (!authToken) {
        return;
      }
      const response = await marketAxiosInstance.post<OrderTxParams>(`order/${uuid}/execute`);
      return response.data;
    },

    gcTime: 0,
    retry: 1,
  });
};
