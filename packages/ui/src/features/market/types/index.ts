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

export interface CoinMetaDTO {
  name: string;
  description?: string;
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
  changePrice?: number;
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

export interface NFTAttribute {
  traitType: string;
  value: string;
}
export interface NFTCollection {
  name: string;
  description: string;
  attributes: NFTAttribute[];
  url: string;
}

export interface NFTDetail {
  ownerAddress: string;
  ownerUrl: string;
  nftAddress: string;
  nftUrl: string;
}

export interface NFTMetaDTO {
  address: string;
  verified: boolean;
  name: string;
  description: string;
  image: string;
  trust: string;
  collection: NFTCollection;
  details: NFTDetail;
}
export interface NFTDTO {
  type: string;
  meta: NFTMetaDTO;
}

export interface NFTsDTO {
  nfts: NFTDTO[];
  page: number;
}

export interface DeDustAsset {
  address: string; // jetton wallet address
  asset: {
    type: "jetton" | "native";
    address: string; // jetton master address
  };
  balance: string; // in nano
  mintless?: object;
}

export const AssetKinds = {
  Ton: "ton",
  Wton: "wton",
  Jetton: "jetton",
} as const;

export type AssetKind = keyof typeof AssetKinds;
export interface StonFiAsset {
  balance?: string;
  blacklisted: boolean;
  community: boolean;
  contract_address: string;
  decimals: number;
  default_symbol: boolean;
  deprecated: boolean;
  dex_price_usd?: string;
  dex_usd_price?: string;
  display_name: string;
  image_url: string;
  kind: AssetKind;
  priority: number;
  symbol: string;
  tags: string[];
  taxable: boolean;
  third_party_price_usd?: string;
  third_party_usd_price?: string;
  wallet_address?: string;
}

export const AssetTypes = {
  JETTON: "jetton",
  NFT: "nft",
} as const;

export type AssetType = (typeof AssetTypes)[keyof typeof AssetTypes];

export interface Asset {
  type: AssetType;
  address: string;
  name: string;
  image: string;
  description?: string;
  isLoading?: boolean;
}

export interface SelectedAsset {
  type: AssetType;
  address: string;
}

export interface CreateOrderAssetData {
  type: string;
  asset?: StonFiAsset;
  balance?: number | string;
  isLoading?: boolean;
  isNotSupported?: boolean;
}
