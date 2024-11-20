import toast from "react-hot-toast";

import { useMutation } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { authTokenAtom } from "@/atoms/user";

import marketAxiosInstance from ".";
import { type CreateOrderDTO, type CreateOrderRequestQuery } from "./useMyOrders";

export const useCreateOrderMutation = () => {
  const authToken = useAtomValue(authTokenAtom);

  return useMutation<CreateOrderDTO | undefined, { error: string }, CreateOrderRequestQuery>({
    mutationKey: ["order-confirm", authToken],
    mutationFn: async (body) => {
      if (!authToken) {
        return;
      }
      const response = await marketAxiosInstance.post<CreateOrderDTO>(`/order`, body);
      return response.data;
    },
    onError: () => {
      toast.error("Transaction failed. Please try again.", {
        id: "create-order-transaction-error",
      });
    },
    gcTime: 0,
    retry: 3,
  });
};
