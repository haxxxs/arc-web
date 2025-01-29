import { useMutation } from "@tanstack/react-query";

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
  senderAddress?: string;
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

export interface SwapQuote {
  amountIn: string;
  expectedAmountOut: string;
  minimumAmountOut: string;
  inputMint: string;
  outputMint: string;
  pathDetails: SwapQuotePathDetails[];
  estimatedGasCost: number;
  weightedPriceImpact: number;
}

export interface SwapMessage {
  address: string;
  amount: string;
  sendMode: number;
  payload: string;
}

interface SimulationResult {
  amountOut: string;
  resultType: string;
  seqno: number;
}

export interface SwapQuoteDTO {
  messages: SwapMessage[];
  quote: SwapQuote;
  validUntil: number;
  simulationResults: SimulationResult[];
}

export interface SwapMessagesDTO {
  validUntil: number;
  messages: SwapMessage[];
}

export const useTitanQuoteAndMessage = (walletAddress?: string) =>
  useMutation({
    mutationFn: async (params?: SwapQuoteParams) => {
      if (!walletAddress) {
        return null;
      }
      const response = await titanAxiosInstance.get<SwapQuoteDTO>("/quoteAndMessages", {
        params,
      });
      return response.data;
    },
  });
