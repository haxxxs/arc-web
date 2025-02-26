import { useMutation } from "@tanstack/react-query";

import axiosInstance from "./index";

interface CheckStarsOrderRequest {
  order_id: string;
}

export const useCheckStarsOrder = () =>
  useMutation<void, Error, CheckStarsOrderRequest>({
    mutationFn: async (params) => {
      try {
        await axiosInstance.post<void>("/stars/check_order", null, {
          params: {
            order_id: params.order_id,
          },
        });
      } catch (error) {
        console.error(error);
        throw error;
      }
    },
  });
