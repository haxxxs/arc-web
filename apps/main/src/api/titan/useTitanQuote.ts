import { useMutation } from "@tanstack/react-query";

import titanAxiosInstance from ".";
import { type SwapQuote, type SwapQuoteParams } from "./useTitanQuoteAndMessage";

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
        params,
      });
      return response.data;
    },
  });
