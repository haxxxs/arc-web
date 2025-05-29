import { useQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";
import toast from "react-hot-toast";

import catalogAxiosInstance from "@/api/catalog";
import { authTokenAtom } from "@/atoms/user";

export interface PaymentStatusResponse {
  uuid: string;
  status: string;
  paymentUrl: string;
}

interface UseGetPaymentStatusOptions {
  uuid?: string;
  enabled?: boolean;
}

export const useGetPaymentStatusQuery = (
  options: UseGetPaymentStatusOptions = {}
) => {
  const { uuid, enabled = true } = options;
  const authToken = useAtomValue(authTokenAtom);

  return useQuery<PaymentStatusResponse>({
    queryKey: ["payment-status", uuid],
    queryFn: async () => {
      if (!authToken || !uuid) {
        throw new Error("Authentication token or UUID is missing");
      }

      try {
        const response = await catalogAxiosInstance.get<PaymentStatusResponse>(
          "/payment/get_status",
          {
            params: { uuid },
          }
        );

        return response.data;
      } catch (error) {
        toast.error("Failed to check payment status");
        throw error;
      }
    },
    enabled: !!authToken && !!uuid && enabled,
    refetchInterval: uuid ? 3000 : false,
    refetchIntervalInBackground: true,
    retry: 3,
  });
};
