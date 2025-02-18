import toast from "react-hot-toast";

import { useMutation } from "@tanstack/react-query";
import { type AxiosError } from "axios";

// prettier-ignore
import titanAxiosInstance, { COMMISSION_ADDRESS, type SwapQuoteDTO, type SwapQuoteParams, type TitanError } from ".";

export const useTitanQuoteAndMessage = (walletAddress?: string) =>
  useMutation({
    mutationFn: async (params?: SwapQuoteParams) => {
      if (!walletAddress) {
        return null;
      }

      const response = await titanAxiosInstance.get<SwapQuoteDTO>("/quoteAndMessages", {
        params: {
          ...params,

          referralBps: 100,
          dexs: "StonFi_v2,DeDust",
          referralAddress: COMMISSION_ADDRESS,
        },
      });

      return response.data;
    },
    onError: (error: AxiosError<{ errors: TitanError[] }>) => {
      error.response?.data?.errors.forEach((err) => {
        toast.error(err.balanceRequired ? `Insufficient balance: required ${err.balanceRequired} TON` : err.message);
      });
    },
  });
