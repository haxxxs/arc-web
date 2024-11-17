import { atom } from "jotai";

import { CoinDTO } from "@/api/architecton/useWalletsInfo";

type OrdersQueryParamsProps = {
  fromAsset?: CoinDTO;
  toAsset?: CoinDTO;
  fromValue?: string;
  orderType?: string;
  page?: number;
};

export const ordersQueryParamsAtom = atom<OrdersQueryParamsProps>({
  fromValue: "",
});
export const createOrdersQueryParamsAtom = atom(
  (get) => get(ordersQueryParamsAtom),
  (_, set, action: Partial<OrdersQueryParamsProps>) => {
    set(ordersQueryParamsAtom, (data) => ({ ...data, ...action }));
  },
);
