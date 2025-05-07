import { useMutation } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import catalogAxiosInstance from "@/api/catalog";
import { authTokenAtom } from "@/atoms/user";

interface CreatePaymentOrderRequest {
  tg_id: number;
  price: number;
  currency: string;
}

export interface CreatePaymentOrderResponse {
  uuid: string;
  status: string;
  paymentUrl: string;
}

export const useCreatePaymentOrderQuery = () => {
  const authToken = useAtomValue(authTokenAtom);

  return useMutation<
    CreatePaymentOrderResponse,
    Error,
    CreatePaymentOrderRequest
  >({
    mutationFn: async (params) => {
      if (!authToken) {
        throw new Error("Authentication token is missing");
      }

      const payload = {
        tgId: params.tg_id,
        price: params.price,
        currency: params.currency,
      };

      const response =
        await catalogAxiosInstance.post<CreatePaymentOrderResponse>(
          "/payment/create_order",
          payload
        );

      return response.data;
    },
  });
};
