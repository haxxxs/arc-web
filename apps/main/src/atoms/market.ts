import { atom } from "jotai";

import { type NFTDTO, type XOR } from "@/api/architecton/useInfinityNFTs";
import { type CoinDTO } from "@/api/architecton/useWalletsInfo";
import { type MarketModeType } from "@/api/market/useMyOrders";

interface OrderDataProps {
  fromAsset?: XOR<CoinDTO, NFTDTO>;
  toAsset?: XOR<CoinDTO, NFTDTO>;
  fromValue?: string;
  toValue?: string;
  type?: MarketModeType;
}

export const orderDataAtom = atom<OrderDataProps>({});
export const createOrderAtom = atom(
  (get) => get(orderDataAtom),
  (_, set, action: Partial<OrderDataProps>) => {
    set(orderDataAtom, (data) => ({ ...data, ...action }));
  },
);
