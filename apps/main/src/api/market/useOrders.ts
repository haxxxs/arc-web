import type { Address } from "@ton/core";

import { useQuery } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { myOrdersListTypeAtom } from "@/atoms/market";

import axiosInstance from ".";
import { CoinDTO } from "../architecton/useWalletsInfo";

export enum MarketModeEnum {
  SELL = "sell",
  BUY = "buy",
}

export enum OrderStatus {
  CREATED = "created",
  ACTIVE = "active",
  EXECUTING = "executing",
  FINISHED = "finished",
  CANCELED = "canceled",
  CANCELING = "cancelling",
  EXPIRED = "expired",
}

export type CreateOrderAsset = {
  type: string;
  address: string;
};

export interface MarketOrderDTO {
  type: MarketModeEnum;
  createdAt: string;
  status: OrderStatus;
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
}

export interface MarketOrdersDTO {
  items: MarketOrderDTO[];
  page: number;
  pages: number;
  size: number;
  total: number;
}

export interface MarketOrdersRequestQuery {
  mode: MarketModeEnum;
  page?: number;
  size?: number;
  from_asset?: string;
  to_asset?: string;
  from_amount?: string;
}

export interface CreateOrderRequestQuery {
  type?: MarketModeEnum;
  fromAsset: CreateOrderAsset;
  toAsset: CreateOrderAsset;
  fromValue: number;
  toValue: number;
}

export interface CreateOrderDTO {
  type: MarketModeEnum;
  createdAt: string;
  status: OrderStatus;
  fromValue: number;
  toValue: number;
  uuid: string;
  fromAsset: CoinDTO;
  toAsset: CoinDTO;
  rawTxn: OrderTxParams;
}

export interface OrderTxParams {
  to: Address;
  body: string;
  value: bigint;
  mode: number;
  bodyHash: string;
}

export const useMyOrders = () => {
  const status = useAtomValue(myOrdersListTypeAtom);

  return useQuery<MarketOrdersDTO>({
    queryKey: ["myOrders", { status }],
    queryFn: async () => {
      const response = await axiosInstance.get<MarketOrdersDTO>(`/orders?status=${status}`);
      return response.data;
    },
    staleTime: 60000, // Данные считаются свежими в течение 1 минуты
    gcTime: 300000, // Данные хранятся в кэше 5 минут
    enabled: !!status,
  });
};
