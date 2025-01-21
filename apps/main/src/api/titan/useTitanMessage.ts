import { useMutation, useQuery } from "@tanstack/react-query";

import titanAxiosInstance from ".";

export interface SwapQuoteParams {
  inputMint: string;
  outputMint: string;
  amount: bigint;
  maxSplitPaths?: number;
  maxEdgeLength?: number;
  slippageBps?: string;
  dexs?: string;
  minPoolLiquidity?: number;
  referralAddress?: string;
  referralBps?: number;
}

interface SwapQuotePathDetailsEdge {
  poolAddress: string;
  poolAmm: string;
  poolType: string;
  routerAddress: string;
  tokenIn: string;
  tokenOut: string;
  poolTokenInBalance: string;
  poolTokenOutBalance: string;
  poolFeeBps: string;
  amountIn: string;
  amountOut: string;
  minimumAmountOut: string;
}

interface SwapQuotePathDetails {
  path: string[];
  poolSource: string;
  estimatedGasCost: string;
  amountIn: string;
  amountOut: string;
  minimumAmountOut: string;
  percent: number;
  edge: SwapQuotePathDetailsEdge[];
}

export interface SwapQuoteDTO {
  amountIn: string;
  expectedAmountOut: string;
  minimumAmountOut: string;
  inputMint: string;
  outputMint: string;
  pathDetails: SwapQuotePathDetails[];
}

export interface SwapMessage {
  address: string;
  amount: string;
  sendMode: number;
  payload: string;
}

export interface SwapMessagesDTO {
  validUntil: number;
  messages: SwapMessage[];
}

const isValidQuoteParams = (params?: SwapQuoteParams) => {
  if (!params) return false;
  return !!params.inputMint && !!params.outputMint && !Number.isNaN(params.amount) && params.amount > 0;
};

export const useTitanQuote = (params?: SwapQuoteParams) =>
  useQuery({
    queryKey: ["titan-message", params?.inputMint, params?.outputMint, Number(params?.amount)],
    queryFn: async () => {
      if (!isValidQuoteParams(params)) {
        return null;
      }
      const response = await titanAxiosInstance.get<SwapQuoteDTO>("/quote", {
        params,
      });
      return response.data;
    },
  });

export const useTitanMessage = (quote?: SwapQuoteDTO | null) =>
  useMutation({
    mutationKey: ["titan-message", quote],
    mutationFn: async (senderAddress: string, destinationAddress?: string) => {
      if (!quote) {
        return null;
      }
      const response = await titanAxiosInstance.post<SwapMessagesDTO>("/swap-messages", {
        senderAddress,
        destinationAddress,
        swapDetails: quote,
      });

      return response.data;
    },
  });
