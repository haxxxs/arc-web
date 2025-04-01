import toast from "react-hot-toast";

import { useQuery } from "@tanstack/react-query";
import { type AxiosError } from "axios";

// prettier-ignore
import type { TitanError, SwapQuote, SwapQuoteParams } from ".";

import titanAxiosInstance from ".";

const isValidQuoteParams = (params?: SwapQuoteParams) => {
  if (!params) return false;
  return !!params.inputMint && !!params.outputMint && !Number.isNaN(params.amount) && BigInt(params.amount) > 0;
};

export const useTitanQuoteQuery = (params?: SwapQuoteParams) =>
  useQuery({
    queryKey: ["titan-quote", params],
    enabled: !!isValidQuoteParams(params),
    queryFn: async () => {
      try {
        const response = await titanAxiosInstance.get<SwapQuote>("/quote", {
          params: {
            ...params,

            dexs: "StonFi_v2,DeDust",
          },
        });

        return response.data;
      } catch (error: unknown) {
        (error as AxiosError<{ errors: TitanError[] }>).response?.data?.errors.forEach((err) => {
          toast.error(err.message);
        });

        return null;
      }
    },
    placeholderData: undefined,
    staleTime: 1000 * 5,
    refetchInterval: 1000 * 10,
  });
