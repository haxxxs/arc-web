import { useMutation } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { authTokenAtom } from "@/atoms/user";
import { type TxParams } from "@/hooks/useTransaction";

import marketAxiosInstance from ".";

export const useCancelOrderMutation = () => {
  const authToken = useAtomValue(authTokenAtom);

  return useMutation<TxParams | undefined, undefined, string>({
    mutationKey: ["order-confirm", authToken],
    mutationFn: async (uuid) => {
      if (!authToken) {
        return;
      }
      const response = await marketAxiosInstance.post<TxParams>(`/order/${uuid}/cancel`);
      return response.data;
    },
    gcTime: 0,
    retry: 3,
  });
};
