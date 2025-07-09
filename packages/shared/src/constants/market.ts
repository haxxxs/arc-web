export const ORDER_EXPIRED_TIME = 10 * 60 * 1000;

export const ORDERS_LIST_PAGE_SIZE = 100;

export const NFTS_LIST_PAGE_SIZE = 30;

export const OrderAssetTypes = {
  JETTON_TO_JETTON: "jetton-to-jetton",
  TON_TO_JETTON: "ton-to-jetton",
  JETTON_TO_TON: "jetton-to-ton",
  NFT_TO_JETTON: "nft-to-jetton",
  NFT_TO_TON: "nft-to-ton",
  TON_TO_NFT: "ton-to-nft",
  JETTON_TO_NFT: "jetton-to-nft",
} as const;

export type OrderAssetType =
  typeof OrderAssetTypes[keyof typeof OrderAssetTypes];
