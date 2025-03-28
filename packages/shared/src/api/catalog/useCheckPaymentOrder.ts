import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

import catalogAxiosInstance from "@/api/catalog";

export interface CheckPaymentOrderResponse {
  status: string;
}

interface CheckPaymentOrderOptions {
  enabled?: boolean;
  orderId?: string;
}

export const useCheckPaymentOrder = (options: CheckPaymentOrderOptions = {}) => {
  const { enabled = true, orderId } = options;
  
  return useQuery<CheckPaymentOrderResponse, Error>({
    queryKey: ["check-payment-order", orderId],
    queryFn: async () => {
      try {
        const response = await catalogAxiosInstance.post<CheckPaymentOrderResponse>(
          "/payment/check_order",
          null,
          {
            params: {
              order_id: orderId
            }
          }
        );
        return response.data;
      } catch (error) {
        console.error(error);
        toast.error("Failed to check payment status");
        throw error;
      }
    },
    enabled,
    refetchInterval: false,
    retry: false
  });
};
