import toast from "react-hot-toast";

import { useMutation } from "@tanstack/react-query";

import axiosInstance from "@/api/architecton";

interface CreateStarsOrderRequest {
  tg_id: number;
  username: string;
  price: number;
  amount: number;
  currency?: string;
}

export interface CreateStarsOrderResponse {
  status: boolean;
  order_url: string;
  order_id: string;
}

export const useCreateStarsOrder = () =>
  useMutation<CreateStarsOrderResponse, Error, CreateStarsOrderRequest>({
    mutationFn: async (params) => {
      try {
        const response = await axiosInstance.post<CreateStarsOrderResponse>("/stars/create_order", null, {
          params: {
            tg_id: params.tg_id,
            username: params.username,
            price: params.price,
            amount: params.amount,
            currency: params.currency
          }
        });
        return response.data;
      } catch (error) {
        console.error(error);
        toast.error("Failed to create stars order");
        
        return {
          status: false,
          order_url: "",
          order_id: ""
        };
      }
    },
  });
