import axios from "axios";

export const TITAN_API_FQDN = "https://api.titan.tg";
export const COMMISSION_ADDRESS = "UQDwdIQ_Hx0A7ZkGz5L3OfDseIX-E9OgnOOkCyaQYKqi29RN";

const titanAxiosInstance = axios.create({
  baseURL: `${TITAN_API_FQDN}/v1`,
  headers: {
    "Content-Type": "application/json",
  },
});

export interface TitanError {
  message: string;
  balanceRequired?: string;
  senderAddress?: string;
  senderBalance?: string;
}

export interface SwapQuoteParams {
  inputMint: string;
  outputMint: string;
  amount: bigint | string;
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

export default titanAxiosInstance;
