import { useQuery } from "@tanstack/react-query";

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

const isValidQuoteParams = (params?: SwapQuoteParams) => {
  if (!params) return false;
  return !!params.inputMint && !!params.outputMint && !Number.isNaN(params.amount) && params.amount > 0;
};

export const useTitanQuote = (params?: SwapQuoteParams, quoteKey?: number, walletAddress?: string) =>
  useQuery({
    queryKey: ["titan-quote", quoteKey, walletAddress],
    queryFn: async () => {
      if (!isValidQuoteParams(params)) {
        return null;
      }
      const response = await titanAxiosInstance.get<SwapQuote>("/quote", {
        params,
      });
      return response.data;
    },
    retry: false,
    enabled: !!walletAddress,
  });

export const useTitanQuoteAndMessage = (params?: SwapQuoteParams, quoteKey?: number, walletAddress?: string) =>
  useQuery({
    queryKey: ["titan-message", quoteKey, walletAddress],
    queryFn: async () => {
      if (!isValidQuoteParams(params)) {
        return null;
      }
      const response = await titanAxiosInstance.get<SwapQuoteDTO>("/quoteAndMessages", {
        params,
      });
      return response.data;
    },
    retry: false,
    enabled: !!walletAddress,
  });
