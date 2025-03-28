import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";

import catalogAxiosInstance from "@/api/catalog";

interface CreatePaymentOrderRequest {
  tg_id: number;
  price: number;
  currency?: string;
}

export interface CreatePaymentOrderResponse {
  uuid: string;
  status: string;
  paymentUrl: string;
}

export const useCreatePaymentOrder = () =>
  useMutation<CreatePaymentOrderResponse, Error, CreatePaymentOrderRequest>({
    mutationFn: async (params) => {
      const response = await catalogAxiosInstance.post<CreatePaymentOrderResponse>(
        "/payment/create_order",
        null,
        {
          params: {
            tg_id: params.tg_id,
            price: params.price,
            currency: params.currency
          }
        }
      );
      return response.data;
    },
    onError: (error) => {
      console.error(error);
      toast.error("Failed to create payment order. Please try again later.");
    }
  });
