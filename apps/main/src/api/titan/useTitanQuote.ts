import toast from "react-hot-toast";

import { useMutation } from "@tanstack/react-query";
import { type AxiosError } from "axios";

// prettier-ignore
import type { TitanError, SwapQuote, SwapQuoteParams } from ".";

import titanAxiosInstance from ".";

const isValidQuoteParams = (params?: SwapQuoteParams) => {
  if (!params) return false;
  return !!params.inputMint && !!params.outputMint && !Number.isNaN(params.amount) && params.amount > 0;
};

export const useTitanQuote = () =>
  useMutation({
    mutationFn: async (params?: SwapQuoteParams) => {
      if (!isValidQuoteParams(params)) {
        return null;
      }
      const response = await titanAxiosInstance.get<SwapQuote>("/quote", {
        params: {
          ...params,

          dexs: "StonFi_v2,DeDust",
        },
      });
      return response.data;
    },
    onError: (error: AxiosError<{ errors: TitanError[] }>) => {
      error.response?.data?.errors.forEach((err) => {
        toast.error(err.message);
      });
    },
  });
