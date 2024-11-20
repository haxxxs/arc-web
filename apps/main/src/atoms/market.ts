import { atom } from "jotai";

import { type CoinDTO } from "@/api/architecton/useWalletsInfo";
import { type MarketModeType } from "@/api/market/useMyOrders";

interface OrdersQueryParamsProps {
  fromAsset?: CoinDTO;
  toAsset?: CoinDTO;
  fromValue?: string;
  orderType?: string;
  page?: number;
}

export const ordersQueryParamsAtom = atom<OrdersQueryParamsProps>({
  fromValue: "",
});
export const createOrdersQueryParamsAtom = atom(
  (get) => get(ordersQueryParamsAtom),
  (_, set, action: Partial<OrdersQueryParamsProps>) => {
    set(ordersQueryParamsAtom, (data) => ({ ...data, ...action }));
  },
);
interface OrderDataProps {
  fromAsset?: CoinDTO;
  toAsset?: CoinDTO;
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
