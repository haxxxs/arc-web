import { useQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { authTokenAtom } from "@/atoms/user";

import marketAxiosInstance from ".";
import { type CoinDTO } from "../architecton/useWalletsInfo";

export type MarketModeType = "buy";

export const OrderStatus = {
  CREATED: "created",
  ACTIVE: "active",
  EXECUTING: "executing",
  FINISHED: "finished",
  CANCELED: "canceled",
  CANCELING: "cancelling",
  EXPIRED: "expired",
} as const;

export type OrderStatusType = (typeof OrderStatus)[keyof typeof OrderStatus];

export type CreateOrderAsset = {
  type: string;
  address: string;
};

export interface MarketOrderDTO {
  type: MarketModeType;
  createdAt: string;
  status: OrderStatusType;
  fromValue: number;
  toValue: number;
  uuid: string;
  userUsername?: string;
  userTotalOrders: number;
  fromAsset: CoinDTO;
  toAsset: CoinDTO;
  isOwner: boolean;
  executedByAddress?: string;
  executedByTgId?: string;
  executedByUsername?: string;
  finishedAt: string | null;
  originalOrderType?: "buy" | "sell";
}

export interface MarketOrdersDTO {
  items: MarketOrderDTO[];
  page: number;
  pages: number;
  size: number;
  total: number;
}

export interface MarketOrdersRequestQuery {
  mode: MarketModeType;
  page?: number;
  size?: number;
  from_asset?: string;
  to_asset?: string;
  from_amount?: string;
}

export interface CreateOrderRequestQuery {
  type?: MarketModeType;
  fromAsset: CreateOrderAsset;
  toAsset: CreateOrderAsset;
  fromValue: number;
  toValue: number;
  hidden?: boolean;
}

export interface OrderTxParams {
  to: string;
  body: string;
  value: bigint;
  mode: number;
  bodyHash: string;
}

export interface CreateOrderDTO {
  type: MarketModeType;
  createdAt: string;
  status: OrderStatusType;
  fromValue: number;
  toValue: number;
  uuid: string;
  fromAsset: CoinDTO;
  toAsset: CoinDTO;
  rawTxn: OrderTxParams;
}

export interface MyOrder extends MarketOrderDTO {
  date: string;
  time: string;
  formatedFromValue: string;
  formatedToValue: string;
  remainingTime: number;
}

export type MyOrdersStatusType = "active" | "history";

export const useMyOrders = (status: MyOrdersStatusType, walletAddress?: string) => {
  const authToken = useAtomValue(authTokenAtom);

  return useQuery<MarketOrdersDTO | null>({
    queryKey: ["my-orders-list", authToken, status],
    queryFn: async () => {
      if (!authToken) {
        return null;
      }

      if (!walletAddress) {
        console.debug("Wallet address is not provided to my-orders request");
        return null;
      }

      const response = await marketAxiosInstance.get<MarketOrdersDTO>(`/orders?status=${status}`);
      return response.data;
    },
    enabled: !!status && !!authToken,
    staleTime: 60000,
    gcTime: 300000,
    refetchInterval: 30 * 1000,
  });
};
