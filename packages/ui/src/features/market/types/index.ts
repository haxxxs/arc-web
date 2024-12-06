export const MarketMode = {
  SELL: "sell",
  BUY: "buy",
} as const;

export type MarketModeType = (typeof MarketMode)[keyof typeof MarketMode];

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

type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };
export type XOR<T, U> = T | U extends object ? (Without<T, U> & U) | (Without<U, T> & T) : T | U;

interface CoinMetaDTO {
  name: string;
  description: string;
  address?: string;
  url?: string;
  image?: string;
  imageData?: string;
  decimals?: number;
  symbol?: string;
}

export interface CoinDTO {
  type: string;
  amount: number;
  usdPrice: number;
  changePrice: number;
  meta?: CoinMetaDTO;
}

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
}

export interface OrderTxParams {
  to: string;
  body: string;
  value: bigint;
  mode: number;
  bodyHash: string;
}

export type MyOrdersStatusType = "active" | "history";

export interface MyOrder extends MarketOrderDTO {
  date: string;
  time: string;
  formatedFromValue: string;
  formatedToValue: string;
  remainingTime: number;
}

export interface InfiniteData<TData, TPageParam = unknown> {
  pages: Array<TData>;
  pageParams: Array<TPageParam>;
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

export interface NFTMetaDTO {
  address: string;
  verified: boolean;
  name: string;
  description: string;
  image: string;
  trust: string;
}

export interface NFTDTO {
  type: string;
  meta?: XOR<CoinMetaDTO, NFTMetaDTO>;
}

export type TranslateMethod = (key: string, options?: Record<string, unknown>) => string;
